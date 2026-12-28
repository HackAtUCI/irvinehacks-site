"use client";

import { useState } from "react";
import { useDraftContext } from "@/lib/components/forms/shared/DraftContext";
import type { DraftFieldValue } from "@/lib/components/forms/shared/DraftContext";

type Option = { value: string; label: string; className?: string };

const pronounOptions: Option[] = [
	{ value: "he", label: "He/him/his" },
	{ value: "she", label: "She/her/hers" },
	{ value: "they", label: "They/them/theirs" },
	{ value: "other", label: "Other:" },
];

// Nested arrays are the visual rows in Figma
const ethnicityRows: Option[][] = [
	[
		{ value: "American", label: "American Indian or Alaskan" },
		{ value: "Asian", label: "Asian or Pacific Islander" },
		{ value: "White", label: "White or Caucasian" },
	],
	[
		{ value: "Black", label: "Black or African American" },
		{ value: "Hispanic", label: "Hispanic" },
		{ value: "Two-or-more", label: "Mixed (2 or more)" },
		{ value: "other", label: "Other:" },
	],
	[{ value: "Prefer not to answer", label: "Prefer not to answer" }],
];

const educationRows: Option[][] = [
	[
		{ value: "first-year-undergrad", label: "First Year" },
		{ value: "second-year-undergrad", label: "Second Year" },
		{ value: "third-year-undergrad", label: "Third Year", className: "ml-[6px]" },
		{ value: "fourth-year-undergrad", label: "Fourth Year", className: "ml-[8px]" },
		{ value: "fifth-year-undergrad", label: "Fifth+ Year", className: "ml-[7px]" },
	],
	[
		{ value: "high school", label: "High School: 18+ Years old" },
		{ value: "graduate", label: "Graduate" },
		{ value: "Masters", label: "Masters" },
		{ value: "other", label: "Other:" },
	],
];

const yesNoRows: Option[][] = [
	[
		{ value: "true", label: "Yes" },
		{ value: "false", label: "No" },
	],
];

// same values the previous BasicInformation saved
const firstHackathonRows: Option[][] = [
	[
		{ value: "Yes", label: "Yes" },
		{ value: "No", label: "No" },
	],
];

const schoolOptions = [
	"UC Irvine",
	"UC Berkeley",
	"UCLA",
	"UC Riverside",
	"UC San Diego",
	"UC Santa Barbara",
	"Cal Poly Pomona",
	"Cal State Fullerton",
	"Cal State Long Beach",
	"other",
];

const majorOptions = [
	"Business Information Management",
	"Computer Science",
	"Computer Science and Engineering",
	"Data Science",
	"Informatics",
	"Electrical Engineering",
	"Game Design and Interactive Media",
	"Software Engineering",
	"N/A (High School)",
	"Undeclared",
	"other",
];

const textClass = "text-[22px] leading-[1.364]";
const headingClass = `m-0 font-bold ${textClass}`;
const choiceClass = `relative flex cursor-pointer items-center gap-[6px] font-light ${textClass}`;
const rowClass = "flex flex-wrap items-center gap-x-[17px] gap-y-[18px]";
const lineClass =
	"font-nunito min-w-0 rounded-none border-0 border-b border-black bg-transparent p-0 text-[18px] font-light text-black focus:border-b-2 focus:outline-none";

function readString(value: DraftFieldValue | undefined): string {
	return typeof value === "string" ? value : "";
}

function readStringList(value: DraftFieldValue | undefined): string[] {
	return Array.isArray(value)
		? value.filter((item) => typeof item === "string")
		: [];
}

// Visually hidden native input + drawn circle, so global input styles can't shrink it
function Choice({
	checked,
	...inputProps
}: React.InputHTMLAttributes<HTMLInputElement> & { checked: boolean }) {
	return (
		<>
			<input {...inputProps} checked={checked} className="peer sr-only" />
			<span
				aria-hidden="true"
				className="peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-black"
				style={{
					boxSizing: "border-box",
					width: 25,
					height: 25,
					flexShrink: 0,
					borderRadius: "50%",
					border: "2px solid black",
					backgroundColor: checked ? "black" : "white",
				}}
			/>
		</>
	);
}

