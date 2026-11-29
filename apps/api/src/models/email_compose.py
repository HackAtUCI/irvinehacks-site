from typing import Annotated, Literal, Optional, Union

from pydantic import BaseModel, EmailStr, Field, model_validator

from models.ApplicationData import Decision
from models.user_record import Role, Status

APPLICANT_ROLES = frozenset({Role.HACKER, Role.MENTOR, Role.VOLUNTEER})


class RoleGroup(BaseModel):
    """Everyone holding a role, optionally filtered by status and decision."""

    type: Literal["role"]
    role: Role
    statuses: list[Status] = []
    decisions: list[Decision] = []

    @model_validator(mode="after")
    def validate_filters(self) -> "RoleGroup":
        if self.role == Role.APPLICANT:
            raise ValueError("Role.APPLICANT is not a valid group role")
        if self.role not in APPLICANT_ROLES and (self.statuses or self.decisions):
            raise ValueError("Only applicant roles accept status/decision filters")
        return self


class NotAppliedGroup(BaseModel):
    """Users who have logged in but never applied."""

    type: Literal["not_applied"]


class AddressItem(BaseModel):
    type: Literal["address"]
    email: EmailStr


GroupSpec = Annotated[Union[RoleGroup, NotAppliedGroup], Field(discriminator="type")]
RecipientItem = Annotated[
    Union[AddressItem, RoleGroup, NotAppliedGroup], Field(discriminator="type")
]


class RecipientSpec(BaseModel):
    to: list[RecipientItem] = []
    cc: list[RecipientItem] = []
    bcc: list[RecipientItem] = []


class Person(BaseModel):
    email: str
    uid: Optional[str] = None
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    role: Optional[str] = None
    status: Optional[str] = None
    decision: Optional[str] = None


class ResolvedRecipients(BaseModel):
    personalized: list[Person]
    cc: list[str]
    bcc: list[str]


class ComposeDraft(BaseModel):
    subject_html: str
    body_html: str
    recipients: RecipientSpec
    sender: str
    reply_to: EmailStr
