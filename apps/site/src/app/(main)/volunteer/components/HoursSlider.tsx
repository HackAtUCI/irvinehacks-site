"use client";

import { CSSProperties, useEffect, useRef, useState } from "react";

import { useDraftContext } from "@/lib/components/forms/shared/DraftContext";

import { MAX_HOURS, MIN_HOURS } from "../options";
import styles from "./HoursSlider.module.scss";

export default function HoursSlider({
	labelledBy,
	availableHours,
}: {
	labelledBy: string;
	availableHours: number;
}) {
	const draft = useDraftContext();
	const [hours, setHours] = useState(
		() => Number(draft?.initialValues.volunteer_hours) || MIN_HOURS,
	);
	const inputRef = useRef<HTMLInputElement>(null);

	useEffect(() => {
		inputRef.current?.setCustomValidity(
			hours > availableHours
				? `You selected ${availableHours} available hours. Choose ${availableHours} or fewer, or add more availability.`
				: "",
		);
	}, [hours, availableHours]);

	const fill = ((hours - MIN_HOURS) / (MAX_HOURS - MIN_HOURS)) * 100;

	return (
		<div className="flex max-w-[824px] items-start gap-x-[34px] gap-y-3 rounded-[10px] border border-action-blue py-[11px] pl-[17px] pr-4 text-[16px] leading-[24px] text-ink max-md:flex-col max-md:pl-4">
			<div className="w-[402px] max-w-full pt-[20px] max-md:w-full max-md:pt-0">
				<input
					ref={inputRef}
					type="range"
					name="volunteer_hours"
					aria-labelledby={labelledBy}
					aria-valuetext={`${hours} hours`}
					min={MIN_HOURS}
					max={MAX_HOURS}
					value={hours}
					onChange={(e) => {
						setHours(Number(e.target.value));
						draft?.setValue("volunteer_hours", e.target.value);
					}}
					className={styles.slider}
					style={{ "--fill": `${fill}%` } as CSSProperties}
				/>
				<div className="flex justify-between font-semibold">
					<span>{MIN_HOURS} hours</span>
					<span>{MAX_HOURS} hours</span>
				</div>
			</div>
			<div className="flex flex-col gap-[14px]">
				<div className="flex items-center gap-3 text-[20px]">
					<output className="flex h-[50px] w-[76px] items-center justify-center rounded-[6px] border border-form-page bg-form-fill text-[28px] font-bold">
						{hours}
					</output>
					Hours Total
				</div>
				<span className="text-muted-ink">
					Minimum commitment: {MIN_HOURS} hours.
				</span>
			</div>
		</div>
	);
}
