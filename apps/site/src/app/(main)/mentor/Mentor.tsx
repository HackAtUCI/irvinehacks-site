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
	return (
		<ApplicationFlow
			prefaceAccepted={searchParams.prefaceAccepted}
			preview={searchParams.preview === "true"}
			applicationType="Mentor"
			applicationURL="/mentor"
		>
			<MentorForm previewOnly={searchParams.preview === "true"} />
		</ApplicationFlow>
	);
}
