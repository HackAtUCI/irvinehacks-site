import {
	MotionValue,
	cubicBezier,
	easeIn,
	easeInOut,
	useTransform,
} from "framer-motion";

export const FINISH_SECONDS = 3;

export const LID_OFF_END = 0.35;
export const DRAIN = [0.1, 0.5];
export const NOZZLE = [0.3, 0.5, 1.45, 1.65];
export const STREAM_IN = [0.5, 0.68];
export const FILL = [0.66, 1.45];
export const STREAM_OUT = [1.3, 1.48];
export const SINKING_TOPPINGS_START = 1.15;
export const LID_ON = [1.5, 1.7];
export const STRAWS_START = 1.8;
export const PRINT = [1.8, 2.7];
export const EDIT = [2.7, 2.9];

const LIFT = 110;
const settle = cubicBezier(0.2, 0.8, 0.3, 1);

export function useLiftAndDrop(
	time: MotionValue<number>,
	dropStart: number,
	dropSeconds = 0.2,
) {
	const landed = dropStart + dropSeconds;
	const y = useTransform(
		time,
		[0, LID_OFF_END, dropStart, landed, landed + 0.09, landed + 0.18],
		[0, -LIFT, -LIFT, 0, -9, 0],
		{ ease: [easeInOut, easeInOut, easeIn, easeInOut, easeIn] },
	);
	const opacity = useTransform(
		time,
		[0, LID_OFF_END, dropStart, dropStart + 0.1],
		[1, 0, 0, 1],
	);
	return { y, opacity };
}

export function useSink(time: MotionValue<number>, start: number) {
	const y = useTransform(
		time,
		[0, 0.3, 0.31, start, start + 0.4],
		[0, 0, -150, -150, 0],
		{ ease: [easeInOut, easeInOut, easeInOut, settle] },
	);
	const opacity = useTransform(
		time,
		[0, 0.25, start, start + 0.1],
		[1, 0, 0, 1],
	);
	return { y, opacity };
}
