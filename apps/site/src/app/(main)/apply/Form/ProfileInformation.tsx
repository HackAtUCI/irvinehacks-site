"use client";

import styles from "@/lib/components/forms/shared/BaseForm.module.scss";
import MultipleSelect from "@/lib/components/forms/MultipleSelect";
import CharacterCustomizer from "@/lib/components/forms/shared/CharacterCustomizer";
import Textfield from "@/lib/components/forms/Textfield";
import TextInput from "@/lib/components/forms/TextInput";
import { useDraftContext } from "@/lib/components/forms/shared/DraftContext";

const areasInterestedOptions = [
	{ value: "software", text: "Software" },
	{ value: "ai", text: "AI/Data" },
	{ value: "hardware", text: "Hardware/Embedded" },
	{ value: "infrastructure", text: "Infrastructure" },
	{ value: "industry", text: "Industry – Finance, Health, Education" },
	{ value: "other", text: "Other:" },
];

export default function ProfileInformation({
	resume,
}: {
	resume?: React.ReactNode;
}) {
	const draft = useDraftContext();

	return (
		<section className={`font-nunito ${styles.card}`}>
			<div
				className={`${styles.figmaInputs} mx-auto flex w-full max-w-[935px] flex-col`}
			>
				<h2 className={styles.sectionBar}>Personal Information Continued</h2>

				<TextInput
					name="portfolio"
					labelText="GITHUB / PORTFOLIO / LINKEDIN LINK (OPTIONAL):"
					containerClass={`mb-[60px] mt-[81px] max-sm:mb-9 max-sm:mt-8 ${styles.linkField}`}
					isRequired={false}
					type="url"
					placeholder=""
				/>

				{resume}

				<div
					role="group"
					aria-labelledby="areas_interested_heading"
					className="mt-[98px] max-sm:mt-10"
				>
					<h3
						id="areas_interested_heading"
						className={`${styles.heading} min-[1384px]:whitespace-nowrap`}
					>
						Which of the following areas of tech interests you the most for{" "}
						<br className="hidden min-[1384px]:inline" />
						building a project in this upcoming hackathon?{" "}
						<span className="text-coral">*</span>
					</h3>
					<p className="mb-[40px] mt-[27px] text-[25px] font-normal leading-[1.364] max-sm:mb-5 max-sm:mt-3 max-sm:text-[17px]">
						Note: If you have any questions about IrvineHacks, please email
						hack@uci.edu.
					</p>
					<MultipleSelect
						name="areas_interested"
						labelText=""
						containerClass={`${styles.optionList} ${styles.spacedOptionList}`}
						inputType="checkbox"
						values={areasInterestedOptions}
						isRequired={true}
					/>
				</div>

				{/* TODO: go to the free response page once it exists. Until then this submits the form */}
				<button
					type="submit"
					className={`mt-[140px] max-sm:mt-12 ${styles.continueBar}`}
					disabled={draft?.submitting}
				>
					Continue to Free Response ➔
				</button>
			</div>
		</section>
	);
}
