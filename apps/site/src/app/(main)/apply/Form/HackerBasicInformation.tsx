import DropdownSelect from "@/lib/components/forms/DropdownSelect";
import MultipleSelect from "@/lib/components/forms/MultipleSelect";
import TextInput from "@/lib/components/forms/TextInput";
import styles from "@/lib/components/forms/inputs.module.scss";
import ApplicationCard from "@/lib/components/forms/shared/ApplicationCard";
import ApplicationTitle from "@/lib/components/forms/shared/ApplicationTitle";
import {
	majorOptions,
	universityOptions,
} from "@/lib/components/forms/shared/SchoolInformation";
import SectionHeader from "@/lib/components/forms/shared/SectionHeader";

const pronounOptions = [
	{ value: "he", text: "He/him/his" },
	{ value: "she", text: "She/her/hers" },
	{ value: "they", text: "They/them/theirs" },
	{ value: "other", text: "Other:" },
];

// `row` is the visual row in Figma
const ethnicityOptions = [
	{ value: "American", text: "American Indian or Alaskan", row: 0 },
	{ value: "Asian", text: "Asian or Pacific Islander", row: 0 },
	{ value: "White", text: "White or Caucasian", row: 0 },
	{ value: "Black", text: "Black or African American", row: 1 },
	{ value: "Hispanic", text: "Hispanic", row: 1 },
	{ value: "Two-or-more", text: "Mixed (2 or more)", row: 1 },
	{ value: "other", text: "Other:", row: 1 },
	{ value: "Prefer not to answer", text: "Prefer not to answer", row: 2 },
];

const educationOptions = [
	{ value: "first-year-undergrad", text: "First Year", row: 0 },
	{
		value: "second-year-undergrad",
		text: "Second Year",
		row: 0,
		className: "sm:w-[174px]",
	},
	{
		value: "third-year-undergrad",
		text: "Third Year",
		row: 0,
		className: "sm:w-[154px]",
	},
	{
		value: "fourth-year-undergrad",
		text: "Fourth Year",
		row: 0,
		className: "sm:w-[165px]",
	},
	{
		value: "fifth-year-undergrad",
		text: "Fifth+ Year",
		row: 0,
		className: "sm:w-[165px]",
	},
	{ value: "high school", text: "High School: 18+ Years old", row: 1 },
	{ value: "graduate", text: "Graduate", row: 1 },
	{ value: "Masters", text: "Masters", row: 1, className: "sm:w-[144px]" },
	{ value: "other", text: "Other:", row: 1 },
];

const yesNoOptions = [
	{ value: "true", text: "Yes" },
	{ value: "false", text: "No" },
];

// same values the previous BasicInformation saved
const firstHackathonOptions = [
	{ value: "Yes", text: "Yes" },
	{ value: "No", text: "No" },
];

const lineClass = "h-[25px] w-full text-[18px] max-sm:h-[34px]";
const captionClass =
	"text-[20px] font-normal leading-[1.364] max-sm:text-[16px]";

export default function BasicInformation() {
	return (
		<ApplicationCard className="gap-[29px]" fullHeight>
			<ApplicationTitle>Hacker Application</ApplicationTitle>

			<SectionHeader>Personal Information</SectionHeader>

			<div className="flex w-full flex-col gap-7">
				<div
					role="group"
					aria-labelledby="full_name_heading"
					className="grid grid-cols-[163px_minmax(0,1fr)] items-start max-sm:grid-cols-1"
				>
					<h3
						id="full_name_heading"
						className={`pl-[7px] max-sm:pl-0 ${styles.label}`}
					>
						FULL NAME:
					</h3>
					<div className="grid grid-cols-[2fr_3fr] max-sm:grid-cols-1 max-sm:gap-3">
						{/* the captions are under the lines */}
						<TextInput
							name="first_name"
							labelText="First"
							labelClass={`${captionClass} sm:pl-[46px]`}
							containerClass="flex min-w-0 flex-col-reverse"
							inputClass={lineClass}
							type="text"
							placeholder=""
							isRequired
							showAsterisk={false}
						/>
						<TextInput
							name="last_name"
							labelText="Last"
							labelClass={captionClass}
							containerClass="flex min-w-0 flex-col-reverse"
							inputClass={lineClass}
							type="text"
							placeholder=""
							isRequired
							showAsterisk={false}
						/>
					</div>
				</div>

				<TextInput
					name="preferred_email"
					labelText="PREFERRED EMAIL:"
					containerClass="grid grid-cols-[249px_minmax(0,1fr)] items-start max-sm:grid-cols-1"
					inputClass={lineClass}
					type="email"
					placeholder=""
					isRequired={false}
				/>

				<MultipleSelect
					name="pronouns"
					labelText="PRONOUNS:"
					inlineLabel
					values={pronounOptions}
					inputType="checkbox"
					round
					horizontal
					otherClass="ml-px w-[70px] sm:-translate-y-1"
				/>

				<MultipleSelect
					name="ethnicity"
					labelText="RACE / ETHNICITY:"
					values={ethnicityOptions}
					inputType="radio"
					horizontal
					otherClass="ml-[5px] w-[79px] sm:-translate-y-1"
					isRequired
					showAsterisk={false}
				/>

				<MultipleSelect
					name="is_18_older"
					labelText={
						<>
							You must be 18 years or older to participate in IRVINE hacks.
							<br className="max-sm:hidden" /> Will you meet this requirement by
							February 12 2027?
						</>
					}
					labelClass="text-[24px] font-bold uppercase leading-[1.8] tracking-[0.02em] max-sm:text-[17px] max-sm:leading-normal"
					values={yesNoOptions}
					inputType="radio"
					horizontal
					isRequired
					showAsterisk={false}
				/>

				<MultipleSelect
					name="education_level"
					labelText="CURRENT EDUCATION LEVEL:"
					values={educationOptions}
					inputType="radio"
					horizontal
					isRequired
					showAsterisk={false}
				/>

				<div className="grid grid-cols-[minmax(0,360px)_minmax(0,360px)] items-start gap-x-[155px] max-[1383px]:gap-x-10 gap-y-5 max-[900px]:grid-cols-1">
					<DropdownSelect
						name="school"
						labelText="SCHOOL NAME:"
						values={universityOptions}
						showAsterisk={false}
					/>
					<DropdownSelect
						name="major"
						labelText="MAJOR:"
						values={majorOptions}
						containerClass="mt-1 max-[900px]:mt-0"
						showAsterisk={false}
					/>
				</div>

				<MultipleSelect
					name="is_first_hackathon"
					labelText="IS THIS YOUR FIRST HACKATHON?"
					containerClass="mt-[29px] max-sm:mt-2"
					values={firstHackathonOptions}
					inputType="radio"
					horizontal
					isRequired
					showAsterisk={false}
				/>
			</div>
		</ApplicationCard>
	);
}
