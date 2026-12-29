import ApplicationCard from "@/lib/components/forms/shared/ApplicationCard";
import ApplicationTitle from "@/lib/components/forms/shared/ApplicationTitle";
import SectionHeader from "@/lib/components/forms/shared/SectionHeader";
import styles from "@/lib/components/forms/inputs.module.scss";

import AcknowledgeForm from "./AcknowledgeForm";

interface VolunteerCommitmentsProps {
	isLoggedIn: boolean;
	applicationURL: string;
}

const linkClass = "text-action-blue underline";

export default function VolunteerCommitments({
	isLoggedIn,
	applicationURL,
}: VolunteerCommitmentsProps) {
	return (
		<div className="flex flex-col gap-[83px] max-sm:gap-8">
			<ApplicationCard className="gap-[29px]" fullHeight>
				<ApplicationTitle>Volunteer Application</ApplicationTitle>
				<SectionHeader>Volunteer Application Information</SectionHeader>

				<div
					className={`mt-[43px] flex flex-col gap-[34px] max-sm:mt-2 max-sm:gap-6 lg:-mx-[14px] ${styles.choiceText}`}
				>
					<p className="m-0 mb-[34px] font-bold max-sm:mb-0">
						Hello! Thank you for your interest in becoming a volunteer at
						IrvineHacks 2027! Please complete and submit the application, and
						we’ll be in touch regarding decisions in early February.
					</p>
					<p className="m-0 font-bold">Details About the Role:</p>
					<p className="m-0">
						<span className="font-semibold">What:</span> Volunteers will assist
						Hack@UCI’s Organizers with running IrvineHacks – Orange County’s
						largest Hackathon and Hack@UCI’s flagship event. Responsibilities
						may include, but are not limited to: taking photos, running the
						snack table, and food service.
					</p>
					<p className="m-0">
						<span className="font-semibold">When:</span> Friday, February 12,
						2027 to Sunday, February 14, 2027. IrvineHacks is a 3-day weekend
						event but it is not overnight – transit and housing must be arranged
						personally before attending. Volunteers will be scheduled in shifts
						based around individual availability throughout IrvineHacks’ three
						days. Note: Accepted volunteers must attend our mandatory
						orientation - more information will be sent out to accepted
						volunteers.
					</p>
					<p className="m-0">
						<strong>Where:</strong>{" "}
						<a
							href="https://studentcenter.uci.edu"
							target="_blank"
							rel="noopener noreferrer"
							className={linkClass}
						>
							UC Irvine - Student Center
						</a>
					</p>
					<p className="m-0 font-bold">
						As a Volunteer, you’ll play a key role in ensuring IrvineHacks runs
						smoothly, and you’ll also get some great perks, such as:
					</p>
					<ul className="m-0 list-disc pl-[37px] max-sm:pl-6">
						<li>
							Complimentary food and swag, including t-shirts and stickers
							(Subject to availability.)
						</li>
						<li>
							Opportunities to network with fellow students, industry mentors,
							and sponsors
						</li>
						<li>
							A chance to be part of one of the largest tech events at UC Irvine
							and in Orange County
						</li>
					</ul>
				</div>
			</ApplicationCard>

			<ApplicationCard className="gap-[29px]">
				<ApplicationTitle>Volunteer Application</ApplicationTitle>
				<SectionHeader>Volunteer Application Information</SectionHeader>

				<div
					className={`mt-[80px] flex flex-col gap-[68px] max-sm:mt-2 max-sm:gap-6 lg:px-5 ${styles.choiceText}`}
				>
					<p className="m-0 font-bold">
						Please ensure you are fully available before applying. This role
						does not include travel reimbursements, and we cannot provide visa
						support, sponsorship, or official documentation.
					</p>
					<div className="flex flex-col gap-[34px] max-sm:gap-3">
						<p className="m-0 font-bold">
							Volunteer Application Timeline (Subject to change):
						</p>
						<ol className="m-0 list-decimal pl-[37px] max-sm:pl-6">
							<li>All IrvineHacks Applications Open: January 4, 2027</li>
							<li>Application Deadline: Friday, January 29, 2027 11:59PM</li>
							<li>Decisions Released: Tuesday, February 2, 2027</li>
							<li>RSVP Deadline: Thursday, February 4, 2027 @ 11:59PM</li>
							<li>
								Volunteer Orientation: We will release more information to
								accepted volunteers.
							</li>
						</ol>
					</div>
					<p className="m-0 font-semibold">
						For more information, or any questions, comments, or concerns,
						please email{" "}
						<a href="mailto:hack@uci.edu" className={linkClass}>
							hack@uci.edu
						</a>{" "}
						with the subject line “IH27 Volunteers Application Question.”
					</p>
				</div>

				<AcknowledgeForm
					isLoggedIn={isLoggedIn}
					applicationURL={applicationURL}
				/>
			</ApplicationCard>
		</div>
	);
}
