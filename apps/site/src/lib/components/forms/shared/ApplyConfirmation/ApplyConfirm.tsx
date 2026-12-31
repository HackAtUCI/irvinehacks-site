import getUserIdentity from "@/lib/utils/getUserIdentity";
import ConfirmationDetails from "./ConfirmationDetails";
import MentorCommitments from "./MentorCommitments";
import VolunteerCommitments from "./VolunteerCommitments";

interface ApplyConfirmProps {
	applicationURL: "/apply" | "/mentor" | "/volunteer";
	role: "Hacker" | "Mentor" | "Volunteer";
}

const hackerClause =
	"In addition, I understand that I must check in at certain times on all three event days in order to be eligible to win prizes. Lastly, I acknowledge that I am currently a student enrolled in an accredited high school, college, or university in the United States and will be over the age of 18 by February 12th, 2027.";

export default async function ApplyConfirm({
	applicationURL,
	role,
}: ApplyConfirmProps) {
	const identity = await getUserIdentity();

	if (role === "Mentor") {
		return (
			<MentorCommitments
				isLoggedIn={identity.uid !== null}
				applicationURL={applicationURL}
			/>
		);
	}

	if (role === "Volunteer") {
		return (
			<VolunteerCommitments
				isLoggedIn={identity.uid !== null}
				applicationURL={applicationURL}
			/>
		);
	}

	return (
		<div className="flex min-h-screen w-full items-center justify-center bg-form-page px-6 pb-28 pt-36 sm:px-12 sm:pt-44">
			<ConfirmationDetails
				isLoggedIn={identity.uid !== null}
				applicationURL={applicationURL}
				roleText={hackerClause}
			/>
		</div>
	);
}
