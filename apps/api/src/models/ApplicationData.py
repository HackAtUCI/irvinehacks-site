from datetime import datetime
from enum import Enum
from typing import Annotated, Any, Literal, Union, Optional

from fastapi import UploadFile
from pydantic import (
    BaseModel,
    BeforeValidator,
    ConfigDict,
    Discriminator,
    EmailStr,
    Field,
    HttpUrl,
    SerializerFunctionWrapHandler,
    Tag,
    field_validator,
    field_serializer,
    model_serializer,
    model_validator,
)


class Decision(str, Enum):
    ACCEPTED = "ACCEPTED"
    WAITLISTED = "WAITLISTED"
    REJECTED = "REJECTED"
    VOIDED = "VOIDED"


Review = tuple[
    datetime, str, float, Optional[Annotated[str, Field(max_length=2048)]]
]  # (timestamp, reviewer_uid, score, notes)


class DirectorPreviousExperienceReview(BaseModel):
    reviewer: str
    reviewed_at: datetime
    previous_experience: Optional[float] = None
    has_socials: Optional[float] = None


def make_empty_none(val: Any) -> Any:
    """Browser will send empty strings for unspecified form inputs."""
    if val == "":
        return None
    return val


def make_list(val: Any) -> Any:
    """Older records may store single-select fields as scalars."""
    if val is None:
        return []
    if isinstance(val, list):
        return val
    return [val]


def count_words(value: str) -> int:
    return len(value.split())


def validate_75_words(value: str) -> str:
    if count_words(value) > 75:
        raise ValueError("Response must be 75 words or fewer.")
    return value


def validate_100_words(value: str) -> str:
    if count_words(value) > 100:
        raise ValueError("Response must be 100 words or fewer.")
    return value


def validate_150_words(value: str) -> str:
    if count_words(value) > 150:
        raise ValueError("Response must be 150 words or fewer.")
    return value


# Ensure this array matches FIELDS_With_OTHER in frontend BaseForm.tsx
FIELDS_SUPPORTING_OTHER = [
    "pronouns",
    "ethnicity",
    "school",
    "major",
    "tech_experienced_technologies",
    "hardware_experienced_technologies",
    "design_experienced_tools",
    "dietary_restrictions",
    "ih_reference",
    "areas_interested",
    "education_level",
]


NullableHttpUrl = Annotated[Union[None, HttpUrl], BeforeValidator(make_empty_none)]
NullableStr = Annotated[Union[None, str], BeforeValidator(make_empty_none)]
NullableInt = Annotated[Union[None, int], BeforeValidator(make_empty_none)]
StringList = Annotated[list[str], BeforeValidator(make_list)]


# hacker application model
class BaseApplicationData(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, str_max_length=254)

    pronouns: StringList = []

    ethnicity: str
    is_first_hackathon: bool

    school: str
    major: str
    education_level: str
    t_shirt_size: Literal["S", "M", "L", "XL"]
    dietary_restrictions: StringList = []
    allergies: Union[str, None] = Field(None, max_length=2048)
    # Field for question: "How did you hear about IrvineHacks?"
    ih_reference: list[str] = []

    portfolio: NullableHttpUrl = None
    linkedin: NullableHttpUrl = None

    areas_interested: list[str] = []
    frq_curiosity: str = Field(max_length=2048)
    frq_teamwork: str = Field(max_length=2048)

    character_head_index: Optional[int] = None
    character_body_index: Optional[int] = None
    character_feet_index: Optional[int] = None
    character_companion_index: Optional[int] = None

    is_18_older: bool

    _validate_frq_words = field_validator("frq_curiosity", "frq_teamwork")(
        validate_150_words
    )


Hour = Annotated[int, Field(ge=7, lt=24)]

