import MultipleSelect from "@/lib/components/forms/MultipleSelect";
import DropdownSelect from '@/lib/components/forms/DropdownSelect';
import SimpleRadio from "@/lib/components/forms/SimpleRadio";
import TextInput from "@/lib/components/forms/TextInput";
import {
	majorOptions,
	universityOptions,
} from "@/lib/components/forms/shared/SchoolInformation";

const pronouns = [
	{ value: "he", text: "He/him/his" },
	{ value: "she", text: "She/her/hers" },
	{ value: "they", text: "They/them/theirs" },
	{ value: "other", text: "Other:" },
];

const ethnicities = [
	{ value: "American", text: "American Indian or Alaskan" },
	{ value: "Asian", text: "Asian or Pacific Islander" },
	{ value: "White", text: "White or Caucasian" },
	{ value: "Black", text: "Black or African American" },
	{ value: "Hispanic", text: "Hispanic" },
	{ value: "Two-or-more", text: "Mixed (2 or more)" },
	{ value: "other", text: "Other:" },
	{ value: "Prefer not to answer", text: "Prefer not to answer" },
];

const educationLevels = [
	{ value: "first-year-undergrad", text: "First Year" },
	{ value: "second-year-undergrad", text: "Second Year" },
	{ value: "third-year-undergrad", text: "Third Year" },
	{ value: "fourth-year-undergrad", text: "Fourth Year" },
	{ value: "fifth-year-undergrad", text: "Fifth+ Year" },
	{ value: "high school", text: "High School: 18+ Years old" },
	{ value: "graduate", text: "Graduate" },
	{ value: "masters", text: "Masters" },
	{ value: "other", text: "Other:" },
];

const yesNoOptions = [
	{ labelText: "Yes", inputValue: "Yes" },
	{ labelText: "No", inputValue: "No" },
];


export default function MentorBasicInformation() {
	return (
		<div className= "flex flex-col gap-5 w-11/12">
			<p className="text-4xl m-0 max-[700px]:text-3xl">Personal Information</p>
			<div className="flex flex-col w-full">
				<p className="m-0 text-lg mb-2">FULL NAME:</p>
				<div className="flex gap-5 w-full max-[1000px]:flex-col max-[1000px]:items-center">
					<TextInput
						name="first_name"
						labelText="First"
						containerClass="flex flex-col w-1/2 max-[1000px]:w-full"
						isRequired
						type="text"
						placeholder=""
					/>
					<TextInput
						name="last_name"
						labelText="Last"
						containerClass="flex flex-col w-1/2 max-[1000px]:w-full"
						isRequired
						type="text"
						placeholder=""
					/>
				</div>
			</div>

			<TextInput
				name="preferred_email"
				labelText="PREFERRED EMAIL:"
				containerClass="flex flex-col w-full"
				isRequired
				type="email"
				placeholder=""
			/>

			<MultipleSelect
				name="pronouns"
				labelText="PRONOUNS:"
				containerClass="flex flex-col w-full"
				inputType="radio"
				values={pronouns}
				horizontal
			/>

			<MultipleSelect
				name="ethnicity"
				labelText="RACE / ETHNICITY:"
				containerClass="flex flex-col w-full"
				inputType="radio"
				values={ethnicities}
				horizontal
				isRequired
			/>

			<SimpleRadio
				name="is_18_older"
				values={yesNoOptions}
				title="YOU MUST BE 18 YEARS OR OLDER TO PARTICIPATE IN IRVINE HACKS. WILL YOU MEET THIS REQUIREMENT BY FEBRUARY 12 2027?"
				titleClass="text-lg m-0 mb-4"
				containerClassTotal="flex flex-col w-full"
				isRequired
				labelClass="text-lg"
				containerClassInputLabels="flex gap-2 items-center"
				containerClassValues="flex gap-5"
			/>
		
			<MultipleSelect
				name="education_level"
				labelText="CURRENT EDUCATION LEVEL:"
				containerClass="flex flex-col w-full"
				inputType="radio"
				values={educationLevels}
				horizontal
				isRequired
			/>

			<div className="flex gap-5 w-full max-[1000px]:flex-col max-[1000px]:items-center">
				<DropdownSelect
					name="school"
					labelText="SCHOOL NAME:"
					values={universityOptions}
					containerClass="flex flex-col w-1/2 max-[1000px]:w-full"
				/>

				<DropdownSelect
					name="major"
					labelText="MAJOR:"
					values={majorOptions}
					containerClass="flex flex-col w-1/2 max-[1000px]:w-full"
				/>
			</div>

			<SimpleRadio
				name="is_first_hackathon"
				values={yesNoOptions}
				title="IS THIS YOUR FIRST HACKATHON?"
				titleClass="text-lg m-0 mb-4"
				containerClassTotal="flex flex-col w-full"
				isRequired
				labelClass="text-lg"
				containerClassInputLabels="flex gap-2 items-center"
				containerClassValues="flex gap-5"
			/>
		</div>
	);
}
