import ApplicationCard from "@/lib/components/forms/shared/ApplicationCard";
import ContinueButton from "@/lib/components/forms/shared/ContinueButton";
import SectionHeader from "@/lib/components/forms/shared/SectionHeader";
import CharacterCustomizer from "@/lib/components/forms/shared/CharacterCustomizer";
import Textfield from "@/lib/components/forms/Textfield";

interface ShortAnswersProps {
	isTechMentor: boolean;
	isDesignMentor: boolean;
	hidden: boolean;
}

export default function ShortAnswers({
	isTechMentor,
	isDesignMentor,
	hidden,
}: ShortAnswersProps) {
	return (
		<ApplicationCard className="gap-[29px]" hidden={hidden}>
			<SectionHeader>Question Prompts</SectionHeader>
			<Textfield
				name="mentor_interest_saq2"
				labelText="Why are you interested in being a mentor for IrvineHacks 2026? (100+ words recommended)"
				containerClass="flex flex-col w-full"
				isRequired
			/>
			<Textfield
				name="mentor_tech_saq3"
				labelText="How would you go about helping a team that is struggling with a bug?"
				containerClass={`${!isTechMentor && "hidden"} flex flex-col w-full`}
				isRequired={isTechMentor}
			/>
			<Textfield
				name="mentor_design_saq4"
				labelText="How would you go about helping a team that is struggling with a design problem?"
				containerClass={`${!isDesignMentor && "hidden"} flex flex-col w-full`}
				isRequired={isDesignMentor}
			/>
			<Textfield
				name="mentor_interest_saq5"
				labelText="How would you help participants turn an ambitious idea into something achievable within the hackathon?"
				containerClass="flex flex-col w-full"
				isRequired
			/>
			<p className="m-0 text-[20px] max-sm:text-[17px]">
				Our IrvineHacks 2026 theme is cyberpunk! Want to design a cyberpunk
				avatar? Pick their augmentations, accessories, and companion, and just
				have fun creating your character.
			</p>
			<CharacterCustomizer />
			<ContinueButton text="Submit" />
		</ApplicationCard>
	);
}
