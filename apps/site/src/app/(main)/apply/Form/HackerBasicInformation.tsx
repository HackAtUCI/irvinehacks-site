"use client";

import Image from "next/image";
import { useState } from "react";
import dropdownChevron from "@/assets/icons/dropdown-chevron.svg";
import ApplicationCard from "@/lib/components/forms/shared/ApplicationCard";
import SectionHeader from "@/lib/components/forms/shared/SectionHeader";
import styles from "@/lib/components/forms/shared/BaseForm.module.scss";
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
		{
			value: "second-year-undergrad",
			label: "Second Year",
			className: "sm:w-[174px]",
		},
		{
			value: "third-year-undergrad",
			label: "Third Year",
			className: "sm:w-[154px]",
		},
		{
			value: "fourth-year-undergrad",
			label: "Fourth Year",
			className: "sm:w-[165px]",
		},
		{
			value: "fifth-year-undergrad",
			label: "Fifth+ Year",
			className: "sm:w-[165px]",
		},
	],
	[
		{ value: "high school", label: "High School: 18+ Years old" },
		{ value: "graduate", label: "Graduate" },
		{ value: "Masters", label: "Masters", className: "sm:w-[144px]" },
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

const headingClass = styles.heading;
const choiceClass = `relative flex cursor-pointer items-center gap-[5px] ${styles.choiceText}`;
const rowClass =
	"flex flex-wrap items-center gap-x-[17px] gap-y-[18px] max-sm:gap-y-3";
const lineClass =
	"font-nunito min-w-0 rounded-none border-0 border-b border-form-ink bg-transparent p-0 text-[18px] font-normal text-form-ink focus:border-b-2 focus:outline-none";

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
					border: "2px solid var(--color-form-ink)",
					backgroundColor: checked
						? "var(--color-form-ink)"
						: "var(--color-white)",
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
			className={`h-[25px] max-sm:h-[34px] ${lineClass} ${className}`}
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
}: {
	name: string;
	rows: Option[][];
	otherWidth?: string;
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
		<div className="flex flex-col gap-[18px] max-sm:gap-3">
			{rows.map((row) => (
				<div key={row[0].value} className={rowClass}>
					{row.map((option) => {
						const isOther = option.value === "other";
						return (
							<div
								key={option.value}
								className={`flex items-center gap-[5px] ${
									option.className ?? ""
								}`}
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
			<div className="relative max-w-[360px]">
				<select
					className={`font-nunito w-full appearance-none border-0 ${
						styles.selectBox
					} ${selection ? "pl-4 pr-12" : "pl-[60px] pr-12 max-[1383px]:pl-4"}`}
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
				<Image
					src={dropdownChevron}
					alt=""
					loading="eager"
					className={`pointer-events-none absolute top-1/2 -translate-y-1/2 ${
						selection ? "right-4" : "right-[59px] max-[1383px]:right-4"
					}`}
				/>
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
		<ApplicationCard className="gap-[29px]">
			<h1 className="m-0 text-center text-[50px] font-bold leading-[1.364] max-sm:text-[32px]">
				Hacker Application
			</h1>

			<SectionHeader>Personal Information</SectionHeader>

			<div className="flex w-full flex-col gap-7">
				<div className="grid grid-cols-[163px_minmax(0,1fr)] items-start max-sm:grid-cols-1">
					<label
						className={`pl-[7px] max-sm:pl-0 ${headingClass}`}
						htmlFor="first_name"
					>
						FULL NAME:
					</label>
					<div className="grid grid-cols-[2fr_3fr] max-sm:grid-cols-1 max-sm:gap-3">
						{[
							{ name: "first_name", label: "First", indent: "sm:pl-[46px]" },
							{ name: "last_name", label: "Last", indent: "" },
						].map(({ name, label, indent }) => (
							<div key={name} className="flex min-w-0 flex-col">
								<TextLine name={name} label={`${label} name`} required />
								<span
									className={`text-[20px] leading-[1.364] max-sm:text-[16px] ${indent}`}
								>
									{label}
								</span>
							</div>
						))}
					</div>
				</div>

				<div className="grid grid-cols-[249px_minmax(0,1fr)] items-start max-sm:grid-cols-1">
					<label className={headingClass} htmlFor="preferred_email">
						PREFERRED EMAIL:
					</label>
					<TextLine name="preferred_email" type="email" />
				</div>

				<div className={rowClass}>
					<h3 className={`-mr-[5px] max-sm:w-full ${headingClass}`}>
						PRONOUNS:
					</h3>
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
									className="w-[70px] sm:-translate-y-1"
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
						otherWidth="ml-[5px] w-[79px] sm:-translate-y-1"
					/>
				</div>

				<div className="flex flex-col gap-[18px]">
					<p className="m-0 text-[24px] font-bold uppercase leading-[1.8] tracking-[0.02em] max-sm:text-[17px] max-sm:leading-normal">
						You must be 18 years or older to participate in IRVINE hacks.
						<br className="max-sm:hidden" /> Will you meet this requirement by
						February 12 2027?
					</p>
					<RadioOptions name="is_18_older" rows={yesNoRows} />
				</div>

				<div className="flex flex-col gap-[18px]">
					<h3 className={headingClass}>CURRENT EDUCATION LEVEL:</h3>
					<RadioOptions
						name="education_level"
						rows={educationRows}
						otherWidth="ml-[5px] w-[96px] sm:-translate-y-1"
					/>
				</div>

				<div className="grid grid-cols-[minmax(0,360px)_minmax(0,360px)] items-start gap-x-[155px] max-[1383px]:gap-x-10 gap-y-5 max-[900px]:grid-cols-1">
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

				<div className="mt-[29px] max-sm:mt-2 flex flex-col gap-[18px]">
					<h3 className={headingClass}>IS THIS YOUR FIRST HACKATHON?</h3>
					<RadioOptions name="is_first_hackathon" rows={firstHackathonRows} />
				</div>
			</div>
		</ApplicationCard>
	);
}
