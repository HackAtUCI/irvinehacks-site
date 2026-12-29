"use client";

import clsx from "clsx";

import { useApplicationScreen } from "./ApplicationScreens";
import styles from "./BaseForm.module.scss";
import { useDraftContext } from "./DraftContext";

interface ContinueButtonProps {
	text?: string;
	className?: string;
}

// Goes to the next screen, or submits the application from the last one
export default function ContinueButton({
	text = "Continue ➔",
	className,
}: ContinueButtonProps) {
	const draft = useDraftContext();
	const { isCurrent, isLast, goNext } = useApplicationScreen();

	return (
		<button
			// a hidden submit button would let Enter submit from an earlier screen
			type={isLast && isCurrent ? "submit" : "button"}
			className={clsx(styles.continueBar, className)}
			disabled={draft?.submitting}
			onClick={isLast ? undefined : goNext}
		>
			{text}
		</button>
	);
}