SlurpeeCupSize = Literal["small", "medium", "large"]
SlurpeeFlavor = Literal[
    "creativity", "explorer", "problem_solving", "communication", "project_management"
]
SlurpeeTopping = Literal[
    "software", "hardware", "ai_data", "infrastructure", "industry", "design", "fun"
]

VolunteerTask = Literal[
    "setup_inventory",
    "teardown",
    "floor_security",
    "food_service",
    "info_snack_table",
    "social_events",
    "sponsor_support",
    "workshop_support",
]
MIN_VOLUNTEER_HOURS = 10
MAX_VOLUNTEER_HOURS = 33


class BaseMentorApplicationData(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, str_max_length=254)

    mentor_type: list[str]

    pronouns: StringList = []
    # ethnicity: str
    school: str
    major: str
    education_level: str
    t_shirt_size: Literal["S", "M", "L", "XL"]
    dietary_restrictions: StringList
    allergies: Union[str, None] = Field(None, max_length=2048)
    # Field for question: "How did you hear about IrvineHacks?"
    ih_reference: list[str] = []

    tech_experienced_technologies: list[str] = []
    hardware_experienced_technologies: list[str] = []
    design_experienced_tools: list[str] = []

    git_experience: str
    arduino_experience: str
    figma_experience: str

    github: NullableHttpUrl = None
    portfolio: NullableHttpUrl = None
    linkedin: NullableHttpUrl = None
    mentor_prev_experience_saq1: Union[str, None] = Field(None, max_length=2048)
    mentor_interest_saq2: str = Field(max_length=2048)
    mentor_tech_saq3: str = Field(max_length=2048)
    mentor_design_saq4: str = Field(max_length=2048)
    mentor_interest_saq5: str = Field(max_length=2048)

    slurpee_cup_size: SlurpeeCupSize
    slurpee_flavor: SlurpeeFlavor
    slurpee_toppings: list[SlurpeeTopping] = Field(min_length=1)
    slurpee_straws: int = Field(ge=1, le=1)
    slurpee_name: str = Field(max_length=50)

    friday_availability: list[Hour] = []
    saturday_availability: list[Hour] = []
    sunday_availability: list[Hour] = []

    resume_share_to_sponsors: bool = False
    # other_questions: Union[str, None] = Field(None, max_length=2048)
    is_18_older: bool


class BaseVolunteerApplicationData(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, str_max_length=1024)

    pronouns: StringList = []
    is_18_older: bool
    t_shirt_size: Literal["S", "M", "L", "XL"]
    school: str
    education_level: str
    major: str
    # Field for question: "How did you hear about IrvineHacks?"
    ih_reference: list[str] = []
    hack_uci_events: list[str] = []
    dietary_restrictions: StringList = []
    allergies: Union[str, None] = Field(None, max_length=2048)

    friday_availability: list[Hour] = []
    saturday_availability: list[Hour] = []
    sunday_availability: list[Hour] = []

    frq_volunteer: str = Field(max_length=2048)


class BaseZotHacksHackerApplicationData(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, str_max_length=1024)

    pronouns: StringList = []
    is_18_older: bool
    discord_username: str
    school_year: str
    dietary_restrictions: StringList = []
    allergies: Union[str, None] = Field(None, max_length=2048)

    major: str
    hackathon_experience: Literal["first_time", "some_experience", "veteran"]

    collaboration_saq: str = Field(max_length=1024)
    tech_inspiration_saq: str = Field(max_length=1024)
    uci_gift_saq: str = Field(max_length=1024)
    drawing_response: str = Field(min_length=1, max_length=2_000_000)
    peter_thought_process_saq: str = Field(min_length=1, max_length=1024)
    comments: Union[str, None] = Field(None, max_length=2048)

    _validate_collaboration_words = field_validator("collaboration_saq")(
        validate_100_words
    )
    _validate_tech_inspiration_words = field_validator("tech_inspiration_saq")(
        validate_100_words
    )
    _validate_uci_gift_words = field_validator("uci_gift_saq")(validate_100_words)
    _validate_peter_thought_process_words = field_validator(
        "peter_thought_process_saq"
    )(validate_100_words)


