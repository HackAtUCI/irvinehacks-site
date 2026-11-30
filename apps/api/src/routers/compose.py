from typing import Optional

from fastapi import APIRouter, Depends
from pydantic import BaseModel

from admin import email_rendering, email_signature, recipient_resolver
from auth.authorization import require_role
from models.ApplicationData import Decision
from models.email_compose import APPLICANT_ROLES, GroupSpec, RecipientSpec
from models.user_record import Role, Status

router = APIRouter(dependencies=[Depends(require_role({Role.DIRECTOR}))])


class PersonSummary(BaseModel):
    name: str
    email: str


class GroupPreview(BaseModel):
    count: int
    label: str
    people: list[PersonSummary]


class RoleOption(BaseModel):
    role: Role
    is_applicant: bool


class FilterOptions(BaseModel):
    statuses: list[Status]
    decisions: list[Decision]


class PreviewRequest(BaseModel):
    subject_html: str
    body_html: str
    recipients: RecipientSpec
    include_signature: bool = True
    preview_email: Optional[str] = None


class RenderedEmail(BaseModel):
    to: str
    subject: str
    html: str


class ComposePreview(BaseModel):
    total: int
    cc: list[str]
    bcc: list[str]
    blank_fields: dict[str, int]
    sample: Optional[RenderedEmail] = None


@router.post("/groups/preview")
async def preview_group(group: GroupSpec) -> GroupPreview:
    """Preview who a recipient group would include."""
    people = await recipient_resolver.resolve_group(group)
    return GroupPreview(
        count=len(people),
        label=recipient_resolver.group_label(group),
        people=[
            PersonSummary(
                name=f"{p.first_name or ''} {p.last_name or ''}".strip(),
                email=p.email,
            )
            for p in people
        ],
    )


@router.get("/roles")
async def get_roles() -> list[RoleOption]:
    """Roles that can be used as a recipient group."""
    return [
        RoleOption(role=role, is_applicant=role in APPLICANT_ROLES)
        for role in Role
        if role != Role.APPLICANT
    ]


@router.get("/filters")
async def get_filters() -> FilterOptions:
    """Status and decision values available as group filters."""
    return FilterOptions(statuses=list(Status), decisions=list(Decision))


@router.post("/preview")
async def preview_compose(draft: PreviewRequest) -> ComposePreview:
    """Preview recipient totals, blank merge fields and one rendered sample."""
    resolved = await recipient_resolver.resolve_recipients(draft.recipients)
    subject_html = email_rendering.sanitize_html(draft.subject_html)
    body_html = email_rendering.sanitize_html(draft.body_html)
    if draft.include_signature:
        body_html += email_signature.signature_html()
    used = email_rendering.fields_used(subject_html) | email_rendering.fields_used(
        body_html
    )

    people = resolved.personalized
    all_values = [email_rendering.person_values(p) for p in people]
    blank_fields: dict[str, int] = {}
    for field in email_rendering.FIELD_LABELS:
        if field not in used:
            continue
        blanks = sum(1 for values in all_values if not values[field])
        if blanks:
            blank_fields[field] = blanks

    sample: Optional[RenderedEmail] = None
    if people:
        index = 0
        if draft.preview_email:
            wanted = draft.preview_email.strip().lower()
            index = next(
                (i for i, p in enumerate(people) if p.email.lower() == wanted), 0
            )
        values = all_values[index]
        sample = RenderedEmail(
            to=people[index].email,
            subject=email_rendering.render_subject(subject_html, values),
            html=email_rendering.render_html(body_html, values),
        )

    return ComposePreview(
        total=len(people),
        cc=resolved.cc,
        bcc=resolved.bcc,
        blank_fields=blank_fields,
        sample=sample,
    )


class Signature(BaseModel):
    lines: list[str]


@router.get("/signature")
async def get_signature() -> Signature:
    """The current hackathon's sign-off, appended to composed emails."""
    return Signature(lines=email_signature.signature_lines())
