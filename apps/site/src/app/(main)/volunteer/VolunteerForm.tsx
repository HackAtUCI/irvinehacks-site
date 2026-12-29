import { Fragment } from "react";

import MultipleSelect from "@/lib/components/forms/MultipleSelect";
import ApplicationScreens from "@/lib/components/forms/shared/ApplicationScreens";
import BaseForm from "@/lib/components/forms/shared/BaseForm";
import ExtraQuestions from "@/lib/components/forms/shared/ExtraQuestions";
import SlurpeeScreen from "@/lib/components/forms/shared/SlurpeeBuilder/SlurpeeScreen";

import ShiftSchedule from "./components/ShiftSchedule";
import VolunteerBasicInformation from "./components/VolunteerBasicInformation";
import VolunteerFRQ from "./components/VolunteerFRQ";
import VolunteerSubmitted from "./components/VolunteerSubmitted";
import { hackEvents } from "./options";

const hackEventReference = {
	value: "hack_uci_event",
	text: "Hack @ UCI Event",
	details: (
		<MultipleSelect
			name="hack_uci_events"
			labelText=""
			values={hackEvents}
			inputType="checkbox"
			horizontal
			containerClass="sm:[&>div]:gap-[45px]"
		/>
	),
};

export default function VolunteerForm({
	previewOnly = false,
}: {
	previewOnly?: boolean;
}) {
	return (
		<BaseForm
			applicationType="Volunteer"
			applyPath="/api/user/volunteer"
			previewOnly={previewOnly}
			submittedContent={<VolunteerSubmitted />}
		>
			<ApplicationScreens
				screens={[
					<Fragment key="information">
						<VolunteerBasicInformation />
						<ExtraQuestions extraReferences={[hackEventReference]} />
						<ShiftSchedule />
					</Fragment>,
					<VolunteerFRQ key="free-response" />,
					<SlurpeeScreen
						key="slurpee"
						title="Volunteer Application"
						variant="volunteer"
					/>,
				]}
			/>
		</BaseForm>
	);
}
