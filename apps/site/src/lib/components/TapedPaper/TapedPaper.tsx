import { ReactNode } from "react";

/**
 * Tape placement presets taken from the Figma About section.
 * Each tape strip is centered on a point near a paper corner and rotated.
 * - "poster": "We're Hiring" poster (80×26 strips, ±40°)
 * - "card": "What is IrvineHacks?" card (70×23 strips, ±42.25° with a slight skew)
 */
const TAPE_PRESETS = {
	poster: {
		size: "h-[26px] w-[80px]",
		corners: [
			"left-[22px] top-[7px] -translate-x-1/2 -translate-y-1/2 -rotate-[40deg]",
			"right-[22px] top-[7px] translate-x-1/2 -translate-y-1/2 rotate-[40deg]",
			"bottom-[7px] left-[22px] -translate-x-1/2 translate-y-1/2 rotate-[40deg]",
			"bottom-[7px] right-[22px] translate-x-1/2 translate-y-1/2 -rotate-[40deg]",
		],
	},
	card: {
		size: "h-[23px] w-[70px]",
		corners: [
			"left-[13px] top-[12px] -translate-x-1/2 -translate-y-1/2 -rotate-[42.24deg] -skew-x-[4.45deg]",
			"right-[15px] top-[12px] translate-x-1/2 -translate-y-1/2 rotate-[42.25deg] skew-x-[4.46deg]",
			"bottom-[15px] left-[13px] -translate-x-1/2 translate-y-1/2 rotate-[42.25deg] skew-x-[4.46deg]",
			"bottom-[15px] right-[15px] translate-x-1/2 translate-y-1/2 -rotate-[42.25deg] -skew-x-[4.46deg]",
		],
	},
} as const;

interface TapedPaperProps {
	children: ReactNode;
	/** Tape layout preset */
	variant: keyof typeof TAPE_PRESETS;
	/** Sizing, padding, rotation and shadow for the paper */
	className?: string;
}

export default function TapedPaper({
	children,
	variant,
	className = "",
}: TapedPaperProps) {
	const { size, corners } = TAPE_PRESETS[variant];

	return (
		<div className={`relative bg-coupon-bg ${className}`}>
			{children}
			{corners.map((corner) => (
				<div
					key={corner}
					aria-hidden="true"
					className={`pointer-events-none absolute bg-tape-gray ${size} ${corner}`}
				/>
			))}
		</div>
	);
}
