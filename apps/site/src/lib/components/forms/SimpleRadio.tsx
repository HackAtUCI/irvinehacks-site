"use client";

import { ReactNode } from "react";
import clsx from "clsx";

import RequiredAsterisk from "./RequiredAsterisk";
import { useDraftContext } from "./shared/DraftContext";
import styles from "./inputs.module.scss";

interface SimpleRadioProps {
	name: string;
	values: Array<{
		labelText: string;
		inputValue: string;
	}>;
	title: string;
	titleClass: string;
	subtitle?: ReactNode;
	containerClassTotal: string;
	containerClassInputLabels: string;
	containerClassValues: string;
	labelClass?: string;
	isRequired: boolean;
	showAsterisk?: boolean;
}

export default function SimpleRadio({
	name,
	values,
	title,
	titleClass,
	subtitle,
	containerClassTotal,
	containerClassInputLabels,
	containerClassValues,
	labelClass,
	isRequired,
	showAsterisk = true,
}: SimpleRadioProps) {
	const draftContext = useDraftContext();
	const initial = draftContext?.initialValues[name];
	const initialValue = typeof initial === "string" ? initial : "";

	return (
		<div className={containerClassTotal}>
			<div className={titleClass}>
				{`${title} `}
				{isRequired && showAsterisk && <RequiredAsterisk />}
				{subtitle && (
					<>
						<br />
						{subtitle}
					</>
				)}
			</div>
			<div className={containerClassValues}>
				{values.map((value, i) => {
					return (
						<div key={`${name}-${i}`} className={containerClassInputLabels}>
							<input
								type="radio"
								className={styles.choice}
								id={`option_${name}_${value.inputValue}`}
								name={name}
								value={value.inputValue}
								required={isRequired}
								defaultChecked={initialValue === value.inputValue}
								onChange={(e) => {
									if (e.target.checked) {
										draftContext?.setValue(name, value.inputValue);
									}
								}}
								onKeyDown={(e) => {
									if (e.key === "Enter") {
										e.preventDefault();
										e.currentTarget.checked = true;
										draftContext?.setValue(name, value.inputValue);
										return;
									}
									if (
										e.key === "ArrowDown" ||
										e.key === "ArrowRight" ||
										e.key === "ArrowUp" ||
										e.key === "ArrowLeft"
									) {
										e.preventDefault();
										const step =
											e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1;
										const nextIndex =
											(i + step + values.length) % values.length;
										const nextValue = values[nextIndex].inputValue;
										document
											.getElementById(`option_${name}_${nextValue}`)
											?.focus();
									}
								}}
							/>
							<label
								htmlFor={`option_${name}_${value.inputValue}`}
								className={clsx(
									"cursor-pointer",
									styles.choiceText,
									labelClass,
								)}
							>
								{value.labelText}
							</label>
						</div>
					);
				})}
			</div>
		</div>
	);
}
