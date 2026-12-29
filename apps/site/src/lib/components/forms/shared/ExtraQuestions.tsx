"use client";

import SimpleRadio from "@/lib/components/forms/SimpleRadio";
import MultipleSelect from "@/lib/components/forms/MultipleSelect";
import CheckDropdown from "@/lib/components/forms/CheckDropdown";
import inputStyles from "@/lib/components/forms/inputs.module.scss";
import { useState } from "react";
import ApplicationCard from "./ApplicationCard";
import { useDraftContext } from "./DraftContext";
import SectionHeader from "./SectionHeader";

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
		<ApplicationCard fullHeight hidden={hidden}>
			<SectionHeader>Personal Information Continued</SectionHeader>

			<SimpleRadio
				name="t_shirt_size"
				values={sizes}
				title="T-SHIRT SIZE:"
				titleClass="m-0 text-[25px] font-bold leading-[40px] max-sm:text-[19px] max-sm:leading-[30px]"
				subtitle={
					<a
						href="https://drive.google.com/file/d/1Pzz5KYmFGCSGXuVOg2E9znkYVfun0X4w/view?usp=sharing"
						className="text-[20px] font-semibold uppercase text-form-link max-sm:text-[16px]"
						target="_blank"
						rel="noopener noreferrer"
					>
						View sizing chart
					</a>
				}
				containerClassTotal="mt-[81px] max-sm:mt-8 flex flex-col gap-3"
				isRequired={true}
				showAsterisk={false}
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
						please select the options that reflect your dietary needs during the
						event weekend.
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
					scrollable
				/>
			</div>
			<p className="m-0 mt-[20px] text-[20px] font-medium uppercase leading-[1.8] tracking-[0.02em] text-form-note max-sm:text-[15px] max-sm:leading-normal">
				Note: if no dietary restrictions, applicants{" "}
				<strong className="font-extrabold">must</strong> select the first option
			</p>

			<h3 className={`mb-[18px] mt-[44px] ${inputStyles.label}`}>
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
				scrollable
			/>
			{/* sent as one string, the same shape as the old text field */}
			<input
				type="hidden"
				name="allergies"
				value={formatAllergies(allergies.selected, allergies.otherText)}
			/>

			<div role="group" aria-labelledby="ih_reference_heading" className="mt-7">
				<h3
					id="ih_reference_heading"
					className={`mb-[37px] max-sm:mb-5 ${inputStyles.label}`}
				>
					Where did you hear about IrvineHacks? (Select all that apply)
				</h3>
				<MultipleSelect
					name="ih_reference"
					labelText=""
					inputType="checkbox"
					values={ihReferences}
					isRequired={true}
				/>
			</div>
		</ApplicationCard>
	);
}
