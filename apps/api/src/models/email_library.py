from datetime import datetime
from typing import Annotated, Optional

from pydantic import BaseModel, StringConstraints

from models.email_compose import RecipientSpec

EmailName = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)
]


class EmailContent(BaseModel):
    subject_html: str = ""
    body_html: str = ""
    recipients: RecipientSpec = RecipientSpec()
    include_signature: bool = True


class NamedEmail(EmailContent):
    name: EmailName


class Template(NamedEmail):
    id: str
    updated_at: datetime
    updated_by_name: Optional[str]
    people: int
    deletable: bool
