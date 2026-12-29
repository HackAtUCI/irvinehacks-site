"use client";

import Image from "next/image";

import dropdownChevron from "@/assets/icons/dropdown-chevron.svg";
import styles from "./inputs.module.scss";

// Picking the "none" option (always first) clears the others, and vice versa
export default function CheckDropdown({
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
			className={styles.choice}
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
				className={`${styles.selectBox} relative flex list-none items-center border border-transparent pl-[34px] max-sm:pl-4 group-open:rounded-b-none group-open:border-action-blue [&::-webkit-details-marker]:hidden`}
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
								className="h-[104px] border-t border-action-blue pl-[22px] pt-[20px]"
							>
								<label
									className={`flex cursor-pointer items-center gap-[27px] max-sm:gap-3 ${styles.choiceText}`}
								>
									{renderCheckbox(option.value)}
									{option.text}
								</label>
								<input
									type="text"
									aria-label={`Other ${label}`}
									// left out of the submission unless "Other" is checked
									name={name && otherChecked ? `_other_${name}` : undefined}
									className={`font-nunito ml-[52px] block h-[34px] w-[243px] max-w-[calc(100%-64px)] text-[20px] max-sm:ml-[37px] ${styles.textLine}`}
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
								styles.choiceText
							} ${
								i === 0
									? "pl-[22px] pt-[9px]"
									: "border-x border-t border-action-blue pl-[21px]"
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
				<div className="h-[30px] bg-form-fill" />
			</div>
		</details>
	);
}
