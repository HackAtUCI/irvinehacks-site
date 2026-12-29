import DropdownSelect from "@/lib/components/forms/DropdownSelect";

//these values can be edited if backend needs it later on

const educationLevels = [
	{ value: "high school", text: "High School (18+)" },
	{ value: "first-year-undergrad", text: "First Year Undergraduate" },
	{ value: "second-year-undergrad", text: "Second Year Undergraduate" },
	{ value: "third-year-undergrad", text: "Third Year Undergraduate" },
	{ value: "fourth-year-undergrad", text: "Fourth Year Undergraduate" },
	{ value: "fifth-year-undergrad", text: "Fifth+ Year Undergraduate" },
	{ value: "graduate", text: "Graduate" },
];
export const universityOptions = [
	{ value: "UC Irvine", text: "UC Irvine" },
	{ value: "UC Berkeley", text: "UC Berkeley" },
	{ value: "UCLA", text: "UCLA" },
	{ value: "UC Riverside", text: "UC Riverside" },
	{ value: "UC San Diego", text: "UC San Diego" },
	{ value: "UC Santa Barbara", text: "UC Santa Barbara" },
	{ value: "Cal Poly Pomona", text: "Cal Poly Pomona" },
	{ value: "Cal State Fullerton", text: "Cal State Fullerton" },
	{ value: "Cal State Long Beach", text: "Cal State Long Beach" },
	{ value: "other", text: "Other" },
];

export const majorOptions = [
	{
		value: "Business Information Management",
		text: "Business Information Management",
	},
	{ value: "Computer Science", text: "Computer Science" },
	{
		value: "Computer Science and Engineering",
		text: "Computer Science and Engineering",
	},
	{ value: "Data Science", text: "Data Science" },
	{ value: "Informatics", text: "Informatics" },
	{ value: "Electrical Engineering", text: "Electrical Engineering" },
	{
		value: "Game Design and Interactive Media",
		text: "Game Design and Interactive Media",
	},
	{ value: "Software Engineering", text: "Software Engineering" },
	{ value: "N/A (High School)", text: "N/A (High School)" },
	{ value: "Undeclared", text: "Undeclared" },
	{ value: "other", text: "Other" },
];

export default function SchoolInformation() {
	return (
		<div className="grid grid-cols-2 items-start gap-x-10 gap-y-7 max-[900px]:grid-cols-1">
			<DropdownSelect
				name="school"
				labelText="School"
				values={universityOptions}
			/>
			<DropdownSelect name="major" labelText="Major" values={majorOptions} />
			<DropdownSelect
				name="education_level"
				labelText="Education Level"
				values={educationLevels}
			/>
		</div>
	);
}
