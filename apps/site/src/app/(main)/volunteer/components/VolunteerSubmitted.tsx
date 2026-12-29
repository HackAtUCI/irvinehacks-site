import ApplicationCard from "@/lib/components/forms/shared/ApplicationCard";
import ApplicationTitle from "@/lib/components/forms/shared/ApplicationTitle";
import SectionHeader from "@/lib/components/forms/shared/SectionHeader";
import styles from "@/lib/components/forms/inputs.module.scss";

const linkClass = "text-action-blue underline";

export default function VolunteerSubmitted() {
	return (
		<ApplicationCard className="gap-[19px]" fullHeight>
			<ApplicationTitle>Volunteer Application</ApplicationTitle>
			<SectionHeader>Application Submitted!</SectionHeader>
			<div
				className={`mt-[102px] flex flex-col gap-[34px] max-sm:mt-4 max-sm:gap-6 lg:px-[10px] ${styles.choiceText}`}
			>
				<p className="m-0 font-semibold">
					Thanks for applying to be a Volunteer for IrvineHacks 2027! We’ll send
					out decisions in early February. In the meantime, stay in touch with
					Hack@UCI at our{" "}
					<a
						href="https://linktr.ee/HackAtUCI"
						target="_blank"
						rel="noopener noreferrer"
						className={linkClass}
					>
						LinkTree
					</a>
					.
				</p>
				<p className="m-0 font-semibold">
					For any questions, comments, or concerns, please email{" "}
					<a href="mailto:hack@uci.edu" className={linkClass}>
						hack@uci.edu
					</a>{" "}
					with the subject line “IH27 Volunteers Application Question.” Please
					add our email to your safe sender list to ensure our communications
					are delivered promptly to your inbox rather than your spam or junk
					folder.
				</p>
			</div>
		</ApplicationCard>
	);
}
