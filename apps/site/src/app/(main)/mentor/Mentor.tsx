import ApplicationFlow from "@/lib/components/forms/shared/ApplicationFlow";
import MentorForm from "./Form/MentorForm";

export const revalidate = 60;

export default async function Mentor({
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
			applicationType="Mentor"
			applicationURL="/mentor"
		>
			<MentorForm previewOnly={preview} />
		</ApplicationFlow>
	);
}
