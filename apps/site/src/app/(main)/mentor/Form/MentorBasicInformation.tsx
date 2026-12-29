import DropdownSelect from "@/lib/components/forms/DropdownSelect";
import MultipleSelect from "@/lib/components/forms/MultipleSelect";
import RequiredAsterisk from "@/lib/components/forms/RequiredAsterisk";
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

const yesNoOptions = [
	{ value: "true", text: "Yes" },
	{ value: "false", text: "No" },
];

const educationOptions = [
	{ value: "high school", text: "High School", row: 0 },
	{ value: "first-year-undergrad", text: "First Year Undergraduate", row: 0 },
	{ value: "second-year-undergrad", text: "Second Year Undergraduate", row: 0 },
	{ value: "third-year-undergrad", text: "Third Year Undergraduate", row: 1 },
	{ value: "fourth-year-undergrad", text: "Fourth Year Undergraduate", row: 1 },
	{ value: "fifth-year-undergrad", text: "Fifth+ Year Undergraduate", row: 2 },
	{ value: "graduate", text: "Graduate", row: 2 },
];

const lineClass = "h-[25px] w-full text-[18px] max-sm:h-[34px]";
const captionClass =
	"text-[20px] font-normal leading-[1.364] max-sm:text-[16px]";

export default function MentorBasicInformation() {
	return (
		<ApplicationCard className="gap-[29px]" fullHeight>
			<ApplicationTitle>Mentor Application</ApplicationTitle>
			<SectionHeader>Personal Information</SectionHeader>

			<div className="flex w-full flex-col gap-7">
				<div
					role="group"
					aria-labelledby="full_name_heading"
					className="grid grid-cols-[176px_minmax(0,1fr)] items-start max-sm:grid-cols-1"
				>
					<h3 id="full_name_heading" className={styles.label}>
						Full name: <RequiredAsterisk />
					</h3>
					<div className="grid grid-cols-[2fr_3fr] max-sm:grid-cols-1 max-sm:gap-3">
						<TextInput
							name="first_name"
							labelText="First"
							labelClass={captionClass}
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
					labelText="Preferred email:"
					containerClass="grid grid-cols-[262px_minmax(0,1fr)] items-start max-sm:grid-cols-1"
					inputClass={lineClass}
					type="email"
					placeholder=""
					isRequired
				/>

				<MultipleSelect
					name="pronouns"
					labelText="Pronouns:"
					inlineLabel
					values={pronounOptions}
					inputType="checkbox"
					round
					horizontal
					otherClass="ml-px w-[70px] sm:-translate-y-1"
					isRequired
				/>

				<MultipleSelect
					name="is_18_older"
					labelText="Will you be 18 years or older by February 12th, 2027?"
					values={yesNoOptions}
					inputType="radio"
					horizontal
					isRequired
				/>

				<MultipleSelect
					name="education_level"
					labelText="Current education level:"
					values={educationOptions}
					inputType="radio"
					horizontal
					isRequired
				/>

				<div className="grid grid-cols-[minmax(0,360px)_minmax(0,360px)] items-start gap-x-[155px] gap-y-5 max-[1383px]:gap-x-10 max-[900px]:grid-cols-1">
					<DropdownSelect
						name="school"
						labelText="School name:"
						values={universityOptions}
					/>
					<DropdownSelect
						name="major"
						labelText="Major:"
						values={majorOptions}
					/>
				</div>
			</div>
		</ApplicationCard>
	);
}
