"use client";

import { useState } from "react";

import CheckDropdown from "@/lib/components/forms/CheckDropdown";
import RequiredAsterisk from "@/lib/components/forms/RequiredAsterisk";
import styles from "@/lib/components/forms/inputs.module.scss";
import ApplicationCard from "@/lib/components/forms/shared/ApplicationCard";
import ContinueButton from "@/lib/components/forms/shared/ContinueButton";
import { useDraftContext } from "@/lib/components/forms/shared/DraftContext";
import SectionHeader from "@/lib/components/forms/shared/SectionHeader";

import { MAX_HOURS, MIN_HOURS, shiftDays, volunteerTasks } from "../options";
import AvailabilityPicker, {
	countHours,
	restoreAvailability,
} from "./AvailabilityPicker";
import HoursSlider from "./HoursSlider";

const headingClass = `m-0 ${styles.label}`;
const noteClass = "m-0 text-[20px] max-sm:text-[16px]";

export default function ShiftSchedule() {
	const draft = useDraftContext();
	const [availability, setAvailability] = useState(() =>
		restoreAvailability(draft?.initialValues),
	);
	const [hours, setHours] = useState(
		() => Number(draft?.initialValues.volunteer_hours) || MIN_HOURS,
	);
	const availableHours = countHours(availability);
	const hoursError =
		availableHours >= MIN_HOURS && hours > availableHours
			? `You selected ${availableHours} hours of availability. Edit your availability to add at least ${
					hours - availableHours
			  } more, or choose fewer hours.`
			: "";
	const savedTasks = draft?.initialValues.volunteer_tasks;
	const [tasks, setTasks] = useState<string[]>(
		Array.isArray(savedTasks) ? savedTasks : [],
	);

	return (
		<ApplicationCard fullHeight>
			<SectionHeader>Shift Schedule</SectionHeader>

			<div className="mt-[67px] flex flex-col gap-[22px] max-sm:mt-8 lg:pl-[22px]">
				<div>
					<h3 className={headingClass}>Available times to volunteer:</h3>
					<p className={noteClass}>Subject To Change</p>
				</div>
				<div
					className={`flex min-h-[174px] w-[490px] max-w-full flex-col justify-center rounded-[10px] border border-action-blue px-[13px] max-sm:min-h-0 max-sm:py-4 ${styles.choiceText}`}
				>
					{shiftDays.map(({ name, summary }) => (
						<span key={name}>{summary}</span>
					))}
				</div>
				<div>
					<h3 className={headingClass}>
						Minimum commitment: {MIN_HOURS} hours across 3 days.
					</h3>
					<p className={`m-0 ${styles.choiceText}`}>
						Given the times above, please indicate when you are available to
						volunteer. You will be shifted around the availability you provide
						us. Please ensure you have confirmed transit and housing in advance
						of IrvineHacks – IrvineHacks is not an overnight event for any
						participant and lodging is not provided.
					</p>
				</div>

				<div className="flex flex-col gap-[21px]">
					<h3 className={headingClass}>
						Please indicate your availability: <RequiredAsterisk />
					</h3>
					<AvailabilityPicker
						confirmed={availability}
						onConfirm={setAvailability}
						requestedHours={hours}
					/>
					<p className={noteClass}>
						Please confirm transportation and housing in advance. Lodging is not
						provided.
					</p>
				</div>

				<div className="flex flex-col gap-[12px]">
					<h3 id="volunteer_hours_heading" className={headingClass}>
						How many hours would you like to be shifted across the event’s 3
						days?{" "}
						<span className="font-normal normal-case">
							(Number scale: {MIN_HOURS}-{MAX_HOURS})
						</span>{" "}
						<RequiredAsterisk />
					</h3>
					<HoursSlider
						labelledBy="volunteer_hours_heading"
						hours={hours}
						onChange={setHours}
						error={hoursError}
					/>
					<p
						role="status"
						className="m-0 text-[18px] font-semibold text-form-error empty:hidden"
					>
						{hoursError}
					</p>
				</div>

				<div>
					<h3 className={headingClass}>
						What tasks are you interested in? <RequiredAsterisk />
					</h3>
					<p className={`max-w-[529px] ${noteClass}`}>
						Note: What you will be assigned to do may differ from your response
						to this question and the choices below.
					</p>
					<div className="mt-[31px] max-sm:mt-5">
						<CheckDropdown
							label="Volunteer tasks"
							name="volunteer_tasks"
							options={volunteerTasks}
							selected={tasks}
							otherText=""
							onChange={(next) => {
								setTasks(next);
								draft?.setValue("volunteer_tasks", next);
							}}
							firstIsNone={false}
							required
							scrollable
							className="sm:open:w-[417px] sm:[&[open]>summary]:w-full"
						/>
					</div>
				</div>
			</div>

			<ContinueButton
				text="Continue to Free Response ➔"
				className="mt-[53px] max-sm:mt-8"
			/>
		</ApplicationCard>
	);
}
