"use client";
import { useState } from "react";

import ApplicationCard from "@/lib/components/forms/shared/ApplicationCard";
import ApplicationTitle from "@/lib/components/forms/shared/ApplicationTitle";
import SectionHeader from "@/lib/components/forms/shared/SectionHeader";
import BaseForm from "@/lib/components/forms/shared/BaseForm";
import AgeInformation from "@/lib/components/forms/shared/AgeInformation";
import SchoolInformation from "@/lib/components/forms/shared/SchoolInformation";
import ResumeInformation from "@/lib/components/forms/shared/ResumeInformation";
import BasicInformation from "./MentorBasicInformation";
import MentorEventInformation from "./MentorEventInformation";
import ProfileInformation from "./MentorProfileInformation";
import ShortAnswers from "./MentorShortAnswers";
import ExperienceInformation from "./MentorExperienceInformation";
import MultipleSelect from "@/lib/components/forms/MultipleSelect";
import ControlledMultipleSelect from "@/lib/components/forms/ControlledMultipleSelect";
import ExtraQuestions from "@/lib/components/forms/shared/ExtraQuestions";
import ShiftAvailability from "../../volunteer/components/ShiftAvailability";
import { useDraftContext } from "@/lib/components/forms/shared/DraftContext";

const MENTOR_TYPE_KEYS = ["is_tech_mentor", "is_design_mentor"] as const;

export default function MentorForm({ previewOnly = false }: { previewOnly?: boolean }) {
	return (
		<BaseForm
			applicationType="Mentor"
			applyPath="/api/user/mentor"
			previewOnly={previewOnly}
		>
			<MentorFormFields />
		</BaseForm>
	);
}

function MentorFormFields() {
	const draftContext = useDraftContext();

	const [mentorSelection, setMentorSelectionState] = useState<
		Record<string, boolean>
	>(() => {
		const saved = draftContext?.initialValues["mentor_type"];
		const selectedSet = new Set<string>();
		if (Array.isArray(saved)) {
			for (const value of saved) {
				if (typeof value === "string") selectedSet.add(value);
			}
		}
		return {
			is_tech_mentor: selectedSet.has("is_tech_mentor"),
			is_design_mentor: selectedSet.has("is_design_mentor"),
		};
	});

	const setMentorSelection = (next: Record<string, boolean>) => {
		setMentorSelectionState(next);
		const selected = MENTOR_TYPE_KEYS.filter((key) => next[key]);
		draftContext?.setValue("mentor_type", selected);
	};

	const hidden = !Object.values(mentorSelection).some((value) =>
		Boolean(value),
	);

	return (
		<>
			<ApplicationCard className="gap-[29px]">
				<ApplicationTitle>Mentor Application</ApplicationTitle>
				<SectionHeader>Personal Information</SectionHeader>
				<p className="m-0 text-[20px] max-sm:text-[17px]">
					[Note] If you have any questions about IrvineHacks or being a mentor,
					please email{" "}
					<b>
						<span>irvinehacks2026</span>
						<span>@gmail.com</span>
					</b>
					.
				</p>

				<ControlledMultipleSelect
					name="mentor_type"
					labelText="What type of mentor are you applying for? Select at least one option."
					values={[
						{ value: "is_tech_mentor", text: "Tech" },
						{ value: "is_design_mentor", text: "Design" },
					]}
					controlledObject={mentorSelection}
					setControlledObject={setMentorSelection}
					inputType="checkbox"
					isRequired
				/>
				<p className="m-0 text-[20px] max-sm:text-[17px]">
					[<strong className="text-action-blue">Tech Mentor</strong>]: Tech
					mentors help hackers with technical challenges during the hackathon.
					This includes debugging code, troubleshooting hardware, advising on
					tools and tech stacks, and helping teams scope their ideas into
					something achievable within the event timeline. <br />
					Tech mentors guide teams through problem-solving without building the
					project for them.
				</p>
				<p className="m-0 text-[20px] max-sm:text-[17px]">
					[<strong className="text-action-blue">Design Mentor</strong>]: Design
					mentors help hackers with UX, UI, and visual design. This includes
					giving feedback on user flows, wireframes, and prototypes, improving
					usability and accessibility, and helping teams turn ideas into clear,
					intuitive designs that can be completed during the hackathon.
				</p>
			</ApplicationCard>

			<ApplicationCard className="gap-10" hidden={hidden}>
				<SectionHeader>Personal Information Continued</SectionHeader>
				<AgeInformation />
				<BasicInformation />
				<SchoolInformation />
			</ApplicationCard>
			<ShiftAvailability hidden={hidden} />
			<ExtraQuestions hidden={hidden} />

			<ExperienceInformation
				isTechMentor={mentorSelection.is_tech_mentor}
				isDesignMentor={mentorSelection.is_design_mentor}
				hidden={hidden}
			/>

			<ApplicationCard className="gap-10" hidden={hidden}>
				<SectionHeader>Resume and Links</SectionHeader>
				<ResumeInformation isRequired />
				<MultipleSelect
					name="resume_share_to_sponsors"
					labelText="Would you like us to share your resume with our sponsors?"
					values={[
						{ value: "yes", text: "Yes" },
						{ value: "no", text: "No" },
					]}
					inputType="radio"
				/>
				<ProfileInformation />
			</ApplicationCard>
			<ShortAnswers
				isTechMentor={mentorSelection.is_tech_mentor}
				isDesignMentor={mentorSelection.is_design_mentor}
				hidden={hidden}
			/>

			{/* <Textfield
				name="other_questions"
				labelText="Questions/comments/concerns?"
				containerClass={`${hidden && "hidden"} flex flex-col w-11/12`}
				isRequired={false}
			/> */}
		</>
	);
}
