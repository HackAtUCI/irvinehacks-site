import Textfield from "@/lib/components/forms/Textfield";
import styles from "@/lib/components/forms/inputs.module.scss";
import ApplicationCard from "@/lib/components/forms/shared/ApplicationCard";
import ApplicationTitle from "@/lib/components/forms/shared/ApplicationTitle";
import ContinueButton from "@/lib/components/forms/shared/ContinueButton";
import SectionHeader from "@/lib/components/forms/shared/SectionHeader";

const MAX_WORDS = 150;

const wordLimit = (
	<span className="text-[20px] max-sm:text-[16px]">
		[MAX {MAX_WORDS} WORDS]
	</span>
);

// the number hangs to the left of the question
const questionClass = "pl-[38px] -indent-[30px] max-sm:pl-0 max-sm:indent-0";

function QuestionNumber({ children }: { children: string }) {
	return (
		<span className="inline-block w-[30px] indent-0 max-sm:w-[24px]">
			{children}
		</span>
	);
}

export default function FreeResponse() {
	return (
		<ApplicationCard className="gap-[29px]" fullHeight>
			<ApplicationTitle>Hacker Application</ApplicationTitle>
			<SectionHeader>Free-Response Questions</SectionHeader>

			<Textfield
				name="frq_curiosity"
				labelText={
					<>
						<QuestionNumber>1.</QuestionNumber>Describe something you taught
						yourself, learned, or explored out of curiosity. What sparked your
						interest, and where did it lead you? {wordLimit}
					</>
				}
				labelClass={questionClass}
				note={
					<p
						className={`m-0 mb-[28px] pl-[38px] max-sm:mb-4 max-sm:pl-0 ${styles.choiceText}`}
					>
						Note: This could be anything, not necessarily technical.
					</p>
				}
				containerClass="w-full"
				isRequired
				maxWordCount={MAX_WORDS}
			/>
			<Textfield
				name="frq_teamwork"
				labelClass={`mb-[28px] max-sm:mb-4 ${questionClass}`}
				labelText={
					<>
						<QuestionNumber>2.</QuestionNumber>If someone had to describe you in
						a team setting, how would they describe you? Give an example to
						explain. {wordLimit}
					</>
				}
				containerClass="w-full"
				isRequired
				maxWordCount={MAX_WORDS}
			/>

			<ContinueButton text="Continue" className="max-w-[768px] self-center" />
		</ApplicationCard>
	);
}
