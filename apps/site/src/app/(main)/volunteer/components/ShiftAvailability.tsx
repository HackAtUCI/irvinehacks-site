import ApplicationCard from "@/lib/components/forms/shared/ApplicationCard";
import SectionHeader from "@/lib/components/forms/shared/SectionHeader";

import DayShift from "./DayShift";

export default function ShiftAvailability({ hidden }: { hidden?: boolean }) {
	return (
		<ApplicationCard className="gap-10" hidden={hidden}>
			<SectionHeader>Shift Availability</SectionHeader>
			<div className="w-full flex flex-col items-center gap-10">
				<DayShift
					shiftText="February 27 - Friday Shift"
					shiftLabel="friday_availability"
					startHour={7}
					endHour={24}
				/>
				<DayShift
					shiftText="February 28 - Saturday Shift"
					shiftLabel="saturday_availability"
					startHour={7}
					endHour={24}
				/>
				<DayShift
					shiftText="March 1 - Sunday Shift"
					shiftLabel="sunday_availability"
					startHour={7}
					endHour={19}
				/>
			</div>
		</ApplicationCard>
	);
}
