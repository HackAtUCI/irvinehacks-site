import ApplicationCard from "@/lib/components/forms/shared/ApplicationCard";
import ContinueButton from "@/lib/components/forms/shared/ContinueButton";
import SectionHeader from "@/lib/components/forms/shared/SectionHeader";
import CharacterCustomizer from "@/lib/components/forms/shared/CharacterCustomizer";
import Textfield from "@/lib/components/forms/Textfield";

export default function VolunteerFRQ() {
	return (
		<ApplicationCard className="gap-[29px]">
			<SectionHeader>Volunteer Information</SectionHeader>
			<Textfield
				name="frq_volunteer"
				labelText="Why are you interested in volunteering, and what do you expect to gain from this experience? (max word count 150)"
				containerClass="w-full"
				isRequired={true}
				maxWordCount={150}
			/>
			<Textfield
				name="frq_memory"
				labelText="If memories could be edited like a video, which memory would you never want to change and why? (max word count 100)"
				containerClass="w-full"
				isRequired={true}
				maxWordCount={100}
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
