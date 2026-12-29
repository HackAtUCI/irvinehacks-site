import { PropsWithChildren } from "react";
import clsx from "clsx";

// TODO: replace with ApplicationCard once application-layout merges.
// Until then this overflows the narrower form so the slurpee builder has Figma's 935px.
export default function PlaceholderCard({
	title,
	hidden,
	children,
}: PropsWithChildren<{ title: string; hidden?: boolean }>) {
	return (
		<section
			className={clsx(
				"flex w-11/12 flex-col gap-5 lg:w-[935px]",
				hidden && "hidden",
			)}
		>
			<p className="m-0 text-4xl font-bold max-[700px]:text-3xl">{title}</p>
			{children}
		</section>
	);
}
