import BasicInformation from "./components/VolunteerBasicInformation";
import AgeInformation from "@/lib/components/forms/shared/AgeInformation";
import SchoolInformation from "@/lib/components/forms/shared/SchoolInformation";
import BaseForm from "@/lib/components/forms/shared/BaseForm";
import ApplicationCard from "@/lib/components/forms/shared/ApplicationCard";
import ApplicationTitle from "@/lib/components/forms/shared/ApplicationTitle";
import SectionHeader from "@/lib/components/forms/shared/SectionHeader";

import ShiftAvailability from "./components/ShiftAvailability";
import VolunteerFRQ from "./components/VolunteerFRQ";
import ExtraQuestions from "@/lib/components/forms/shared/ExtraQuestions";
import Textfield from "@/lib/components/forms/Textfield";

export default function VolunteerForm() {
	return (
		<BaseForm applicationType="Volunteer" applyPath="/api/user/volunteer">
			<ApplicationCard className="gap-[29px]">
				<ApplicationTitle>Volunteer Application</ApplicationTitle>
				<SectionHeader>Personal Information</SectionHeader>
				<p className="m-0 text-[20px] max-sm:text-[17px]">
					[Note] If you have any questions about IrvineHacks or being a
					volunteer, please email{" "}
					<b>
						<span>irvinehacks2026</span>
						<span>@gmail.com</span>
					</b>
					.
				</p>
				<AgeInformation />
				<BasicInformation />
				<SchoolInformation />
				<Textfield
					name="frq_volunteer_allergy"
					labelText="If you are tasked to serve food, do you have any allergies we should be aware of? If so, please explain the severity of each allergy."
					containerClass="w-full"
					textAreaClass="h-48"
					isRequired={false}
				/>
			</ApplicationCard>
			<ExtraQuestions />
			<ShiftAvailability />
			<VolunteerFRQ />
		</BaseForm>
	);
}
