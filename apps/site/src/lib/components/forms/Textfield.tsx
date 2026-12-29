"use client";

import { ReactNode, useState } from "react";
import clsx from "clsx";

import RequiredAsterisk from "./RequiredAsterisk";
import styles from "./inputs.module.scss";
import normalizeWhitespace from "@/lib/utils/normalizeWhitespace";
import getWordCount from "@/lib/utils/getWordCount";
import { useDraftContext } from "./shared/DraftContext";

interface TextfieldProps {
	name: string;
	labelText: ReactNode;
	labelClass?: string;
	note?: ReactNode;
	containerClass: string;
	isRequired: boolean;
	maxWordCount?: number;
	maxCharCount?: number;
	textAreaClass?: string;
}

function truncateToWordCount(str: string, maxWords: number) {
	const normalized = normalizeWhitespace(str);
	const words = normalized.split(" ");
	return words.slice(0, maxWords).join(" ");
}

export default function Textfield({
	name,
	labelText,
	labelClass = "mb-[18px]",
	note,
	containerClass,
	isRequired,
	maxWordCount,
	maxCharCount = 1500,
	textAreaClass = "h-[366px] max-sm:h-[240px]",
}: TextfieldProps) {
	const draftContext = useDraftContext();
	const [value, setValue] = useState(() => {
		const initial = draftContext?.initialValues[name];
		return typeof initial === "string" ? initial : "";
	});

	const wordCount = getWordCount(value);

	const commitValue = (nextValue: string) => {
		setValue(nextValue);
		draftContext?.setValue(name, nextValue);
	};

	const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
		let nextValue = e.target.value;

		// Enforce max characters
		if (maxCharCount !== undefined && nextValue.length > maxCharCount) {
			nextValue = nextValue.slice(0, maxCharCount);
		}

		// Allow deletion
		if (nextValue.length < value.length) {
			commitValue(nextValue);
			return;
		}

		// Enforce max words
		if (maxWordCount !== undefined) {
			const nextWordCount = getWordCount(nextValue);

			if (nextWordCount > maxWordCount) {
				const truncated = truncateToWordCount(nextValue, maxWordCount);
				commitValue(truncated);
				return;
			}
		}

		commitValue(nextValue);
	};

	return (
		<div className={containerClass}>
			<div className="flex flex-col w-full">
				<label className={clsx(styles.label, labelClass)} htmlFor={name}>
					{labelText} {isRequired && <RequiredAsterisk />}
				</label>
				{note && <div id={`${name}-note`}>{note}</div>}

				<textarea
					id={name}
					name={name}
					aria-describedby={note ? `${name}-note` : undefined}
					className={clsx("font-nunito", styles.textArea, textAreaClass)}
					required={isRequired}
					maxLength={maxCharCount}
					value={value}
					onChange={handleChange}
				/>

				<div className="mt-2 text-[16px] text-form-ink">
					{maxWordCount && (
						<span>
							{wordCount}/{maxWordCount} words
						</span>
					)}
				</div>
			</div>
		</div>
	);
}
