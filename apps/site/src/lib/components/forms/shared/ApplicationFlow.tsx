import { PropsWithChildren } from "react";
import { redirect } from "next/navigation";

import hasDeadlinePassed from "@/lib/utils/hasDeadlinePassed";
import haveApplicationsOpened from "@/lib/utils/haveApplicationsOpened";

import ApplicationsClosed from "./ApplicationsClosed/ApplicationsClosed";
import ApplyConfirm from "./ApplyConfirmation/ApplyConfirm";
import getUserIdentity from "@/lib/utils/getUserIdentity";

export const revalidate = 60;

interface ApplicationFlowProps {
	prefaceAccepted?: string;
	preview?: boolean;
	applicationType: "Hacker" | "Mentor" | "Volunteer";
	applicationURL: "/apply" | "/mentor" | "/volunteer";
}

export default async function ApplicationFlow({
	prefaceAccepted,
	preview = false,
	applicationType,
	applicationURL,
	children,
}: ApplicationFlowProps & PropsWithChildren) {
	const hasAcceptedQueryParam = prefaceAccepted === "true";
	const identity = await getUserIdentity();

	if (!preview && identity.status !== null) {
		redirect("/portal");
	}

	if (!preview && hasAcceptedQueryParam && identity.uid === null) {
		redirect("/login");
	}

	const deadlinePassed = hasDeadlinePassed();
	const applicationsOpened = haveApplicationsOpened();
	const content =
		hasAcceptedQueryParam || preview ? (
			children
		) : (
			<ApplyConfirm applicationURL={applicationURL} role={applicationType} />
		);
	// The mentor and volunteer commitments use the 2027 layout as well
	const usesCardLayout =
		hasAcceptedQueryParam || preview || applicationType !== "Hacker";
	const showClosed = !preview && (!applicationsOpened || deadlinePassed);

	return (
		<div
			className={`flex flex-col items-center justify-center gap-10 min-h-screen ${
				!showClosed && usesCardLayout ? "bg-form-page" : ""
			}`}
		>
			{showClosed ? (
				<ApplicationsClosed />
			) : usesCardLayout ? (
				// the Figma sizes are too big at 100% zoom on laptops and desktops
				<div className="mx-auto w-[calc(100%-2rem)] max-w-[1224px] py-32 lg:w-[calc(100%-10rem)] lg:py-[12rem] lg:[zoom:0.8]">
					{content}
				</div>
			) : (
				content
			)}
		</div>
	);
}
