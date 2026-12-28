"use client";

import RequiredAsterisk from "@/lib/components/forms/RequiredAsterisk";
import styles from "@/lib/components/forms/inputs.module.scss";
import MultipleSelect from "@/lib/components/forms/MultipleSelect";
import CharacterCustomizer from "@/lib/components/forms/shared/CharacterCustomizer";
import Textfield from "@/lib/components/forms/Textfield";
import TextInput from "@/lib/components/forms/TextInput";
import ApplicationCard from "@/lib/components/forms/shared/ApplicationCard";
import ContinueButton from "@/lib/components/forms/shared/ContinueButton";
import SectionHeader from "@/lib/components/forms/shared/SectionHeader";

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
	return (
		<ApplicationCard fullHeight>
			<SectionHeader>Personal Information Continued</SectionHeader>

			<TextInput
				name="portfolio"
				labelText="GITHUB / PORTFOLIO / LINKEDIN LINK (OPTIONAL):"
				containerClass="mb-[60px] mt-[81px] flex flex-col max-sm:mb-9 max-sm:mt-8"
				inputClass="mt-[22px] h-[34px] w-[410px] max-w-full text-[20px]"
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
					className={`${styles.label} min-[1384px]:whitespace-nowrap`}
				>
					Which of the following areas of tech interests you the most for{" "}
					<br className="hidden min-[1384px]:inline" />
					building a project in this upcoming hackathon? <RequiredAsterisk />
				</h3>
				<p className="mb-[40px] mt-[27px] text-[25px] font-normal leading-[1.364] max-sm:mb-5 max-sm:mt-3 max-sm:text-[17px]">
					Note: If you have any questions about IrvineHacks, please email
					hack@uci.edu.
				</p>
				<MultipleSelect
					name="areas_interested"
					labelText=""
					spaced
					inputType="checkbox"
					values={areasInterestedOptions}
					isRequired={true}
				/>
			</div>

			{/* TODO: submits until the free response screen is added to HackerForm */}
			<ContinueButton
				text="Continue to Free Response ➔"
				className="mt-[140px] max-sm:mt-12"
			/>
		</ApplicationCard>
	);
}
