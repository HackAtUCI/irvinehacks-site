"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import clsx from "clsx";

import dropdownChevron from "@/assets/icons/dropdown-chevron.svg";
import styles from "./inputs.module.scss";

// With `firstIsNone`, picking the first option clears the others, and vice versa
export default function CheckDropdown({
	options,
	selected,
	otherText,
	onChange,
	label,
	name,
	required = false,
	firstIsNone = true,
}: {
	options: { value: string; text: string }[];
	selected: string[];
	otherText: string;
	onChange: (next: string[], otherText: string) => void;
	label: string;
	name?: string;
	required?: boolean;
	firstIsNone?: boolean;
}) {
	const first = options[0].value;
	const none = firstIsNone ? first : undefined;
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

	const detailsRef = useRef<HTMLDetailsElement>(null);

	// Close when the user clicks anywhere else on the page
	useEffect(() => {
		const closeOnOutsideClick = (e: PointerEvent) => {
			const details = detailsRef.current;
			if (details?.open && !details.contains(e.target as Node)) {
				details.open = false;
			}
		};
		document.addEventListener("pointerdown", closeOnOutsideClick);
		return () =>
			document.removeEventListener("pointerdown", closeOnOutsideClick);
	}, []);

	const hasSelection = selected.length > 0;
	const selectedText = options
		.filter((option) => selected.includes(option.value))
		.map((option) =>
			option.value === "other" ? otherText.trim() || "Other" : option.text,
		)
		.join(", ");

	const renderCheckbox = (value: string) => (
		<input
			type="checkbox"
			className={styles.choice}
			name={name}
			value={value}
			checked={selected.includes(value)}
			required={required && value === first && selected.length === 0}
			onChange={() => toggle(value)}
		/>
	);

	return (
		<details
			ref={detailsRef}
			className="group relative w-[360px] max-w-full"
			// open on invalid so the required message is visible
			onInvalidCapture={(e) => (e.currentTarget.open = true)}
			// close when tabbing out of the dropdown
			onBlur={(e) => {
				if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) {
					e.currentTarget.open = false;
				}
			}}
			onKeyDown={(e) => {
				if (e.key === "Escape" && e.currentTarget.open) {
					e.currentTarget.open = false;
					e.currentTarget.querySelector("summary")?.focus();
				}
			}}
		>
			<summary
				aria-label={`${label}: ${selectedText || "select all that apply"}`}
				title={selectedText || undefined}
				className={clsx(
					styles.selectBox,
					"relative flex list-none items-center border border-transparent max-sm:pl-4 group-open:rounded-b-none group-open:border-action-blue [&::-webkit-details-marker]:hidden",
					hasSelection ? "pl-4 pr-14" : "pl-[34px]",
				)}
			>
				{hasSelection ? (
					<>
						<span className="truncate">{selectedText}</span>
						{selected.length > 1 && (
							<span className="ml-2 shrink-0">({selected.length})</span>
						)}
					</>
				) : (
					"Select all that apply"
				)}
				<Image
					src={dropdownChevron}
					alt=""
					loading="eager"
					className={clsx(
						"absolute top-1/2 -translate-y-1/2 group-open:-scale-y-100",
						hasSelection ? "right-4" : "left-[min(274px,calc(100%-38px))]",
					)}
				/>
			</summary>
			<div
				// takes focus when an option's text is clicked, so onBlur doesn't close it
				tabIndex={-1}
				className="absolute left-0 top-full z-20 w-full overflow-hidden rounded-b-[10px] bg-white outline-none"
			>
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