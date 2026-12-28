"use client";

import { ReactNode, useState, useEffect, useId, useRef } from "react";
import clsx from "clsx";

import RequiredAsterisk from "./RequiredAsterisk";
import RequiredBlocker from "./RequiredBlocker";
import styles from "./inputs.module.scss";
import { useMultipleSelectSet } from "./MultipleSelectSet/MultipleSelectSetContext";
import { useDraftContext, DraftFieldValue } from "./shared/DraftContext";

interface SelectOption {
	value: string;
	text: string;
	/** Horizontal lists only: which row the option is on */
	row?: number;
	className?: string;
}

interface MultipleSelectProps {
	name: string;
	/** Leave empty when the caller renders its own heading */
	labelText: ReactNode;
	labelClass?: string;
	/** Puts the label at the start of the first row of a horizontal list */
	inlineLabel?: boolean;
	values: SelectOption[];
	containerClass?: string;
	inputType: "radio" | "checkbox";
	/** Draws checkboxes as circles */
	round?: boolean;
	horizontal?: boolean;
	/** Vertical lists only: more space, with the "Other" line underneath */
	spaced?: boolean;
	/** Size and spacing of the "Other" line in a horizontal list */
	otherClass?: string;
	isRequired?: boolean;
	showAsterisk?: boolean;
	hidden?: boolean;
}

function initialCheckedValues(
	inputType: "radio" | "checkbox",
	initial: DraftFieldValue | undefined,
): string[] {
	if (inputType === "radio") {
		return typeof initial === "string" && initial ? [initial] : [];
	}
	return Array.isArray(initial)
		? initial.filter((value): value is string => typeof value === "string")
		: [];
}

function groupByRow(values: SelectOption[]) {
	const rows: SelectOption[][] = [];
	for (const option of values) (rows[option.row ?? 0] ??= []).push(option);
	return rows.filter(Boolean);
}

export default function MultipleSelect({
	name,
	labelText,
	labelClass = styles.label,
	inlineLabel,
	inputType,
	round,
	values,
	containerClass,
	horizontal,
	spaced,
	otherClass = "ml-[5px] w-[96px] sm:-translate-y-1",
	isRequired,
	showAsterisk = true,
	hidden,
}: MultipleSelectProps) {
	const draftContext = useDraftContext();
	const otherFieldName = `_other_${name}`;
	const initialOther = draftContext?.initialValues[otherFieldName];

	const [checkedValues, setCheckedValues] = useState(() =>
		initialCheckedValues(inputType, draftContext?.initialValues[name]),
	);
	const otherRef = useRef<HTMLInputElement>(null);
	const id = useId();
	const isOtherChecked = checkedValues.includes("other");
	const anyChecked = checkedValues.length > 0;

	const setContext = useMultipleSelectSet();

	useEffect(() => {
		setContext?.reportChecked(id, anyChecked);
	}, [anyChecked, id, setContext]);

	const handleCheckChange = (value: string, checked: boolean) => {
		const others =
			inputType === "radio"
				? []
				: checkedValues.filter((item) => item !== value);
		const next = checked ? [...others, value] : others;
		setCheckedValues(next);
		draftContext?.setValue(name, inputType === "radio" ? value : next);
	};

	const renderOption = (item: SelectOption) => {
		const inputId = `${name}-${values.indexOf(item)}`;
		const isOther = item.value === "other";
		return (
			<div
				key={item.value}
				className={clsx(
					"flex items-center gap-[5px]",
					isOther && spaced && "sm:flex-wrap",
					item.className,
				)}
			>
				<input
					id={inputId}
					type={inputType}
					className={clsx(styles.choice, round && styles.round)}
					name={name}
					value={item.value}
					checked={checkedValues.includes(item.value)}
					required={isRequired && inputType === "radio"}
					onChange={(e) => {
						handleCheckChange(item.value, e.target.checked);
						if (isOther && e.target.checked) otherRef.current?.focus();
					}}
				/>
				<label
					className={clsx("cursor-pointer", styles.choiceText)}
					htmlFor={inputId}
				>
					{item.text}
				</label>
				{isOther && (
					<input
						ref={otherRef}
						type="text"
						// an unselected "Other" line is left out of the submission
						name={isOtherChecked ? otherFieldName : undefined}
						aria-label={`Other ${name.replace(/_/g, " ")}`}
						className={clsx(
							"font-nunito",
							styles.textLine,
							horizontal
								? ["h-[25px] text-[18px] max-sm:h-[34px]", otherClass]
								: "ml-1 h-[26px] w-[146px] self-start text-[20px] max-sm:max-w-[220px] max-sm:flex-1",
							spaced &&
								"sm:-ml-[11px] sm:-mt-[3px] sm:mr-[calc(100%-146px)] sm:basis-[146px]",
						)}
						required={isOtherChecked}
						defaultValue={typeof initialOther === "string" ? initialOther : ""}
						onChange={(e) => {
							draftContext?.setValue(otherFieldName, e.target.value);
							if (e.target.value && !isOtherChecked) {
								handleCheckChange("other", true);
							}
						}}
					/>
				)}
			</div>
		);
	};

	const label = labelText && (
		<p
			id={`${id}-label`}
			className={clsx(
				"m-0",
				inlineLabel ? "-mr-[5px] max-sm:w-full" : "mb-[18px]",
				labelClass,
			)}
		>
			{labelText} {isRequired && showAsterisk && <RequiredAsterisk />}
		</p>
	);

	return (
		<div
			className={clsx("relative", hidden && "hidden", containerClass)}
			role={labelText ? "group" : undefined}
			aria-labelledby={labelText ? `${id}-label` : undefined}
		>
			{!inlineLabel && label}
			{isRequired && inputType === "checkbox" && !anyChecked && (
				<RequiredBlocker />
			)}
			{horizontal ? (
				<div className="flex flex-col gap-[18px] max-sm:gap-3">
					{groupByRow(values).map((row, i) => (
						<div
							key={row[0].value}
							className="flex flex-wrap items-center gap-x-[17px] gap-y-[18px] max-sm:gap-y-3"
						>
							{i === 0 && inlineLabel && label}
							{row.map(renderOption)}
						</div>
					))}
				</div>
			) : (
				<div
					className={clsx(
						"flex flex-col pl-[11px] max-sm:pl-0",
						spaced ? "gap-5 max-sm:gap-[14px]" : "gap-[10px]",
					)}
				>
					{values.map(renderOption)}
				</div>
			)}
		</div>
	);
}
