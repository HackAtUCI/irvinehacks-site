"use client";

import {
	ReactNode,
	createContext,
	useContext,
	useEffect,
	useRef,
	useState,
} from "react";
import clsx from "clsx";

interface ScreenContextValue {
	isCurrent: boolean;
	isLast: boolean;
	goNext: () => void;
}

const ScreenContext = createContext<ScreenContextValue>({
	isCurrent: true,
	isLast: true,
	goNext: () => {},
});

export function useApplicationScreen() {
	return useContext(ScreenContext);
}

type FormField = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

// Shows one screen of an application at a time. Every screen stays mounted so
// that its answers are part of the form when the last one submits.
export default function ApplicationScreens({
	screens,
}: {
	screens: ReactNode[];
}) {
	const [current, setCurrent] = useState(0);
	const currentRef = useRef<HTMLDivElement>(null);
	const shouldFocus = useRef(false);

	useEffect(() => {
		if (!shouldFocus.current) return;
		shouldFocus.current = false;
		window.scrollTo({ top: 0, behavior: "instant" });
		currentRef.current?.focus({ preventScroll: true });
	}, [current]);

	const goNext = () => {
		// The browser can't point at an invalid field once its screen is hidden,
		// so each screen has to be valid before moving on
		const fields =
			currentRef.current?.querySelectorAll<FormField>(
				"input, select, textarea",
			) ?? [];
		for (const field of Array.from(fields)) {
			if (!field.reportValidity()) return;
		}

		shouldFocus.current = true;
		setCurrent(current + 1);
	};

	return (
		<>
			{screens.map((screen, i) => (
				<ScreenContext.Provider
					key={i}
					value={{
						isCurrent: i === current,
						isLast: i === screens.length - 1,
						goNext,
					}}
				>
					<div
						ref={i === current ? currentRef : undefined}
						tabIndex={-1}
						className={clsx(
							"w-full flex-col items-center gap-[inherit] outline-none",
							i === current ? "flex" : "hidden",
						)}
					>
						{screen}
					</div>
				</ScreenContext.Provider>
			))}
		</>
	);
}
