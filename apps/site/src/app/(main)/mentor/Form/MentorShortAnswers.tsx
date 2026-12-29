import ApplicationCard from "@/lib/components/forms/shared/ApplicationCard";
import ContinueButton from "@/lib/components/forms/shared/ContinueButton";
import SectionHeader from "@/lib/components/forms/shared/SectionHeader";
import CharacterCustomizer from "@/lib/components/forms/shared/CharacterCustomizer";
import Textfield from "@/lib/components/forms/Textfield";

export default function ShortAnswers() {
	return (
		<ApplicationCard className="gap-[29px]" hidden={hidden}>
			<SectionHeader>Question Prompts</SectionHeader>
			<Textfield
				name="mentor_interest_saq2"
				labelText="1. WHY ARE YOU INTERESTED IN BEING A MENTOR FOR IRVINE HACKS 2027? [MINIMUM 100 WORDS]"
				containerClass="flex flex-col w-full"
				isRequired
			/>
			<Textfield
				name="mentor_tech_saq3"
				labelText="2. HOW WOULD YOU GO ABOUT HELPING A TEAM THAT IS STRUGGLING WITH A DESIGN PROBLEM?"
				containerClass="flex flex-col w-full"
				isRequired
			/>
			<Textfield
				name="mentor_design_saq4"
				labelText="3. HOW WOULD YOU HELP PARTICIPANTS TURN AN AMBITIOUS IDEA INTO SOMETHING ACHIEVABLE WITHIN THE HACKATHON?"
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