function TextLine({
	name,
	label,
	type = "text",
	required = false,
	className = "w-full",
	active = true,
	onType,
}: {
	name: string;
	label?: string;
	type?: string;
	required?: boolean;
	className?: string;
	active?: boolean;
	onType?: () => void;
}) {
	const draft = useDraftContext();

	return (
		<input
			className={`h-[30px] ${lineClass} ${className}`}
			id={name}
			// an unselected "Other" line is left out of the form submission
			name={active ? name : undefined}
			aria-label={label}
			type={type}
			required={required}
			defaultValue={readString(draft?.initialValues[name])}
			onChange={(event) => {
				draft?.setValue(name, event.target.value);
				if (event.target.value) onType?.();
			}}
		/>
	);
}

function RadioOptions({
	name,
	rows,
	otherWidth,
	otherClassName = "",
}: {
	name: string;
	rows: Option[][];
	otherWidth?: string;
	otherClassName?: string;
}) {
	const draft = useDraftContext();
	const [selected, setSelected] = useState(() =>
		readString(draft?.initialValues[name]),
	);

	const select = (value: string) => {
		setSelected(value);
		draft?.setValue(name, value);
	};

	return (
		<div className="flex flex-col gap-[18px]">
			{rows.map((row) => (
				<div key={row[0].value} className={rowClass}>
					{row.map((option) => {
						const isOther = option.value === "other";
						return (
							<div
								key={option.value}
								className={`flex items-center gap-[6px] ${isOther ? otherClassName : ""} ${option.className ?? ""}`}
							>
								<label className={choiceClass}>
									<Choice
										type="radio"
										name={name}
										value={option.value}
										required
										checked={selected === option.value}
										onChange={() => select(option.value)}
									/>
									<span>{option.label}</span>
								</label>
								{isOther && (
									<TextLine
										name={`_other_${name}`}
										label={`Other ${name.replace("_", " ")}`}
										className={otherWidth}
										active={selected === "other"}
										required={selected === "other"}
										onType={() => select("other")}
									/>
								)}
							</div>
						);
					})}
				</div>
			))}
		</div>
	);
}

function SelectField({
	name,
	label,
	options,
	className = "",
}: {
	name: string;
	label: string;
	options: string[];
	className?: string;
}) {
	const draft = useDraftContext();
	const [selection, setSelection] = useState(() =>
		readString(draft?.initialValues[name]),
	);

	return (
		<div className={`flex min-w-0 flex-col gap-[18px] ${className}`}>
			<label className={headingClass} htmlFor={name}>
				{label}
			</label>
			<div className="relative">
				<select
					className={`font-nunito h-[79px] w-full appearance-none rounded-[8px] border-0 bg-[#deeaf6] text-[20px] font-normal text-black ${
						selection ? "pl-4 pr-12" : "pl-[60px] pr-[96px]"
					}`}
					id={name}
					name={name}
					value={selection}
					required
					onChange={(event) => {
						setSelection(event.target.value);
						draft?.setValue(name, event.target.value);
					}}
				>
					<option value="" disabled>
						Select an option
					</option>
					{options.map((option) => (
						<option key={option} value={option}>
							{option === "other" ? "Other" : option}
						</option>
					))}
				</select>
				<svg
					aria-hidden="true"
					viewBox="0 0 26 18"
					className={`pointer-events-none absolute top-1/2 h-[18px] w-[26px] -translate-y-1/2 fill-none stroke-black stroke-[3] ${
						selection ? "right-4" : "right-[58px]"
					}`}
				>
					<path d="M2 2l11 13L24 2" />
				</svg>
			</div>
			{selection === "other" && (
				<TextLine name={`_other_${name}`} label={`Other ${name}`} required />
			)}
		</div>
	);
}

