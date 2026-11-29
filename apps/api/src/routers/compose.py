from fastapi import APIRouter, Depends
from pydantic import BaseModel

from admin import recipient_resolver
from auth.authorization import require_role
from models.ApplicationData import Decision
from models.email_compose import APPLICANT_ROLES, GroupSpec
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
