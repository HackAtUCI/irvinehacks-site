import ContinueButton from "@/lib/components/forms/shared/ContinueButton";
import styles from "@/lib/components/forms/inputs.module.scss";

interface AcknowledgeFormProps {
	isLoggedIn: boolean;
	applicationURL: string;
}

// A GET form lets the browser enforce the checkbox before continuing
export default function AcknowledgeForm({
	isLoggedIn,
	applicationURL,
}: AcknowledgeFormProps) {
	return (
		<form
			method="get"
			action={isLoggedIn ? applicationURL : "/login"}
			className="mt-[46px] flex flex-col gap-[86px] max-sm:mt-4 max-sm:gap-8"
		>
			{isLoggedIn ? (
				<input type="hidden" name="prefaceAccepted" value="true" />
			) : (
				<input type="hidden" name="return_to" value={applicationURL} />
			)}
			<label
				className={`flex cursor-pointer items-center gap-[11px] sm:pl-[34px] ${styles.choiceText}`}
			>
				<input type="checkbox" className={styles.choice} required />
				By checking this box, you have acknowledged the commitments above.
			</label>
			<ContinueButton
				text={isLoggedIn ? "Continue to Applications ➔" : "Log in to Apply ➔"}
			/>
		</form>
	);
}
