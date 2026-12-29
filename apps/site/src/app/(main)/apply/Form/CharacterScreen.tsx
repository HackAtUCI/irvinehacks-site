import ApplicationCard from "@/lib/components/forms/shared/ApplicationCard";
import CharacterCustomizer from "@/lib/components/forms/shared/CharacterCustomizer";
import ContinueButton from "@/lib/components/forms/shared/ContinueButton";
import SectionHeader from "@/lib/components/forms/shared/SectionHeader";

// TODO: replace with the slurpee builder. The API still requires a character
export default function CharacterScreen() {
	return (
		<ApplicationCard className="gap-[29px]">
			<SectionHeader>Build Your Character</SectionHeader>
			<CharacterCustomizer />
			<ContinueButton text="Submit" />
		</ApplicationCard>
	);
}
