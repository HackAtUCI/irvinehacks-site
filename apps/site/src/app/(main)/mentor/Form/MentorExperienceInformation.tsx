"use client";

import { ReactNode, useEffect, useId, useState } from "react";

import CheckDropdown from "@/lib/components/forms/CheckDropdown";
import MultipleSelect from "@/lib/components/forms/MultipleSelect";
import { MultipleSelectSet } from "@/lib/components/forms/MultipleSelectSet/MultipleSelectSet";
import { useMultipleSelectSet } from "@/lib/components/forms/MultipleSelectSet/MultipleSelectSetContext";
import RequiredAsterisk from "@/lib/components/forms/RequiredAsterisk";
import TextInput from "@/lib/components/forms/TextInput";
import styles from "@/lib/components/forms/inputs.module.scss";
import ApplicationCard from "@/lib/components/forms/shared/ApplicationCard";
import ContinueButton from "@/lib/components/forms/shared/ContinueButton";
import { useDraftContext } from "@/lib/components/forms/shared/DraftContext";
import ResumeInformation from "@/lib/components/forms/shared/ResumeInformation";
import SectionHeader from "@/lib/components/forms/shared/SectionHeader";

import ProfileInformation from "./MentorProfileInformation";

const ratingOptions = ["1", "2", "3", "4", "5"].map((rating) => ({
	value: rating,
	text: rating,
	className: "sm:w-[98px]",
}));

const techSkills = [
	{ value: "python", text: "Python" },
	{ value: "java", text: "Java" },
	{ value: "cpp", text: "C++" },
	{ value: "javascript", text: "JavaScript" },
	{ value: "typescript", text: "TypeScript" },
	{ value: "html_css", text: "HTML/CSS" },
	{ value: "react", text: "React" },
	{ value: "nextjs", text: "Next" },
	{ value: "csharp", text: "C#" },
	{ value: "unity", text: "Unity UE5" },
	{ value: "godot", text: "Godot" },
	{ value: "sql", text: "SQL" },
	{ value: "aws", text: "AWS" },
	{ value: "vercel", text: "Vercel" },
	{ value: "other", text: "Other (please specify):" },
];

const hardwareSkills = [
	{ value: "arduino", text: "Arduino" },
	{ value: "arduino_ide", text: "Arduino IDE" },
	{ value: "embedded_c_cpp", text: "Embedded C/C++" },
	{ value: "embedded_systems", text: "Embedded Systems" },
	{ value: "breadboard_circuits", text: "Breadboard Circuits" },
	{ value: "circuit_prototyping", text: "Circuit Prototyping" },
	{ value: "sensors_actuators", text: "Sensors & Actuators" },
	{ value: "multimeter", text: "Multimeter" },
	{ value: "reading_datasheets", text: "Reading Datasheets" },
	{
		value: "serial_communication",
		text: "Serial Communication (UART/I2C/SPI)",
	},
	{ value: "hardware_debugging", text: "Hardware Debugging" },
	{ value: "power_management", text: "Power Management" },
	{ value: "other", text: "Other (please specify):" },
];

const yesNoOptions = [
	{ value: "yes", text: "Yes" },
	{ value: "no", text: "No" },
];

function ExperienceRating({
	name,
	isRequired,
	children,
}: {
	name: string;
	isRequired?: boolean;
	children: ReactNode;
}) {
	return (
		<div>
			<h3 id={`${name}_heading`} className={styles.label}>
				{children}
			</h3>
			<p className="m-0 mb-[18px] text-[19px] max-sm:text-[15px]">
				No Experience to Expert on a 1-5 scale
			</p>
			<div role="group" aria-labelledby={`${name}_heading`}>
				<MultipleSelect
					name={name}
					labelText=""
					values={ratingOptions}
					inputType="radio"
					horizontal
					isRequired={isRequired}
				/>
			</div>
		</div>
	);
}

// Keeps the picked skills in the draft, and tells the surrounding
// MultipleSelectSet whether anything is picked
function SkillDropdown({
	name,
	label,
	options,
}: {
	name: string;
	label: string;
	options: { value: string; text: string }[];
}) {
	const draft = useDraftContext();
	const saved = draft?.initialValues[name];
	const savedOther = draft?.initialValues[`_other_${name}`];
	const [selected, setSelected] = useState<string[]>(
		Array.isArray(saved) ? saved : [],
	);
	const [otherText, setOtherText] = useState(
		typeof savedOther === "string" ? savedOther : "",
	);

	const id = useId();
	const set = useMultipleSelectSet();
	const anySelected = selected.length > 0;
	useEffect(() => {
		set?.reportChecked(id, anySelected);
	}, [anySelected, id, set]);

	return (
		<div>
			<p className={`m-0 mb-2 ${styles.choiceText}`}>{label}</p>
			<CheckDropdown
				label={`${label} skills`}
				name={name}
				options={options}
				firstIsNone={false}
				selected={selected}
				otherText={otherText}
				onChange={(next, nextOther) => {
					setSelected(next);
					setOtherText(nextOther);
					draft?.setValue(name, next);
					draft?.setValue(`_other_${name}`, nextOther);
				}}
			/>
		</div>
	);
}

export default function MentorExperienceInformation() {
	const draft = useDraftContext();

	return (
		<ApplicationCard fullHeight>
			<SectionHeader>Personal Information Continued</SectionHeader>

			<div className="mt-[81px] flex flex-col gap-[60px] max-sm:mt-8 max-sm:gap-9">
				<TextInput
					name="mentor_prev_experience_saq1"
					labelText="Have you participated or mentored at a hackathon before? If so, please list which ones. e.g. IrvineHacks 2025 (Hacker), ZotHacks 2025 (Mentor)"
					labelClass={`max-w-[892px] ${styles.label}`}
					containerClass="flex flex-col"
					inputClass="mt-[17px] h-[34px] w-[410px] max-w-full text-[20px]"
					type="text"
					placeholder=""
					isRequired={false}
				/>

				<ExperienceRating name="git_experience" isRequired>
					Rate your experience with Git <RequiredAsterisk />
				</ExperienceRating>

				<ExperienceRating name="arduino_experience">
					Rate your experience with Arduino IDE
				</ExperienceRating>
				{/* optional, but the API returns a 422 if the field is missing */}
				{!draft?.initialValues.arduino_experience && (
					<input type="hidden" name="arduino_experience" value="" />
				)}

				{/* at least one skill from either dropdown */}
				<MultipleSelectSet
					className="flex flex-col gap-[18px]"
					labelText="List of technical skills"
					isRequired
				>
					<div className="grid grid-cols-2 gap-x-10 gap-y-5 max-[900px]:grid-cols-1">
						<SkillDropdown
							name="tech_experienced_technologies"
							label="Tech"
							options={techSkills}
						/>
						<SkillDropdown
							name="hardware_experienced_technologies"
							label="Hardware"
							options={hardwareSkills}
						/>
					</div>
				</MultipleSelectSet>

				<ResumeInformation isRequired />

				<MultipleSelect
					name="resume_share_to_sponsors"
					labelText="Would you like us to share your resume with our sponsors?"
					values={yesNoOptions}
					inputType="radio"
					horizontal
				/>

				<ProfileInformation />

				<p className={`m-0 ${styles.choiceText}`}>
					Note: If you have any questions about IrvineHacks or being a mentor,
					please email <strong>hack@uci.edu</strong>.
				</p>
			</div>

			<ContinueButton
				text="Continue to Free Response ➔"
				className="mt-[49px]"
			/>
		</ApplicationCard>
	);
}