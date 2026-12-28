"use client";

import SimpleRadio from "@/lib/components/forms/SimpleRadio";
import MultipleSelect from "@/lib/components/forms/MultipleSelect";
import dropdownChevron from "@/assets/icons/dropdown-chevron.svg";
import Image from "next/image";
import { useState } from "react";
import styles from "./BaseForm.module.scss";
import { useDraftContext } from "./DraftContext";

const sizes = [
	{ labelText: "Small", inputValue: "S" },
	{ labelText: "Medium", inputValue: "M" },
	{ labelText: "Large", inputValue: "L" },
	{ labelText: "Extra Large", inputValue: "XL" },
];

const dietary_restrictions = [
	{ value: "anything", text: "None (no restrictions)" },
	{ value: "vegetarian", text: "Vegetarian" },
	{ value: "vegan", text: "Vegan" },
	{ value: "no_beef", text: "No Beef" },
	{ value: "no_pork", text: "No Pork" },
	{ value: "gluten_free", text: "Gluten-free" },
	{ value: "other", text: "Other (please specify):" },
];

const namedAllergies = [
	"No allergies",
	"Peanuts/Tree nuts",
	"Milk/Dairy",
	"Soy",
	"Wheat",
	"Sesame",
];
const allergyOptions = [
	...namedAllergies.map((text) => ({ value: text, text })),
	{ value: "other", text: "Other (please specify):" },
];

// Allergies are stored as one string, so anything that isn't an option is "other"
function parseAllergies(saved: unknown) {
	const items = String(saved ?? "")
		.split(", ")
		.filter(Boolean);
	const other = items.filter((item) => !namedAllergies.includes(item));
	return {
		selected: [
			...namedAllergies.filter((item) => items.includes(item)),
			...(other.length > 0 ? ["other"] : []),
		],
		otherText: other.join(", "),
	};
}

function formatAllergies(selected: string[], otherText: string) {
	return selected
		.map((item) => (item === "other" ? otherText.trim() : item))
		.filter(Boolean)
		.join(", ");
}

// Picking the "none" option (always first) clears the others, and vice versa
function CheckDropdown({
	options,
	selected,
	otherText,
	onChange,
	label,
	name,
	required = false,
}: {
	options: { value: string; text: string }[];
	selected: string[];
	otherText: string;
	onChange: (next: string[], otherText: string) => void;
	label: string;
	name?: string;
	required?: boolean;
}) {
	const none = options[0].value;
	const otherChecked = selected.includes("other");
	const withValue = (value: string) =>
		value === none
			? [none]
			: [...selected.filter((item) => item !== none && item !== value), value];
	const toggle = (value: string) =>
		onChange(
			selected.includes(value)
				? selected.filter((item) => item !== value)
				: withValue(value),
			otherText,
		);

	const renderCheckbox = (value: string) => (
		<input
			type="checkbox"
			name={name}
			value={value}
			checked={selected.includes(value)}
			required={required && value === none && selected.length === 0}
			onChange={() => toggle(value)}
		/>
	);

	return (
		<details
			className="group relative w-[360px] max-w-full"
			// open on invalid so the required message is visible
			onInvalidCapture={(e) => (e.currentTarget.open = true)}
		>
			<summary
				aria-label={`${label}: select all that apply`}
				className={`${styles.selectBox} relative flex list-none items-center border border-transparent pl-[34px] max-sm:pl-4 group-open:rounded-b-none group-open:border-[#1c6bd0] [&::-webkit-details-marker]:hidden`}
			>
				Select all that apply
				<Image
					src={dropdownChevron}
					alt=""
					loading="eager"
					className="absolute left-[min(274px,calc(100%-38px))] top-1/2 -translate-y-1/2 group-open:-scale-y-100"
				/>
			</summary>
			<div className="absolute left-0 top-full z-20 w-full overflow-hidden rounded-b-[10px] bg-white">
				{options.map((option, i) => {
					if (option.value === "other") {
						return (
							<div
								key={option.value}
								className="h-[104px] border-t border-[#1c6bd0] pl-[22px] pt-[20px]"
							>
								<label className="flex cursor-pointer items-center gap-[27px] max-sm:gap-3">
									{renderCheckbox(option.value)}
									{option.text}
								</label>
								<input
									type="text"
									aria-label={`Other ${label}`}
									// left out of the submission unless "Other" is checked
									name={name && otherChecked ? `_other_${name}` : undefined}
									className="ml-[52px] block w-[243px] max-w-[calc(100%-64px)] max-sm:ml-[37px]"
									value={otherText}
									required={otherChecked}
									onChange={(e) =>
										onChange(
											e.target.value && !otherChecked
												? withValue("other")
												: selected,
											e.target.value,
										)
									}
								/>
							</div>
						);
					}
					return (
						<label
							key={option.value}
							className={`flex cursor-pointer items-center gap-[27px] max-sm:gap-3 ${
								i === 0
									? "pl-[22px] pt-[9px]"
									: "border-x border-t border-[#1c6bd0] pl-[21px]"
							} ${
								// Figma draws the row above "Other" slightly shorter
								i === options.length - 2 ? "h-[74px]" : "h-[79px]"
							}`}
						>
							{renderCheckbox(option.value)}
							{option.text}
						</label>
					);
				})}
				<div className="h-[30px] bg-[#deeaf6]" />
			</div>
		</details>
	);
}

