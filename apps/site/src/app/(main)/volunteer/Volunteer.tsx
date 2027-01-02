import ApplicationFlow from "@/lib/components/forms/shared/ApplicationFlow";
import VolunteerForm from "./VolunteerForm";

export const revalidate = 60;

export default async function Volunteer({
	searchParams,
}: {
	searchParams: {
		prefaceAccepted?: string;
		preview?: string;
	};
}) {
	const preview =
		process.env.NODE_ENV === "development" && searchParams.preview === "true";
	return (
		<ApplicationFlow
			prefaceAccepted={searchParams.prefaceAccepted}
			preview={preview}
			applicationType="Volunteer"
			applicationURL="/volunteer"
		>
			<VolunteerForm previewOnly={preview} />
		</ApplicationFlow>
	);
}
