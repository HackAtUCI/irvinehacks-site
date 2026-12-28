import { PropsWithChildren } from "react";
import clsx from "clsx";

import styles from "./BaseForm.module.scss";

interface ApplicationCardProps {
	/** Applied to the column inside the card */
	className?: string;
	hidden?: boolean;
}

// One white sheet of an application
export default function ApplicationCard({
	className,
	hidden,
	children,
}: PropsWithChildren<ApplicationCardProps>) {
	return (
		<section className={clsx("font-nunito", styles.card, hidden && "hidden")}>
			<div
				className={clsx(
					"mx-auto flex w-full max-w-[935px] flex-col",
					className,
				)}
			>
				{children}
			</div>
		</section>
	);
}
