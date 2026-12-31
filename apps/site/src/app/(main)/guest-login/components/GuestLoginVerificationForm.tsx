import clsx from "clsx";

import ValidatingForm from "@/lib/components/ValidatingForm/ValidatingForm";
import RequiredAsterisk from "@/lib/components/forms/RequiredAsterisk";

import styles from "@/lib/components/ValidatingForm/ValidatingForm.module.scss";

const VERIFICATION_PATH = "/api/guest/verify";
const PASSPHRASE_REGEX = /\w+-\w+-\w+-\w+/;

export default function GuestLoginVerificationForm({
	email,
	return_to,
}: {
	email?: string;
	return_to?: string;
}) {
	if (!email) {
		return <p>Error: email was not provided</p>;
	}

	const newSearchParams = new URLSearchParams();
	if (return_to) {
		newSearchParams.append("return_to", return_to);
	}

	return (
		<div className="w-full text-white">
			<ValidatingForm
				method="post"
				action={VERIFICATION_PATH + `?${newSearchParams}`}
			>
				<div className="mb-6 flex w-full flex-col gap-2">
					<input type="email" name="email" value={email} readOnly hidden />
					<label
						htmlFor="passphrase"
						className="font-nunito text-[18px] font-bold text-white"
					>
						Passphrase <RequiredAsterisk />
					</label>
					<input
						id="passphrase"
						className="h-11 w-full rounded-[4px] border-0 bg-white px-3 font-nunito text-[16px] text-black placeholder:text-black/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ih-yellow sm:h-12"
						type="text"
						pattern={PASSPHRASE_REGEX.source}
						required
						name="passphrase"
						placeholder="Enter passphrase"
						aria-describedby="passphrase-description"
					/>
					<small
						id="passphrase-description"
						className="font-nunito text-[13px] leading-snug text-white/95"
					>
						A login passphrase was sent to your email. Please enter the
						passphrase.
					</small>
					<span className="font-nunito text-[13px] leading-snug text-white/95">
						If you cannot find the passphrase, please check your spam. If the
						email is still missing, try again later, use a different email, or
						contact us at{" "}
						<a href="mailto:hack@uci.edu" className="font-bold underline">
							hack@uci.edu
						</a>{" "}
						for assistance.
					</span>
					<p
						className={clsx(
							styles.invalidFeedback,
							"m-0 rounded-[4px] bg-white px-3 py-1 font-nunito text-[14px] font-semibold text-coral",
						)}
					>
						Sorry, that passphrase is invalid.
					</p>
				</div>
			</ValidatingForm>
		</div>
	);
}
