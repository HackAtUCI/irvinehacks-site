import ApplicationCard from "@/lib/components/forms/shared/ApplicationCard";
import ApplicationTitle from "@/lib/components/forms/shared/ApplicationTitle";
import SectionHeader from "@/lib/components/forms/shared/SectionHeader";
import styles from "@/lib/components/forms/inputs.module.scss";

import AcknowledgeForm from "./AcknowledgeForm";

interface MentorCommitmentsProps {
	isLoggedIn: boolean;
	applicationURL: string;
}

export default function MentorCommitments({
	isLoggedIn,
	applicationURL,
}: MentorCommitmentsProps) {
	return (
		<ApplicationCard className="gap-[29px]" fullHeight>
			<ApplicationTitle>Mentor Application</ApplicationTitle>
			<SectionHeader>Mentor Application Information</SectionHeader>

			<div
				className={`mt-[43px] flex flex-col gap-[34px] max-sm:mt-2 max-sm:gap-6 lg:-mx-[14px] ${styles.choiceText}`}
			>
				<p className="m-0">
					Hello! Thank you for your interest in becoming a mentor at IrvineHacks
					2027! Your support is vital to helping us continue our mission to
					promote, educate, and enhance the community around us by giving
					students the platform to learn and create technology.
				</p>
				<div>
					<p className="m-0 font-bold">As a mentor, you will…</p>
					<ul className="m-0 list-disc pl-[37px] max-sm:pl-6">
						<li>provide support for your team of hackers upon request</li>
						<li>
							attend a mandatory orientation prior to the event, which will be
							formally scheduled near event day
						</li>
						<li>
							have access to free workshops, social events, food, swag, and
							opportunities to network with students and sponsors!!!
						</li>
					</ul>
				</div>
				<p className="m-0">
					<strong>IMPORTANT NOTE:</strong> Please ensure you are fully available
					before applying. Mentors will be scheduled for specific time slots,
					which will be formally assigned on event day. This role does NOT
					include travel reimbursements, and we{" "}
					<strong>
						cannot provide visa support, sponsorship, or official letters.
					</strong>
				</p>
				<p className="m-0">
					By submitting an application for IrvineHacks 2027 as a Mentor, I
					understand that IrvineHacks will take place in person during the day
					from <strong>February 12th to February 14th,</strong> and that
					IrvineHacks will not be providing transportation or overnight
					accommodations. In addition, I understand that I must show up for my
					scheduled shifts. Lastly, I acknowledge that I will be{" "}
					<strong>over the age of 18 by February 12th, 2027.</strong>
				</p>
			</div>

			<AcknowledgeForm
				isLoggedIn={isLoggedIn}
				applicationURL={applicationURL}
			/>
		</ApplicationCard>
	);
}
