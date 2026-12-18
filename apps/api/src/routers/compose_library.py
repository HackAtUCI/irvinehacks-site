from typing import Any, Mapping, Optional, Sequence
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, Response, status

from admin import email_library, starter_templates
from auth.authorization import require_role
from auth.user_identity import User, utc_now
from models.email_compose import Person
from models.email_library import EmailContent, NamedEmail, Template
from models.user_record import Role
from services import mongodb_handler
from services.mongodb_handler import Collection

require_director = require_role({Role.DIRECTOR})
router = APIRouter(dependencies=[Depends(require_director)])

NAME_TAKEN = "A template with this name exists. Choose Replace to update it."
NEEDS_CONTENT = "A template needs a subject or a body."
NOT_FOUND = "That template no longer exists."
CANNOT_DELETE = "This template is used to release decisions, so it can't be deleted."


async def _to_templates(docs: Sequence[Mapping[str, Any]]) -> list[Template]:
    # Starters have no editor until a director replaces them.
    editors = {doc["updated_by"] for doc in docs if doc["updated_by"]}
    names = await email_library.director_names(editors)
    cache: dict[str, list[Person]] = {}
    templates = []
    for doc in docs:
        email = NamedEmail.model_validate(doc)
        template_id = str(doc["_id"])
        templates.append(
            Template(
                **email.model_dump(),
                id=template_id,
                updated_at=doc["updated_at"],
                updated_by_name=names.get(doc["updated_by"]),
                people=await email_library.count_people(email.recipients, cache),
                deletable=template_id not in email_library.DECISION_TEMPLATE_IDS,
            )
        )
    return templates


@router.get("/templates")
async def list_templates() -> list[Template]:
    """All templates, by name, with a live count of the people each reaches."""
    await starter_templates.ensure_starters()
    docs = await mongodb_handler.retrieve(Collection.EMAIL_TEMPLATES, {})
    return sorted(await _to_templates(docs), key=lambda t: t.name.casefold())


@router.post("/templates", status_code=status.HTTP_201_CREATED)
async def create_template(
    template: NamedEmail, user: User = Depends(require_director)
) -> Template:
    """Save a new template. Names are unique, ignoring case."""
    if email_library.is_blank(template):
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, NEEDS_CONTENT)

    existing = await mongodb_handler.retrieve(Collection.EMAIL_TEMPLATES, {}, ["name"])
    taken = {str(doc["name"]).casefold() for doc in existing}
    if template.name.casefold() in taken:
        raise HTTPException(status.HTTP_409_CONFLICT, NAME_TAKEN)

    now = utc_now()
    doc: dict[str, Any] = {
        "_id": str(uuid4()),
        "name": template.name,
        **email_library.clean_content(template),
        "created_by": user.uid,
        "created_at": now,
        "updated_by": user.uid,
        "updated_at": now,
    }
    await mongodb_handler.insert(Collection.EMAIL_TEMPLATES, doc)
    [created] = await _to_templates([doc])
    return created


@router.put("/templates/{template_id}")
async def replace_template(
    template_id: str, content: EmailContent, user: User = Depends(require_director)
) -> Template:
    """Replace a template's content. Its name stays the same."""
    if email_library.is_blank(content):
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, NEEDS_CONTENT)

    existing: Optional[dict[str, Any]] = await mongodb_handler.retrieve_one(
        Collection.EMAIL_TEMPLATES, {"_id": template_id}
    )
    if existing is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, NOT_FOUND)

    update: dict[str, Any] = {
        **email_library.clean_content(content),
        "updated_by": user.uid,
        "updated_at": utc_now(),
    }
    if not await mongodb_handler.update_one(
        Collection.EMAIL_TEMPLATES, {"_id": template_id}, update
    ):
        # Deleted by someone else after the lookup
        raise HTTPException(status.HTTP_404_NOT_FOUND, NOT_FOUND)
    [replaced] = await _to_templates([{**existing, **update}])
    return replaced


@router.delete("/templates/{template_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_template(template_id: str) -> Response:
    """Delete a template. Emails made from it are unaffected."""
    if template_id in email_library.DECISION_TEMPLATE_IDS:
        raise HTTPException(status.HTTP_409_CONFLICT, CANNOT_DELETE)
    if not await mongodb_handler.delete_one(
        Collection.EMAIL_TEMPLATES, {"_id": template_id}
    ):
        raise HTTPException(status.HTTP_404_NOT_FOUND, NOT_FOUND)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
