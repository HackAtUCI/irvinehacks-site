import Textfield from "@/lib/components/forms/Textfield";
import ApplicationCard from "@/lib/components/forms/shared/ApplicationCard";
import ApplicationTitle from "@/lib/components/forms/shared/ApplicationTitle";
import ContinueButton from "@/lib/components/forms/shared/ContinueButton";
import SectionHeader from "@/lib/components/forms/shared/SectionHeader";

const MAX_WORDS = 150;

const questions = [
	{
		name: "frq_volunteer",
		text: "Why are you interested in being a volunteer for IrvineHacks, and what do you expect to gain from this experience?",
	},
	{
		name: "frq_wish",
		text: (
			<>
				If you purchased a{" "}
				<a
					href="https://www.onewishwillow.com"
					target="_blank"
					rel="noopener noreferrer"
					className="underline"
				>
					One Wish Willow
				</a>
				, a fictional object from the 2025 film “Obsession,” what would you wish
				for?
			</>
		),
	},
];

export default function VolunteerFRQ() {
	return (
		<ApplicationCard className="gap-[29px]" fullHeight>
			<ApplicationTitle>Volunteer Application</ApplicationTitle>
			<SectionHeader>Free-Response Questions</SectionHeader>

			{questions.map(({ name, text }, i) => (
				<Textfield
					key={name}
					name={name}
					labelClass="mb-[22px] pl-[38px] -indent-[30px] max-sm:mb-4 max-sm:pl-0 max-sm:indent-0"
					labelText={
						<>
							<span className="inline-block w-[30px] indent-0 max-sm:w-[24px]">
								{i + 1}.
							</span>
							{text}
							<br />
							<span className="ml-[30px] text-[20px] font-semibold max-sm:ml-0 max-sm:text-[16px]">
								[Maximum {MAX_WORDS} words]
							</span>
						</>
					}
					containerClass="w-full"
					isRequired
					maxWordCount={MAX_WORDS}
				/>
			))}

			<ContinueButton text="Continue" className="max-w-[771px] self-center" />
		</ApplicationCard>
	);
}
