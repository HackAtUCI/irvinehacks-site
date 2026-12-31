"use client";

import clsx from "clsx";
import { useState } from "react";

import ValidatingForm from "@/lib/components/ValidatingForm/ValidatingForm";
import RequiredAsterisk from "@/lib/components/forms/RequiredAsterisk";

import styles from "@/lib/components/ValidatingForm/ValidatingForm.module.scss";

// eslint-disable-next-line no-useless-escape
const EMAIL_REGEX = /^\w+([\.\-]?\w+)*@\w+([\.\-]?\w+)*(\.\w{2,3})+$/;
const LOGIN_PATH = "/api/user/login";

function LoginForm({ return_to }: { return_to?: string }) {
	const searchParams = new URLSearchParams();

	if (return_to !== undefined) {
		searchParams.append("return_to", return_to);
	}

	const [email, setEmail] = useState("");

	const normalizedEmail = email.trim().toLowerCase();

	return (
		<div className="w-full text-white">
			<ValidatingForm method="post" action={LOGIN_PATH + `?${searchParams}`}>
				<div className="mb-6 flex w-full flex-col gap-2">
					<label
						htmlFor="email"
						className="font-nunito text-[18px] font-bold text-white"
					>
						Email <RequiredAsterisk />
					</label>
					<input
						id="email"
						type="email"
						className="h-11 w-full rounded-[4px] border-0 bg-white px-3 font-nunito text-[16px] text-black placeholder:text-black/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ih-yellow sm:h-12"
						pattern={EMAIL_REGEX.source}
						name="email"
						placeholder="Enter email"
						aria-describedby="email-description"
						required
						value={normalizedEmail}
						onChange={(e) => setEmail(e.target.value)}
					/>
					<small
						id="email-description"
						className="font-nunito text-[13px] leading-snug text-white/95"
					>
						UCI students will log in with UCI SSO. Please make sure to use your
						school email address if you have one.
					</small>
					<p
						className={clsx(
							styles.invalidFeedback,
							"m-0 rounded-[4px] bg-white px-3 py-1 font-nunito text-[14px] font-semibold text-coral",
						)}
					>
						Sorry, that email address is invalid.
					</p>
				</div>
			</ValidatingForm>
		</div>
	);
}

export default LoginForm;
