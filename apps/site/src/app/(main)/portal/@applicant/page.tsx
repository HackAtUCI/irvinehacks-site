import type { Metadata } from "next";
import ApplicantPortal from "./ApplicantPortal";

export const metadata: Metadata = {
	title: "Portal | IrvineHacks 2027",
};

export default function PortalPage({
	searchParams,
}: {
	searchParams: { preview?: string };
}) {
	const previewStatus =
		process.env.NODE_ENV === "development" ? searchParams.preview : undefined;
	return <ApplicantPortal previewStatus={previewStatus} />;
}
