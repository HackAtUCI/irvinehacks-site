import axios from "axios";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSWRConfig } from "swr";

import { BatchResult, SendCreated, SendRequest, SendStatus } from "./types";

const BASE = "/api/director/compose/sends";
export const SENDS_URL = BASE;
// The send this browser started and hasn't seen finish, to pick up after a reload.
const ACTIVE_KEY = "compose.activeSend";

export type SendPhase = "idle" | "starting" | "sending" | "paused" | "done";

type Progress = {
	id: string;
	subject: string;
	total: number;
	sentCount: number;
	failed: string[];
	skipped: number;
};

const wait = (ms: number) =>
	new Promise((resolve) => {
		window.setTimeout(resolve, ms);
	});

function statusOf(err: unknown): number | undefined {
	return axios.isAxiosError(err) ? err.response?.status : undefined;
}

function detailOf(err: unknown): string | undefined {
	if (!axios.isAxiosError(err)) return undefined;
	const detail = err.response?.data?.detail;
	return typeof detail === "string" ? detail : undefined;
}

/** Sends an email batch by batch, and resumes one that a reload interrupted. */
function useSend() {
	const { mutate } = useSWRConfig();
	const [phase, setPhase] = useState<SendPhase>("idle");
	const [progress, setProgress] = useState<Progress | null>(null);
	const [error, setError] = useState("");
	const running = useRef(false);
	const mounted = useRef(true);

	useEffect(() => {
		mounted.current = true;
		return () => {
			mounted.current = false;
		};
	}, []);

	const refreshSent = useCallback(() => void mutate(SENDS_URL), [mutate]);

	const loop = useCallback(
		async (id: string) => {
			if (running.current) return;
			running.current = true;
			setPhase("sending");
			setError("");
			try {
				while (mounted.current) {
					let result: BatchResult;
					try {
						// eslint-disable-next-line no-await-in-loop
						result = (await axios.post<BatchResult>(`${BASE}/${id}/batch`))
							.data;
					} catch (err) {
						// eslint-disable-next-line no-await-in-loop
						if (statusOf(err) === 409) await wait(1500);
						else throw err;
						continue;
					}
					setProgress(
						(prev) =>
							prev && {
								...prev,
								sentCount: result.sent_count,
								failed: result.failed,
							},
					);
					if (result.complete) {
						window.localStorage.removeItem(ACTIVE_KEY);
						setPhase("done");
						refreshSent();
						return;
					}
				}
			} catch (err) {
				if (statusOf(err) === 502) {
					setError("Some emails in the last batch didn't send.");
				} else {
					setError("Sending stopped because the connection dropped.");
				}
				// Pick up the failed people and the real count.
				try {
					const { data } = await axios.get<SendStatus>(`${BASE}/${id}`);
					setProgress(
						(prev) =>
							prev && {
								...prev,
								sentCount: data.sent_count,
								failed: data.failed,
							},
					);
				} catch {
					// Keep the last count we had.
				}
				setPhase("paused");
				refreshSent();
			} finally {
				running.current = false;
			}
		},
		[refreshSent],
	);

	const start = async (request: SendRequest, subject: string) => {
		setPhase("starting");
		setError("");
		try {
			const { data } = await axios.post<SendCreated>(BASE, request);
			window.localStorage.setItem(ACTIVE_KEY, data.send_id);
			setProgress({
				id: data.send_id,
				subject,
				total: data.total,
				sentCount: 0,
				failed: [],
				skipped: data.skipped,
			});
			refreshSent();
			await loop(data.send_id);
		} catch (err) {
			setPhase("idle");
			setError(detailOf(err) ?? "Couldn't start sending. Try again.");
		}
	};

	const resume = () => {
		if (progress) void loop(progress.id);
	};

	const reset = () => {
		setPhase("idle");
		setProgress(null);
		setError("");
	};

	// A send this browser left unfinished waits to be continued.
	useEffect(() => {
		const id = window.localStorage.getItem(ACTIVE_KEY);
		if (!id) return;
		axios
			.get<SendStatus>(`${BASE}/${id}`)
			.then(({ data }) => {
				if (data.complete) {
					window.localStorage.removeItem(ACTIVE_KEY);
					return;
				}
				setProgress({
					id,
					subject: data.subject,
					total: data.total,
					sentCount: data.sent_count,
					failed: data.failed,
					skipped: 0,
				});
				setError("This email was still sending when the page closed.");
				setPhase("paused");
			})
			.catch((err) => {
				if (statusOf(err) === 404) window.localStorage.removeItem(ACTIVE_KEY);
			});
	}, []);

	return { phase, progress, error, start, resume, reset };
}

export type Send = ReturnType<typeof useSend>;

export default useSend;
