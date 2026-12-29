import Container from "@cloudscape-design/components/container";
import Header from "@cloudscape-design/components/header";
import SpaceBetween from "@cloudscape-design/components/space-between";
import ColumnLayout from "@cloudscape-design/components/column-layout";

import {
	VolunteerApplicationQuestion,
	VolunteerApplicationData,
} from "@/lib/admin/useApplicant";
import VolunteerApplicationSection from "@/app/admin/applicants/volunteers/components/VolunteerApplicationSection";
import DayShift from "../../components/DayShift";
import SlurpeeDisplay from "../../components/SlurpeeDisplay";

interface VolunteerApplicationSections {
	[key: string]: VolunteerApplicationQuestion[];
}

const VOLUNTEER_APPLICATION_SECTIONS: VolunteerApplicationSections = {
	"Personal Information": [
		"pronouns",
		"ethnicity",
		"is_18_older",
		"t_shirt_size",
		"dietary_restrictions",
		"allergies",
		"ih_reference",
		"hack_uci_events",
	],
	Education: ["school", "education_level", "major", "is_first_hackathon"],
	"Shift Preferences": ["volunteer_hours", "volunteer_tasks"],
};

function SAQSection({
	question,
	response,
}: {
	question: string;
	response: string;
}) {
	return (
		<Container header={<Header variant="h2">{question}</Header>}>
			<p>{response}</p>
		</Container>
	);
}

function VolunteerApplication({
	application_data,
}: {
	application_data: VolunteerApplicationData;
}) {
	return (
		<SpaceBetween direction="vertical" size="m">
			<Container header={<Header variant="h2">Volunteer Application</Header>}>
				<SpaceBetween direction="vertical" size="m">
					{Object.entries(VOLUNTEER_APPLICATION_SECTIONS).map(
						([section, questions]) => (
							<VolunteerApplicationSection
								key={section}
								title={section}
								data={application_data}
								propsToShow={questions}
							/>
						),
					)}
				</SpaceBetween>
			</Container>

			<SAQSection
				question="Why are you interested in being a volunteer for IrvineHacks, and what do you expect to gain from this experience? (max word count 150)"
				response={application_data.frq_volunteer}
			/>
			<SAQSection
				question="If you purchased a One Wish Willow, a fictional object from the 2025 film “Obsession,” what would you wish for? (max word count 150)"
				response={application_data.frq_wish}
			/>

			<Container header={<Header variant="h2">Shift Availability</Header>}>
				<ColumnLayout columns={3}>
					<DayShift
						shiftText="Friday"
						startHour={7}
						endHour={24}
						hoursArray={application_data.friday_availability}
					/>
					<DayShift
						shiftText="Saturday"
						startHour={7}
						endHour={24}
						hoursArray={application_data.saturday_availability}
					/>
					<DayShift
						shiftText="Sunday"
						startHour={7}
						endHour={19}
						hoursArray={application_data.sunday_availability}
					/>
				</ColumnLayout>
			</Container>

			{application_data.slurpee_toppings && (
				<SlurpeeDisplay
					cupSize={application_data.slurpee_cup_size}
					flavor={application_data.slurpee_flavor}
					toppings={application_data.slurpee_toppings}
					straws={application_data.slurpee_straws}
					name={application_data.slurpee_name}
				/>
			)}
		</SpaceBetween>
	);
}

export default VolunteerApplication;
