"use client";

import clsx from "clsx";

import RequiredAsterisk from "./RequiredAsterisk";
import styles from "./inputs.module.scss";
import { useDraftContext } from "./shared/DraftContext";

interface TextProps {
	name: string;
	labelText: string;
	containerClass: string;
	type: string;
	placeholder: string;
	isRequired: boolean;
	showAsterisk?: boolean;
	labelClass?: string;
	/** Size and spacing of the line */
	inputClass?: string;
}

export default function TextInput({
	name,
	labelText,
	containerClass,
	placeholder,
	type,
	isRequired,
	showAsterisk = true,
	labelClass = styles.label,
	inputClass = "mt-2 h-[34px] w-full text-[20px]",
}: TextProps) {
	const draftContext = useDraftContext();
	const initial = draftContext?.initialValues[name];
	const defaultValue = typeof initial === "string" ? initial : "";

	return (
		<div className={containerClass}>
			<label className={labelClass} htmlFor={name}>
				{labelText} {isRequired && showAsterisk && <RequiredAsterisk />}
			</label>
			<input
				className={clsx("font-nunito", styles.textLine, inputClass)}
				type={type}
				name={name}
				id={name}
				required={isRequired}
				placeholder={placeholder}
				defaultValue={defaultValue}
				onChange={(e) => draftContext?.setValue(name, e.target.value)}
			/>
		</div>
	);
}