class BaseZotHacksMentorApplicationData(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, str_max_length=1024)

    is_18_older: bool
    pronouns: StringList = []
    dietary_restrictions: StringList = []
    allergies: Union[str, None] = Field(None, max_length=2048)

    phone_number: str
    discord_username: str
    major: str
    academic_status: str

    linkedin: NullableHttpUrl = None
    github: NullableHttpUrl = None
    portfolio: NullableHttpUrl = None

    tech_stack_frq: str = Field(max_length=2048)
    frontend_backend_frq: str = Field(max_length=2048)
    teaching_experience_frq: str = Field(max_length=2048)
    team_leadership_frq: str = Field(max_length=2048)
    comments: Union[str, None] = Field(None, max_length=2048)

    skill_python: NullableInt = None
    skill_java: NullableInt = None
    skill_c__: NullableInt = None
    skill_javascript: NullableInt = None
    other_languages_name: NullableStr = None

    skill_html_css: NullableInt = None
    skill_react_js: NullableInt = None
    skill_next_js_vite: NullableInt = None
    skill_fastapi_node_js: NullableInt = None
    other_frameworks_name: NullableStr = None

    skill_git: NullableInt = None
    skill_sql__any_variation_: NullableInt = None
    skill_aws_services: NullableInt = None
    skill_vercel_github_pages: NullableInt = None
    other_tools_platforms_name: NullableStr = None


class RawHackerApplicationData(BaseApplicationData):
    """Expected to be sent by the form on the site."""

    first_name: str
    last_name: str
    resume: Union[UploadFile, None] = None
    application_type: Literal["Hacker"]

    slurpee_cup_size: SlurpeeCupSize
    slurpee_flavor: SlurpeeFlavor
    slurpee_toppings: list[SlurpeeTopping] = Field(min_length=1)
    slurpee_straws: int = Field(ge=0, le=3)
    slurpee_name: str = Field(max_length=50)
    frq_slurpee: str = Field(max_length=2048)

    _validate_slurpee_words = field_validator("frq_slurpee")(validate_75_words)


class RawMentorApplicationData(BaseMentorApplicationData):
    """Expected to be sent by the form on the site."""

    first_name: str
    last_name: str
    resume: UploadFile
    application_type: Literal["Mentor"]

    _validate_100_word_answers = field_validator(
        "mentor_interest_saq2", "mentor_interest_saq5"
    )(validate_100_words)
    _validate_150_word_answers = field_validator("mentor_tech_saq3")(validate_150_words)


class RawVolunteerApplicationData(BaseVolunteerApplicationData):
    """Expected to be sent by the volunteer form on the site."""

    first_name: str
    last_name: str
    resume: None = None  # to simplify usage of union
    application_type: Literal["Volunteer"]

    ethnicity: str
    is_first_hackathon: bool
    volunteer_hours: int = Field(ge=MIN_VOLUNTEER_HOURS, le=MAX_VOLUNTEER_HOURS)
    volunteer_tasks: list[VolunteerTask] = Field(min_length=1)
    frq_wish: str = Field(max_length=2048)

    slurpee_cup_size: SlurpeeCupSize
    slurpee_flavor: SlurpeeFlavor
    slurpee_toppings: list[SlurpeeTopping] = Field(min_length=1)
    slurpee_straws: int = Field(ge=1, le=1)
    slurpee_name: str = Field(max_length=50)

    _validate_frq_words = field_validator("frq_volunteer", "frq_wish")(
        validate_150_words
    )

    @model_validator(mode="after")
    def check_availability(self) -> "RawVolunteerApplicationData":
        available_hours = (
            len(set(self.friday_availability))
            + len(set(self.saturday_availability))
            + len(set(self.sunday_availability))
        )
        if available_hours < MIN_VOLUNTEER_HOURS:
            raise ValueError(
                f"Availability must be at least {MIN_VOLUNTEER_HOURS} hours."
            )
        if self.volunteer_hours > available_hours:
            raise ValueError("Requested hours cannot exceed available hours.")
        return self


