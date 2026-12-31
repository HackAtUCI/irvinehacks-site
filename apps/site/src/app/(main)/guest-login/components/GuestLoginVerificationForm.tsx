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
				<div className="mb-2 flex w-full flex-col gap-1 sm:mb-2.5 sm:gap-1">
					<input type="email" name="email" value={email} readOnly hidden />
					<label
						htmlFor="passphrase"
						className="font-geo text-[16px] font-normal leading-none text-white sm:text-[20px]"
					>
						Passphrase <RequiredAsterisk />
					</label>
					<input
						id="passphrase"
						className="h-8 w-full rounded-[2px] border-0 bg-white px-2.5 font-nunito text-[13px] text-black placeholder:text-black/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ih-yellow sm:h-9 sm:px-3 sm:text-[14px]"
						type="text"
						pattern={PASSPHRASE_REGEX.source}
						required
						name="passphrase"
						placeholder="Enter passphrase"
						aria-describedby="passphrase-description"
					/>
					<small
						id="passphrase-description"
						className="font-nunito text-[10px] leading-tight text-white/95 sm:text-[11px]"
					>
						A login passphrase was sent to your email. Check spam if missing, or
						email{" "}
						<a href="mailto:hack@uci.edu" className="font-bold underline">
							hack@uci.edu
						</a>
						.
					</small>
					<p
						className={clsx(
							styles.invalidFeedback,
							"m-0 rounded-[2px] bg-white px-2 py-0.5 font-nunito text-[11px] font-semibold text-coral sm:text-[12px]",
						)}
					>
						Sorry, that passphrase is invalid.
					</p>
				</div>
			</ValidatingForm>
		</div>
	);
}
