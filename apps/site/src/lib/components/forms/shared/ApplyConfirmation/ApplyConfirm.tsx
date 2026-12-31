import getUserIdentity from "@/lib/utils/getUserIdentity";
import HackerCommitments from "./HackerCommitments";
import MentorCommitments from "./MentorCommitments";
import VolunteerCommitments from "./VolunteerCommitments";

interface ApplyConfirmProps {
	applicationURL: "/apply" | "/mentor" | "/volunteer";
	role: "Hacker" | "Mentor" | "Volunteer";
}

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
		<HackerCommitments
			isLoggedIn={identity.uid !== null}
			applicationURL={applicationURL}
		/>
	);
}