class RawZotHacksHackerApplicationData(BaseZotHacksHackerApplicationData):
    first_name: str
    last_name: str
    resume: Union[UploadFile, None] = None
    application_type: Literal["Hacker"]


class RawZotHacksMentorApplicationData(BaseZotHacksMentorApplicationData):
    first_name: str
    last_name: str
    resume: Union[UploadFile, None] = None
    application_type: Literal["Mentor"]

    skill_python: int
    skill_java: int
    skill_c__: int
    skill_javascript: int
    skill_html_css: int
    skill_react_js: int
    skill_next_js_vite: int


class ProcessedHackerApplicationData(BaseApplicationData):
    email: EmailStr
    resume_url: Union[HttpUrl, None] = None
    submission_time: datetime
    # Applications from before 2027 have a character instead of a slurpee
    slurpee_cup_size: Optional[SlurpeeCupSize] = None
    slurpee_flavor: Optional[SlurpeeFlavor] = None
    slurpee_toppings: list[SlurpeeTopping] = []
    slurpee_straws: Optional[int] = None
    slurpee_name: Optional[str] = None
    frq_slurpee: Optional[str] = None
    reviews: list[Review] = []
    review_breakdown: dict[str, dict[str, float]] = {}
    # TODO: Create aliases for review_breakdown
    # dict[reviewer_uid, dict[field_name, score]]
    global_field_scores: dict[str, float] = {}
    # TODO: Create aliases for these global_field_scores
    # dict[field that can have detailed reviews, score]
    director_previous_experience_review: Optional[DirectorPreviousExperienceReview] = (
        None
    )

    @model_serializer(mode="wrap")
    def omit_empty_director_review(
        self, handler: SerializerFunctionWrapHandler
    ) -> dict[str, Any]:
        data: dict[str, Any] = handler(self)
        if self.director_previous_experience_review is None:
            data.pop("director_previous_experience_review", None)
        return data

    @field_serializer("linkedin", "portfolio", "resume_url")
    def url2str(self, val: Union[HttpUrl, None]) -> Union[str, None]:
        if val is not None:
            return str(val)
        return val


class ProcessedMentorApplicationData(BaseMentorApplicationData):
    email: EmailStr
    resume_url: Union[HttpUrl, None] = None
    submission_time: datetime
    reviews: list[Review] = []

    @field_serializer("linkedin", "github", "portfolio", "resume_url")
    def url2str(self, val: Union[HttpUrl, None]) -> Union[str, None]:
        if val is not None:
            return str(val)
        return val


class ProcessedVolunteerApplication(BaseVolunteerApplicationData):
    # Applications from before 2027 don't have these answers
    ethnicity: Optional[str] = None
    is_first_hackathon: Optional[bool] = None
    volunteer_hours: Optional[int] = None
    volunteer_tasks: list[VolunteerTask] = []
    frq_wish: Optional[str] = None
    slurpee_cup_size: Optional[SlurpeeCupSize] = None
    slurpee_flavor: Optional[SlurpeeFlavor] = None
    slurpee_toppings: list[SlurpeeTopping] = []
    slurpee_straws: Optional[int] = None
    slurpee_name: Optional[str] = None

    # TODO: specify common attributes in mixin
    email: EmailStr
    submission_time: datetime
    reviews: list[Review] = []


