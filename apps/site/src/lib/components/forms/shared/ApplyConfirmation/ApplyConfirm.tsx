import Image from "next/image";

import getUserIdentity from "@/lib/utils/getUserIdentity";
import ConfirmationDetails from "./ConfirmationDetails";
import MentorCommitments from "./MentorCommitments";
import VolunteerCommitments from "./VolunteerCommitments";

import cityBackground from "@/assets/backgrounds/alt_illus_moonless.png";

interface ApplyConfirmProps {
	applicationURL: "/apply" | "/mentor" | "/volunteer";
	role: "Hacker" | "Mentor" | "Volunteer";
}

const hackerClause =
	"In addition, I understand that I must check in at certain times on all three event days in order to be eligible to win prizes. Lastly, I acknowledge that I am currently a student enrolled in an accredited high school, college, or university in the United States and will be over the age of 18 by February 27th, 2026.";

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
		<div className="flex items-center pt-24 pb-16">
			<Image
				src={cityBackground}
				alt="Background image"
				quality={100}
				fill
				sizes="100vh"
				style={{ objectFit: "cover", zIndex: -1 }} // cover ensures it covers the area and z-index places it behind content
				priority
			/>
			<ConfirmationDetails
				isLoggedIn={identity.uid !== null}
				applicationURL={applicationURL}
				roleText={hackerClause}
			/>
		</div>
	);
}
