from typing import Any, Mapping, Optional

from auth.user_identity import uid_from_email
from models.email_compose import (
    APPLICANT_ROLES,
    AddressItem,
    GroupSpec,
    NotAppliedGroup,
    Person,
    RecipientSpec,
    ResolvedRecipients,
    RoleGroup,
)
from models.user_record import Role
from services import mongodb_handler
from services.mongodb_handler import Collection
from utils.email_handler import recover_email_from_uid

USER_FIELDS = ["_id", "first_name", "last_name", "status", "decision", "roles"]


def group_query(group: GroupSpec) -> dict[str, object]:
    """Build the MongoDB users query matching a group."""
    if isinstance(group, NotAppliedGroup):
        return {"last_login": {"$exists": True}, "roles": {"$exists": False}}

    query: dict[str, object] = {"roles": group.role}
    if group.statuses:
        query["status"] = {"$in": list(group.statuses)}
    if group.decisions:
        query["decision"] = {"$in": list(group.decisions)}
    return query


def _title(value: str) -> str:
    return value.replace("_", " ").title()


def _join_or(values: list[str]) -> str:
    return " or ".join(values)


def group_label(group: GroupSpec) -> str:
    """Human-readable description of a group."""
    if isinstance(group, NotAppliedGroup):
        return "Started but didn't apply"

    label = f"All {group.role.value}s"
    filters = []
    if group.decisions:
        filters.append(
            "decision " + _join_or([_title(d.value) for d in group.decisions])
        )
    if group.statuses:
        filters.append("status " + _join_or([_title(s.value) for s in group.statuses]))
    if filters:
        label += " with " + " and ".join(filters)
    return label


def _key(email: str) -> str:
    return email.strip().lower()


def _optional_str(value: object) -> Optional[str]:
    if value is None:
        return None
    return str(getattr(value, "value", value))


def _person_from_record(record: Mapping[str, Any], role: Optional[str]) -> Person:
    uid = str(record["_id"])
    return Person(
        email=_key(recover_email_from_uid(uid)),
        uid=uid,
        first_name=_optional_str(record.get("first_name")),
        last_name=_optional_str(record.get("last_name")),
        role=role,
        status=_optional_str(record.get("status")),
        decision=_optional_str(record.get("decision")),
    )


async def resolve_group(group: GroupSpec) -> list[Person]:
    """Expand a group into the people it contains."""
    records = await mongodb_handler.retrieve(
        Collection.USERS, group_query(group), USER_FIELDS
    )
    role = group.role.value if isinstance(group, RoleGroup) else None
    return [_person_from_record(record, role) for record in records]


async def _resolve_address(item: AddressItem) -> Person:
    email = _key(str(item.email))
    record = await mongodb_handler.retrieve_one(
        Collection.USERS, {"_id": uid_from_email(email)}, USER_FIELDS
    )
    if record is None:
        return Person(email=email)

    role: Optional[str] = None
    for record_role in record.get("roles") or []:
        if record_role in APPLICANT_ROLES:
            role = Role(record_role).value
            break
    person = _person_from_record(record, role)
    # Keep the address the sender typed
    person.email = email
    return person


async def resolve_recipients(
    spec: RecipientSpec, cache: Optional[dict[str, list[Person]]] = None
) -> ResolvedRecipients:
    """Resolve To/CC/BCC into personalized people (from To, plus every group
    member anywhere) and plain CC/BCC addresses not already personalized.

    A `cache` lets callers share one lookup per group across several specs."""
    personalized: dict[str, Person] = {}
    from_group: set[str] = set()
    typed: dict[str, list[str]] = {"to": [], "cc": [], "bcc": []}

    for field, items in (("to", spec.to), ("cc", spec.cc), ("bcc", spec.bcc)):
        for item in items:
            if isinstance(item, AddressItem):
                key = _key(str(item.email))
                typed[field].append(key)
                # Typed To addresses are personalized, in first-seen order
                if field == "to" and key not in personalized:
                    personalized[key] = await _resolve_address(item)
            else:
                group_key = item.model_dump_json()
                if cache is not None and group_key in cache:
                    group_people = cache[group_key]
                else:
                    group_people = await resolve_group(item)
                    if cache is not None:
                        cache[group_key] = group_people
                for person in group_people:
                    key = _key(person.email)
                    # Group data wins over typed-address data; the first group
                    # to include someone wins over later ones.
                    if key not in from_group:
                        from_group.add(key)
                        personalized[key] = person

    def plain(field: str) -> list[str]:
        seen: set[str] = set()
        result = []
        for key in typed[field]:
            if key not in personalized and key not in seen:
                seen.add(key)
                result.append(key)
        return result

    return ResolvedRecipients(
        personalized=list(personalized.values()), cc=plain("cc"), bcc=plain("bcc")
    )
