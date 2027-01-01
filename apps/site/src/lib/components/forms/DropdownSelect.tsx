"use client";

import { useState } from "react";
import Image from "next/image";
import clsx from "clsx";

import dropdownChevron from "@/assets/icons/dropdown-chevron.svg";
import RequiredAsterisk from "./RequiredAsterisk";
import styles from "./inputs.module.scss";
import { useDraftContext } from "./shared/DraftContext";

interface SelectProps {
	name: string;
	labelText: string;
	values: Array<{ value: string; text: string }>;
	containerClass?: string;
}

export default function DropdownSelect({
	name,
	labelText,
	values,
	containerClass,
}: SelectProps) {
	const draftContext = useDraftContext();
	const initial = draftContext?.initialValues[name];
	const [value, setValue] = useState(
		typeof initial === "string" ? initial : "",
	);

	const otherFieldName = `_other_${name}`;
	const initialOther = draftContext?.initialValues[otherFieldName];

	return (
		<div className={clsx("flex min-w-0 flex-col gap-[18px]", containerClass)}>
			<label className={styles.label} htmlFor={name}>
				{labelText} <RequiredAsterisk />
			</label>
			<div className="relative max-w-[360px]">
				<select
					className={clsx(
						"font-nunito w-full appearance-none border-0 pr-12",
						styles.selectBox,
						value ? "pl-4" : "pl-[60px] max-[1383px]:pl-4",
					)}
					name={name}
					id={name}
					value={value}
					onChange={(e) => {
						setValue(e.target.value);
						draftContext?.setValue(name, e.target.value);
					}}
					required
				>
					<option value="" disabled>
						Select an option
					</option>
					{values.map((item) => (
						<option key={item.value} value={item.value}>
							{item.text}
						</option>
					))}
				</select>
				<Image
					src={dropdownChevron}
					alt=""
					loading="eager"
					className={clsx(
						"pointer-events-none absolute top-1/2 -translate-y-1/2",
						value ? "right-4" : "right-[59px] max-[1383px]:right-4",
					)}
				/>
			</div>
			{value === "other" && (
				<input
					type="text"
					name={otherFieldName}
					id={`${name}-other-input`}
					aria-label={`Other ${name.replace(/_/g, " ")}`}
					placeholder={`Enter your ${name.replace(/_/g, " ")}`}
					className={clsx(
						"font-nunito h-[25px] w-full text-[18px] placeholder:text-gray-500 max-sm:h-[34px]",
						styles.textLine,
					)}
					required
					defaultValue={typeof initialOther === "string" ? initialOther : ""}
					onChange={(e) =>
						draftContext?.setValue(otherFieldName, e.target.value)
					}
				/>
			)}
		</div>
	);
}
