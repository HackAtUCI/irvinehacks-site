"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import clsx from "clsx";

import submittedIcon from "@/assets/icons/availability-submitted.svg";
import calendarIcon from "@/assets/icons/calendar-month.svg";
import Modal from "@/lib/components/Modal/Modal";
import RequiredBlocker from "@/lib/components/forms/RequiredBlocker";
import styles from "@/lib/components/forms/inputs.module.scss";
import {
	DraftFieldValue,
	useDraftContext,
} from "@/lib/components/forms/shared/DraftContext";

import { FIRST_HOUR, LAST_HOUR, MIN_HOURS, shiftDays } from "../options";

export type Availability = Record<string, number[]>;

const hours = Array.from(
	{ length: LAST_HOUR - FIRST_HOUR + 1 },
	(_, i) => FIRST_HOUR + i,
);

const swatchClass = "h-[18px] w-[18px] rounded-[4px]";

function formatHour(hour: number) {
	return `${hour % 12 || 12} ${hour >= 12 ? "PM" : "AM"}`;
}

export function restoreAvailability(
	saved: Record<string, DraftFieldValue> | undefined,
): Availability {
	return Object.fromEntries(
		shiftDays.map(({ name, startHour, endHour }) => {
			const values = saved?.[name];
			const selected = Array.isArray(values) ? values.map(Number) : [];
			return [
				name,
				selected.filter((hour) => hour >= startHour && hour < endHour),
			];
		}),
	);
}

export function countHours(availability: Availability) {
	return Object.values(availability).reduce((sum, day) => sum + day.length, 0);
}

