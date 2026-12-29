import { PropsWithChildren } from "react";
import clsx from "clsx";

import styles from "./BaseForm.module.scss";

interface ApplicationCardProps {
	/** Applied to the column inside the card */
	className?: string;
	hidden?: boolean;
	/** At least as tall as the sheets in Figma, on desktop */
	fullHeight?: boolean;
}

// One white sheet of an application
export default function ApplicationCard({
	className,
	hidden,
	fullHeight,
	children,
}: PropsWithChildren<ApplicationCardProps>) {
	return (
		<section
			className={clsx(
				"font-nunito",
				styles.card,
				fullHeight && styles.fullHeight,
				hidden && "hidden",
			)}
		>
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
