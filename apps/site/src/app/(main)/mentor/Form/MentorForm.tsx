import { Fragment } from "react";

import BaseForm from "@/lib/components/forms/shared/BaseForm";
import ApplicationScreens from "@/lib/components/forms/shared/ApplicationScreens";
import ExtraQuestions from "@/lib/components/forms/shared/ExtraQuestions";
import SlurpeeScreen from "@/lib/components/forms/shared/SlurpeeBuilder/SlurpeeScreen";

import BasicInformation from "./MentorBasicInformation";
import ExperienceInformation from "./MentorExperienceInformation";
import ShortAnswers from "./MentorShortAnswers";

const LEGACY_FIELDS = {
	mentor_type: "is_tech_mentor",
	figma_experience: "",
	mentor_design_saq4: "",
};

export default function MentorForm({
	previewOnly = false,
}: {
	previewOnly?: boolean;
}) {
	return (
		<BaseForm
			applicationType="Mentor"
			applyPath="/api/user/mentor"
			previewOnly={previewOnly}
		>
			{Object.entries(LEGACY_FIELDS).map(([name, value]) => (
				<input key={name} type="hidden" name={name} value={value} />
			))}
			<ApplicationScreens
				screens={[
					<Fragment key="information">
						<BasicInformation />
						<ExtraQuestions />
						<ExperienceInformation />
					</Fragment>,
					<ShortAnswers key="free-response" />,
					<SlurpeeScreen
						key="slurpee"
						title="Mentor Application"
						variant="mentor"
					/>,
				]}
			/>
		</BaseForm>
	);
}
