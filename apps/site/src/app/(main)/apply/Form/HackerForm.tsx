import { Fragment } from "react";

import BaseForm from "@/lib/components/forms/shared/BaseForm";
import ApplicationScreens from "@/lib/components/forms/shared/ApplicationScreens";
import ResumeInformation from "@/lib/components/forms/shared/ResumeInformation";
import SlurpeeScreen from "@/lib/components/forms/shared/SlurpeeBuilder/SlurpeeScreen";

import ProfileInformation from "./ProfileInformation";
import ExtraQuestions from "@/lib/components/forms/shared/ExtraQuestions";
import BasicInformation from "./HackerBasicInformation";
import FreeResponse from "./FreeResponse";

export default function HackerForm() {
	return (
		<BaseForm applicationType="Hacker" applyPath="/api/user/apply">
			<ApplicationScreens
				screens={[
					<Fragment key="information">
						<BasicInformation />
						<ExtraQuestions />
						<ProfileInformation resume={<ResumeInformation isRequired />} />
					</Fragment>,
					<FreeResponse key="free-response" />,
					<SlurpeeScreen
						key="slurpee"
						title="Hacker Application"
						variant="hacker"
					/>,
				]}
			/>
		</BaseForm>
	);
}
