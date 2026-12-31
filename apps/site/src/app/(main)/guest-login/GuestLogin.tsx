import { redirect } from "next/navigation";

import SlurpeeLoginShell from "@/lib/components/SlurpeeLoginShell/SlurpeeLoginShell";
import GuestLoginVerificationForm from "./components/GuestLoginVerificationForm";
import getUserIdentity from "@/lib/utils/getUserIdentity";

async function GuestLogin({
	searchParams,
}: {
	searchParams: {
		email?: string;
		return_to?: string;
	};
}) {
	const { email, return_to } = searchParams;

	const identity = await getUserIdentity();
	if (identity.uid !== null) {
		redirect(return_to ?? "/portal");
	}

	return (
		<SlurpeeLoginShell title="Enter Passphrase">
			<GuestLoginVerificationForm email={email} return_to={return_to} />
		</SlurpeeLoginShell>
	);
}

export default GuestLogin;