export default function AvailabilityPicker({
	confirmed,
	onConfirm,
	requestedHours,
}: {
	confirmed: Availability;
	onConfirm: (availability: Availability) => void;
	requestedHours: number;
}) {
	const draft = useDraftContext();
	const [selected, setSelected] = useState(confirmed);
	const [isOpen, setIsOpen] = useState(false);
	const drag = useRef<{
		day: string;
		hour: number;
		isAdding: boolean;
	} | null>(null);

	const confirmedHours = countHours(confirmed);
	const selectedHours = countHours(selected);
	const isConfirmed = confirmedHours >= MIN_HOURS;

	const open = () => {
		setSelected(confirmed);
		setIsOpen(true);
	};

	const setHours = (day: string, from: number, to: number, isAdding: boolean) =>
		setSelected((prev) => {
			const isInRange = (hour: number) =>
				hour >= Math.min(from, to) && hour <= Math.max(from, to);
			return {
				...prev,
				[day]: hours.filter((hour) =>
					isInRange(hour) ? isAdding : prev[day].includes(hour),
				),
			};
		});

	const startDrag = (day: string, hour: number, isAdding: boolean) => {
		drag.current = { day, hour, isAdding };
		setHours(day, hour, hour, isAdding);
	};

	const continueDrag = (day: string, hour: number) => {
		if (!drag.current) return;
		const { day: lastDay, hour: lastHour, isAdding } = drag.current;
		setHours(day, day === lastDay ? lastHour : hour, hour, isAdding);
		drag.current = { day, hour, isAdding };
	};

	const confirm = () => {
		onConfirm(selected);
		for (const [day, dayHours] of Object.entries(selected)) {
			draft?.setValue(day, dayHours.map(String));
		}
		setIsOpen(false);
	};

	return (
		<div className="relative">
			{isConfirmed ? (
				<div className="flex min-h-[56px] items-center gap-3 rounded-[2px] bg-form-fill px-4 text-[20px] text-ink max-sm:text-[17px]">
					<Image src={submittedIcon} alt="" />
					<span className="flex-1">
						Availability submitted · {confirmedHours} hours
					</span>
					<button
						type="button"
						aria-label="Edit availability"
						onClick={open}
						className="h-[44px] min-w-[44px] text-right underline"
					>
						Edit
					</button>
				</div>
			) : (
				<>
					<RequiredBlocker />
					<button
						type="button"
						onClick={open}
						className={clsx(
							"font-nunito flex items-center justify-center gap-[11px] border-0",
							styles.selectBox,
						)}
					>
						<Image src={calendarIcon} alt="" />
						Select availability
					</button>
				</>
			)}
			{shiftDays.flatMap(({ name }) =>
				confirmed[name].map((hour) => (
					<input
						key={`${name}-${hour}`}
						type="hidden"
						name={name}
						value={hour}
					/>
				)),
			)}

			<Modal
				title="Select Volunteer Availability"
				isOpen={isOpen}
				onClose={() => setIsOpen(false)}
				large
			>
				<div className="flex flex-col gap-4 text-[16px] leading-[24px] text-ink">
					<p className="m-0 text-[20px] leading-[30px] max-sm:text-[17px]">
						Select all the times you are available to volunteer.
					</p>

					<div
						onMouseMove={(e) => {
							if (e.buttons !== 1) drag.current = null;
						}}
						className="grid select-none grid-cols-[96px_repeat(3,minmax(0,1fr))] gap-x-2 gap-y-[9px] max-sm:grid-cols-[52px_repeat(3,minmax(0,1fr))] max-sm:text-[14px]"
					>
						<span className="flex h-[38px] items-center font-semibold text-muted-ink">
							Time
						</span>
						{shiftDays.map(({ name, heading }) => (
							<span
								key={name}
								className="flex h-[38px] items-center justify-center rounded-[5px] bg-form-fill font-semibold"
							>
								{heading}
							</span>
						))}
						{hours.map((hour) => [
							<span key={hour} className="flex h-[28px] items-center">
								{formatHour(hour)}
							</span>,
							...shiftDays.map(({ name, heading, startHour, endHour }) => {
								if (hour < startHour || hour >= endHour) {
									return (
										<span
											key={`${name}-${hour}`}
											className="flex h-[28px] items-center justify-center rounded-[5px] border border-form-slot-off-line bg-paper"
										>
											<span className="h-[1.5px] w-[10px] rounded-[0.75px] bg-muted-ink" />
										</span>
									);
								}
								const isSelected = selected[name].includes(hour);
								return (
									<button
										key={`${name}-${hour}`}
										type="button"
										aria-pressed={isSelected}
										aria-label={`${heading}, ${formatHour(hour)}`}
										onMouseDown={(e) => {
											if (e.button === 0) startDrag(name, hour, !isSelected);
										}}
										onMouseEnter={(e) => {
											if (e.buttons === 1) continueDrag(name, hour);
											else drag.current = null;
										}}
										onClick={(e) => {
											const isKeyboard = e.detail === 0;
											if (isKeyboard) setHours(name, hour, hour, !isSelected);
										}}
										className={clsx(
											"h-[28px] rounded-[5px] border outline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-form-ink",
											isSelected
												? "border-action-blue bg-action-blue"
												: "border-form-slot-line bg-form-slot",
										)}
									/>
								);
							}),
						])}
					</div>

					<div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-muted-ink">
						<span className="flex items-center gap-2">
							<span
								className={`${swatchClass} border border-form-slot-line bg-form-slot`}
							/>
							Available
						</span>
						<span className="flex items-center gap-2">
							<span className={`${swatchClass} bg-action-blue`} />
							Selected
						</span>
						<span className="flex items-center gap-2">
							<span
								className={`${swatchClass} flex items-center justify-center bg-paper`}
							>
								<span className="h-[1.5px] w-[8px] rounded-[0.75px] bg-muted-ink" />
							</span>
							Unavailable
						</span>
					</div>

					<div className="flex flex-col gap-3 border-t border-form-field pt-3">
						<div className="flex flex-wrap justify-between gap-x-4">
							<span role="status" className="font-semibold">
								{selectedHours} {selectedHours === 1 ? "hour" : "hours"}{" "}
								selected
							</span>
							<span className="text-muted-ink">
								{requestedHours} hours minimum across 3 days
							</span>
						</div>
						<button
							type="button"
							disabled={selectedHours < requestedHours}
							onClick={confirm}
							className="h-[52px] w-full rounded-[10px] bg-action-blue text-[20px] font-bold text-white disabled:cursor-not-allowed disabled:bg-form-fill disabled:text-ih-blue"
						>
							Confirm availability
						</button>
					</div>
				</div>
			</Modal>
		</div>
	);
}