export default function BasicInformation() {
	const draft = useDraftContext();
	const [selectedPronouns, setSelectedPronouns] = useState(() =>
		readStringList(draft?.initialValues.pronouns),
	);

	const updatePronoun = (value: string, checked: boolean) => {
		const next = checked
			? [...new Set([...selectedPronouns, value])]
			: selectedPronouns.filter((item) => item !== value);
		setSelectedPronouns(next);
		draft?.setValue("pronouns", next);
	};

	return (
		<section
			className="font-nunito mx-auto flex w-full max-w-[935px] flex-col gap-[29px] text-black"
		>
			<h1 className="m-0 text-center text-[44px] font-semibold leading-[1.364]">
				Hacker Application
			</h1>

			<div className="flex h-[41px] w-full items-center justify-center border-2 border-black bg-[#deeaf6] px-4">
				<h2 className="m-0 text-center text-[26px] font-semibold leading-none">
					Personal Information
				</h2>
			</div>

			<div className="flex w-full flex-col gap-7">
				<div className="grid grid-cols-[163px_minmax(0,1fr)] items-start">
					<label className={`pl-2 ${headingClass}`} htmlFor="first_name">
						FULL NAME:
					</label>
					<div className="grid grid-cols-[2fr_3fr]">
						{[
							{ name: "first_name", label: "First", indent: "pl-[47px]" },
							{ name: "last_name", label: "Last", indent: "" },
						].map(({ name, label, indent }) => (
							<div key={name} className="flex min-w-0 flex-col">
								<TextLine name={name} label={`${label} name`} required />
								<span className={`text-[18px] leading-[1.364] ${indent}`}>
									{label}
								</span>
							</div>
						))}
					</div>
				</div>

				<div className="grid grid-cols-[249px_minmax(0,1fr)] items-start">
					<label className={headingClass} htmlFor="preferred_email">
						PREFERRED EMAIL:
					</label>
					<TextLine name="preferred_email" type="email" />
				</div>

				<div className={rowClass}>
					<h3 className={`-mr-[5px] ${headingClass}`}>PRONOUNS:</h3>
					{pronounOptions.map((option) => (
						<div key={option.value} className="flex items-center gap-[6px]">
							<label className={choiceClass}>
								<Choice
									type="checkbox"
									name="pronouns"
									value={option.value}
									checked={selectedPronouns.includes(option.value)}
									onChange={(event) =>
										updatePronoun(option.value, event.target.checked)
									}
								/>
								<span>{option.label}</span>
							</label>
							{option.value === "other" && (
								<TextLine
									name="_other_pronouns"
									label="Other pronouns"
									className="w-[70px]"
									active={selectedPronouns.includes("other")}
									required={selectedPronouns.includes("other")}
									onType={() => updatePronoun("other", true)}
								/>
							)}
						</div>
					))}
				</div>

				<div className="flex flex-col gap-[18px]">
					<h3 className={headingClass}>RACE / ETHNICITY:</h3>
					<RadioOptions
						name="ethnicity"
						rows={ethnicityRows}
						otherWidth="w-[80px]"
					/>
				</div>

				<div className="flex flex-col gap-[18px]">
					<p className="m-0 text-[22px] font-bold uppercase leading-[34px]">
						You must be 18 years or older to participate in IRVINE hacks.
						<br />
						Will you meet this requirement by February 12 2027?
					</p>
					<RadioOptions name="is_18_older" rows={yesNoRows} />
				</div>

				<div className="flex flex-col gap-[18px]">
					<h3 className={headingClass}>CURRENT EDUCATION LEVEL:</h3>
					<RadioOptions
						name="education_level"
						rows={educationRows}
						otherWidth="w-[96px]"
						otherClassName="ml-6"
					/>
				</div>

				<div className="grid grid-cols-[360px_360px] items-start gap-x-[155px] gap-y-5 max-[900px]:grid-cols-1">
					<SelectField
						name="school"
						label="SCHOOL NAME:"
						options={schoolOptions}
					/>
					<SelectField
						name="major"
						label="MAJOR:"
						options={majorOptions}
						className="mt-1 max-[900px]:mt-0"
					/>
				</div>

				<div className="mt-[34px] flex flex-col gap-[18px]">
					<h3 className={headingClass}>IS THIS YOUR FIRST HACKATHON?</h3>
					<RadioOptions name="is_first_hackathon" rows={firstHackathonRows} />
				</div>
			</div>
		</section>
	);
}
