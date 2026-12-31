"use client";

import { FormEvent, PropsWithChildren, useState } from "react";

import styles from "./ValidatingForm.module.scss";

interface FormProps {
	action?: string;
	method?: string;
}

function ValidatingForm(props: PropsWithChildren<FormProps>) {
	const [validated, setValidated] = useState<boolean>(false);
	const [submitting, setSubmitting] = useState<boolean>(false);

	const { children, ...rest } = props;

	const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
		const form = event.currentTarget;
		if (!form.checkValidity()) {
			// prevent submission to display validation feedback
			event.preventDefault();
		} else {
			setSubmitting(true);
		}
		setValidated(true);
	};

	return (
		<form
			onSubmit={handleSubmit}
			noValidate // use custom validation feedback
			className={`${
				validated ? styles.validated : styles.notYetValidated
			} flex flex-col items-center`}
			{...rest}
		>
			{children}
			<div className="mt-3 flex justify-center sm:mt-4">
				<button
					type="submit"
					disabled={submitting}
					className="inline-flex min-h-[38px] items-center justify-center rounded-[2px] border-0 bg-white px-8 py-1 font-geo text-[22px] font-normal leading-none text-black shadow-sm transition-transform duration-150 hover:scale-105 active:scale-95 disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ih-yellow sm:min-h-[42px] sm:px-9 sm:py-1.5 sm:text-[26px]"
				>
					Continue
				</button>
			</div>
		</form>
	);
}

export default ValidatingForm;
