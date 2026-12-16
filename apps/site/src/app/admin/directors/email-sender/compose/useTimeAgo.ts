import dayjs from "dayjs";

import { useEffect, useState } from "react";

const MINUTE = 60_000;

/** "just now", "2 min ago", "3 hr ago", "yesterday", then a date. */
function timeAgo(time: string): string {
	const now = dayjs();
	const then = dayjs(time);
	const minutes = now.diff(then, "minute");
	if (minutes < 1) return "just now";
	if (minutes < 60) return `${minutes} min ago`;

	const days = now.startOf("day").diff(then.startOf("day"), "day");
	if (days === 0) return `${Math.floor(minutes / 60)} hr ago`;
	if (days === 1) return "yesterday";
	return then.format(then.year() === now.year() ? "MMM D" : "MMM D, YYYY");
}

/** Formats times as "2 min ago", and keeps them current. */
function useTimeAgo() {
	const [, setTick] = useState(0);

	useEffect(() => {
		const timer = setInterval(() => setTick((tick) => tick + 1), MINUTE / 2);
		return () => clearInterval(timer);
	}, []);

	return timeAgo;
}

export default useTimeAgo;
