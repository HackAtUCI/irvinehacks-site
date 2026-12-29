"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import clsx from "clsx";

import dropdownChevron from "@/assets/icons/dropdown-chevron.svg";
import styles from "./inputs.module.scss";

export default function CheckDropdown({
	options,
	selected,
	otherText,
	onChange,
	label,
	name,
	required = false,
	firstIsNone = true,
	scrollable = false,
	className,
}: {
	options: { value: string; text: string }[];
	selected: string[];
	otherText: string;
	onChange: (next: string[], otherText: string) => void;
	label: string;
	name?: string;
	required?: boolean;
	firstIsNone?: boolean;
	scrollable?: boolean;
	className?: string;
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
			className={clsx("group relative w-[360px] max-w-full", className)}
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
					"relative flex list-none items-center border border-transparent pl-[34px] pr-[72px] max-sm:pl-4 max-sm:pr-14 group-open:rounded-b-none group-open:border-action-blue [&::-webkit-details-marker]:hidden",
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
					className="absolute right-[34px] max-sm:right-4 top-1/2 -translate-y-1/2 group-open:-scale-y-100"
				/>
			</summary>
			<div
				// takes focus when an option's text is clicked, so onBlur doesn't close it
				tabIndex={-1}
				className={clsx(
					"absolute left-0 top-full z-20 w-full rounded-b-[10px] bg-white outline-none",
					scrollable
						? "max-h-[386px] overflow-y-auto overscroll-contain"
						: "overflow-hidden",
				)}
			>
				{options.map((option) => {
					if (option.value === "other") {
						return (
							<div
								key={option.value}
								className="h-[104px] border-x border-t border-action-blue pl-[21px] pt-[20px]"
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
							className={`flex cursor-pointer items-center gap-[27px] max-sm:gap-3 ${styles.choiceText} h-[79px] border-x border-t border-action-blue pl-[21px]`}
						>
							{renderCheckbox(option.value)}
							{option.text}
						</label>
					);
				})}
				<div className="sticky bottom-0 h-[30px] bg-form-fill" />
			</div>
		</details>
	);
}
