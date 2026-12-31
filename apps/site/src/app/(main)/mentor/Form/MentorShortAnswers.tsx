import Textfield from "@/lib/components/forms/Textfield";
import ApplicationCard from "@/lib/components/forms/shared/ApplicationCard";
import ApplicationTitle from "@/lib/components/forms/shared/ApplicationTitle";
import ContinueButton from "@/lib/components/forms/shared/ContinueButton";
import SectionHeader from "@/lib/components/forms/shared/SectionHeader";

const questions = [
	{
		name: "mentor_interest_saq2",
		text: "Why are you interested in being a mentor for IrvineHacks 2027?",
		maxWords: 100,
	},
	{
		name: "mentor_tech_saq3",
		text: "You’re mentoring a team where one participant is taking the lead on most decisions while the other team members aren’t contributing much. How would you handle the situation?",
		maxWords: 150,
	},
	{
		name: "mentor_interest_saq5",
		text: "A team has a strong idea but is struggling to decide what to prioritize with the time they have left. How would you help them make that decision?",
		maxWords: 100,
	},
];

export default function MentorShortAnswers() {
	return (
		<ApplicationCard className="gap-[29px]" fullHeight>
			<ApplicationTitle>Mentor Application</ApplicationTitle>
			<SectionHeader>Free-Response Questions</SectionHeader>

			{questions.map(({ name, text, maxWords }, i) => (
				<Textfield
					key={name}
					name={name}
					// the number hangs to the left of the question
					labelClass="mb-[28px] pl-[38px] -indent-[30px] max-sm:mb-4 max-sm:pl-0 max-sm:indent-0"
					labelText={
						<>
							<span className="inline-block w-[30px] indent-0 max-sm:w-[24px]">
								{i + 1}.
							</span>
							{text}
							<br />
							<span className="ml-[30px] text-[20px] font-semibold max-sm:ml-0 max-sm:text-[16px]">
								[Maximum {maxWords} words]
							</span>
						</>
					}
					containerClass="w-full"
					isRequired
					maxWordCount={maxWords}
				/>
			))}

			<ContinueButton text="Continue" className="max-w-[768px] self-center" />
		</ApplicationCard>
	);
}
