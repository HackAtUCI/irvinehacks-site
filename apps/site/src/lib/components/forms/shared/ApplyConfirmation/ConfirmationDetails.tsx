import Button from "@/lib/components/Button/Button";
import Link from "next/link";

interface ConfirmationDetailsProps {
	isLoggedIn: boolean;
	applicationURL: string;
	roleText: string;
}

const otherRoles = ["Mentor", "Volunteer"];

export default function ConfirmationDetails({
	isLoggedIn,
	applicationURL,
	roleText,
}: ConfirmationDetailsProps) {
	return (
		<div className="flex flex-col items-center gap-8 px-4 py-6 mx-4 max-w-screen-lg md:p-6 md:px-10 md:py-8 border-[2px] md:border-[5px] border-[var(--color-white)] text-[var(--color-white)] bg-[var(--color-black)]">
			<h1 className="text-5xl text-center">Before Applying</h1>
			<p className="text-lg">
				By submitting an application for IrvineHacks 2026 as a{" "}
				<strong className="text-[#FBA80A]">Hacker</strong>, I understand that
				IrvineHacks will take place in person during the day from February 27 to
				March 1, and that IrvineHacks will not be providing transportation or
				overnight accommodations. {roleText}
			</p>
			<strong className="text-lg text-[#FF2222]">
				Applications are due on February 13th, 2026 at 11:59PM PST.
			</strong>
			<Button
				className="text-2xl"
				text={isLoggedIn ? "Proceed to Application" : "Log in to Apply"}
				href={
					isLoggedIn
						? `${applicationURL}?prefaceAccepted=true`
						: `/login?${new URLSearchParams({ return_to: applicationURL })}`
				}
				isLightVersion
			/>

			<p>
				Interested in being a{" "}
				{otherRoles.map((role, index) => (
					<span key={role}>
						<Link
							href={`/${role.toLowerCase()}`}
							className="text-[#FBA80A] underline"
						>
							{role}
						</Link>
						{index < otherRoles.length - 1 ? " or " : " "}
					</span>
				))}
				instead?
			</p>
		</div>
	);
}
