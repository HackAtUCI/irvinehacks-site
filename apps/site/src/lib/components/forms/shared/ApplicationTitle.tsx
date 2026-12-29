import { PropsWithChildren } from "react";

export default function ApplicationTitle({ children }: PropsWithChildren) {
	return (
		<h1 className="m-0 text-center text-[50px] font-bold leading-[1.364] max-sm:text-[32px]">
			{children}
		</h1>
	);
}