const ihReferences = [
	{ value: "aif", text: "Anteater Involvement Fair (AIF)" },
	{ value: "discord", text: "Discord" },
	{ value: "instagram", text: "Instagram" },
	{ value: "classes", text: "Classes (Ed, Canvas, Announcements, etc.)" },
	{ value: "word_of_mouth", text: "Word of Mouth" },
	{ value: "other", text: "Other:" },
];

export default function ExtraQuestions({ hidden }: { hidden?: boolean }) {
	const draft = useDraftContext();
	const savedDietary = draft?.initialValues.dietary_restrictions;
	const [dietary, setDietary] = useState<string[]>(() =>
		dietary_restrictions
			.map((option) => option.value)
			.filter(
				(value) => Array.isArray(savedDietary) && savedDietary.includes(value),
			),
	);
	const savedOtherDietary = draft?.initialValues._other_dietary_restrictions;
	const [otherDietary, setOtherDietary] = useState(
		typeof savedOtherDietary === "string" ? savedOtherDietary : "",
	);
	const [allergies, setAllergies] = useState(() =>
		parseAllergies(draft?.initialValues.allergies),
	);

	return (
		<section className={`font-nunito ${styles.card} ${hidden ? "hidden" : ""}`}>
			<div
				className={`${styles.figmaInputs} mx-auto flex w-full max-w-[935px] flex-col`}
			>
				<h2 className={styles.sectionBar}>Personal Information Continued</h2>

				<SimpleRadio
					name="t_shirt_size"
					values={sizes}
					title="T-SHIRT SIZE:"
					titleClass="m-0 text-[25px] font-bold leading-[40px] max-sm:text-[19px] max-sm:leading-[30px]"
					subtitle={
						<a
							href="https://drive.google.com/file/d/1Pzz5KYmFGCSGXuVOg2E9znkYVfun0X4w/view?usp=sharing"
							className="text-[20px] font-semibold uppercase text-[#4a6e94] max-sm:text-[16px]"
							target="_blank"
							rel="noopener noreferrer"
						>
							View sizing chart
						</a>
					}
					containerClassTotal="mt-[81px] max-sm:mt-8 flex flex-col gap-3"
					isRequired={true}
					showAsterisk={false}
					labelClass=""
					containerClassInputLabels="flex gap-[5px] items-center"
					containerClassValues="flex flex-wrap gap-[17px]"
				/>

				<div className="mt-7 text-[24px] uppercase leading-[1.8] tracking-[0.02em] max-sm:text-[16px] max-sm:leading-normal">
					<h3 className="m-0 text-[1em] font-bold max-sm:text-[19px]">
						Dietary restrictions:
					</h3>
					<p className="m-0 font-medium">
						Please keep in mind that IrvineHacks takes place February 12–14. If
						you observe any religious or personal dietary practices during this
						weekend (e.g., Lent or Ramadan),{" "}
						<span className="font-semibold">
							please select the options that reflect your dietary needs during
							the event weekend.
						</span>
					</p>
				</div>
				<div className="mt-[25px]">
					<CheckDropdown
						label="Dietary restrictions"
						name="dietary_restrictions"
						options={dietary_restrictions}
						selected={dietary}
						otherText={otherDietary}
						onChange={(next, nextOther) => {
							setDietary(next);
							setOtherDietary(nextOther);
							draft?.setValue("dietary_restrictions", next);
							draft?.setValue("_other_dietary_restrictions", nextOther);
						}}
						required
					/>
				</div>
				<p className="m-0 mt-[20px] text-[20px] font-medium uppercase leading-[1.8] tracking-[0.02em] text-[#315c89] max-sm:text-[15px] max-sm:leading-normal">
					Note: if no dietary restrictions, applicants{" "}
					<strong className="font-extrabold">must</strong> select the first
					option
				</p>

				<h3 className={`mb-[18px] mt-[44px] ${styles.heading}`}>
					Do you have any allergies?
				</h3>
				<CheckDropdown
					label="Allergies"
					options={allergyOptions}
					selected={allergies.selected}
					otherText={allergies.otherText}
					onChange={(selected, otherText) => {
						setAllergies({ selected, otherText });
						draft?.setValue("allergies", formatAllergies(selected, otherText));
					}}
				/>
				{/* sent as one string, the same shape as the old text field */}
				<input
					type="hidden"
					name="allergies"
					value={formatAllergies(allergies.selected, allergies.otherText)}
				/>

				<div
					role="group"
					aria-labelledby="ih_reference_heading"
					className="mt-7"
				>
					<h3
						id="ih_reference_heading"
						className={`mb-[37px] max-sm:mb-5 ${styles.heading}`}
					>
						Where did you hear about IrvineHacks? (Select all that apply)
					</h3>
					<MultipleSelect
						name="ih_reference"
						labelText=""
						containerClass={styles.optionList}
						inputType="checkbox"
						values={ihReferences}
						isRequired={true}
					/>
				</div>
			</div>
		</section>
	);
}
