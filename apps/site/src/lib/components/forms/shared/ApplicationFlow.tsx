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
	const isLocalPreview = process.env.NODE_ENV === "development" && preview;
	const identity = await getUserIdentity();

	if (!isLocalPreview && identity.status !== null) {
		redirect("/portal");
	}

	if (!isLocalPreview && hasAcceptedQueryParam && identity.uid === null) {
		redirect("/login");
	}

	const deadlinePassed = hasDeadlinePassed();
	const applicationsOpened = haveApplicationsOpened();
	const applyBody = hasAcceptedQueryParam ? (
		<div className="mx-auto w-[calc(100%-2rem)] max-w-[1224px] py-32 lg:w-[calc(100%-10rem)] lg:py-[12rem]">
			{children}
		</div>
	) : (
		<ApplyConfirm applicationURL={applicationURL} role={applicationType} />
	);
	const showClosed = !applicationsOpened || deadlinePassed;

	return (
		<div
			className={`flex flex-col items-center justify-center gap-10 min-h-screen ${
				!showClosed && hasAcceptedQueryParam ? "bg-form-page" : ""
			}`}
		>
			{showClosed ? <ApplicationsClosed /> : applyBody}
		</div>
	);
}