class ProcessedZotHacksHackerApplicationData(BaseZotHacksHackerApplicationData):
    email: EmailStr
    resume_url: Union[HttpUrl, None] = None
    submission_time: datetime
    reviews: list[Review] = []
    review_breakdown: dict[str, dict[str, float]] = {}
    # TODO: Create aliases for review_breakdown
    # dict[reviewer_uid, dict[field_name, score]]
    global_field_scores: dict[str, float] = {}
    # TODO: Create aliases for these global_field_scores
    # dict[field that can have detailed reviews, score]

    @field_serializer("resume_url")
    def url2str(self, val: Union[HttpUrl, None]) -> Union[str, None]:
        if val is not None:
            return str(val)
        return val


class ProcessedZotHacksMentorApplication(BaseZotHacksMentorApplicationData):
    email: EmailStr
    resume_url: NullableHttpUrl = None
    submission_time: datetime
    reviews: list[Review] = []

    @field_serializer("linkedin", "github", "portfolio", "resume_url")
    def url2str(self, val: Union[HttpUrl, None]) -> Union[str, None]:
        if val is not None:
            return str(val)
        return val


# To add more discriminating values, add a string
# that doesn't appear in any other form
def get_discriminator_value(v: Any) -> str:
    if isinstance(v, dict):
        if "frq_curiosity" in v:
            return "hacker"
        if "mentor_prev_experience_saq1" in v:
            return "mentor"
        if "frq_volunteer" in v:
            return "volunteer"
        if "tech_inspiration_saq" in v:
            return "zothacks_hacker"
        if "tech_stack_frq" in v:
            return "zothacks_mentor"

    if "frq_curiosity" in dir(v):
        return "hacker"
    if "mentor_prev_experience_saq1" in dir(v):
        return "mentor"
    if "frq_volunteer" in dir(v):
        return "volunteer"
    if "tech_inspiration_saq" in dir(v):
        return "zothacks_hacker"
    if "tech_stack_frq" in dir(v):
        return "zothacks_mentor"
    return ""


ProcessedApplicationDataUnion = Annotated[
    Union[
        Annotated[ProcessedHackerApplicationData, Tag("hacker")],
        Annotated[ProcessedMentorApplicationData, Tag("mentor")],
        Annotated[ProcessedVolunteerApplication, Tag("volunteer")],
        Annotated[ProcessedZotHacksHackerApplicationData, Tag("zothacks_hacker")],
        Annotated[ProcessedZotHacksMentorApplication, Tag("zothacks_mentor")],
    ],
    Discriminator(get_discriminator_value),
]


def get_raw_hacker_discriminator_value(v: Any) -> str:
    """Discriminator function for raw hacker application data."""
    if isinstance(v, dict):
        if "frq_curiosity" in v:
            return "hacker"
        if "tech_inspiration_saq" in v:
            return "zothacks_hacker"

    # For object instances, check attributes
    if hasattr(v, "frq_curiosity"):
        return "hacker"
    if hasattr(v, "tech_inspiration_saq"):
        return "zothacks_hacker"
    return ""


RawHackerApplicationDataUnion = Annotated[
    Union[
        Annotated[RawHackerApplicationData, Tag("hacker")],
        Annotated[RawZotHacksHackerApplicationData, Tag("zothacks_hacker")],
    ],
    Discriminator(get_raw_hacker_discriminator_value),
]


def get_raw_mentor_discriminator_value(v: Any) -> str:
    """Discriminator function for raw mentor application data."""
    if isinstance(v, dict):
        # Check for unique fields to distinguish between the two types
        if "mentor_prev_experience_saq1" in v:
            return "mentor"
        if "tech_stack_frq" in v:
            return "zothacks_mentor"

    # For object instances, check attributes
    if hasattr(v, "mentor_prev_experience_saq1"):
        return "mentor"
    if hasattr(v, "tech_stack_frq"):
        return "zothacks_mentor"

    return ""


RawMentorApplicationDataUnion = Annotated[
    Union[
        Annotated[RawMentorApplicationData, Tag("mentor")],
        Annotated[RawZotHacksMentorApplicationData, Tag("zothacks_mentor")],
    ],
    Discriminator(get_raw_mentor_discriminator_value),
]
