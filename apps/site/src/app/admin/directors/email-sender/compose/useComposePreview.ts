import axios from "axios";

import { useEffect, useState } from "react";

import { ComposeDraft, ComposePreview } from "./types";

const DEBOUNCE_MS = 500;

const EMPTY: ComposePreview = {
	total: 0,
	cc: [],
	bcc: [],
	blank_fields: {},
	sample: null,
};

function useComposePreview(draft: ComposeDraft) {
	const [preview, setPreview] = useState<ComposePreview | null>(null);
	const [pending, setPending] = useState(false);
	const [error, setError] = useState(false);
	const [attempt, setAttempt] = useState(0);

	const body = JSON.stringify(draft);
	const isEmpty =
		draft.recipients.to.length +
			draft.recipients.cc.length +
			draft.recipients.bcc.length ===
		0;

	useEffect(() => {
		if (isEmpty) {
			setPreview(EMPTY);
			setPending(false);
			setError(false);
			return undefined;
		}
		setPending(true);
		const controller = new AbortController();
		const timer = window.setTimeout(() => {
			axios
				.post<ComposePreview>(
					"/api/director/compose/preview",
					JSON.parse(body),
					{ signal: controller.signal },
				)
				.then((res) => {
					setPreview(res.data);
					setError(false);
					setPending(false);
				})
				.catch((err) => {
					if (axios.isCancel(err)) return;
					setError(true);
					setPending(false);
				});
		}, DEBOUNCE_MS);
		return () => {
			window.clearTimeout(timer);
			controller.abort();
		};
	}, [body, isEmpty, attempt]);

	return {
		preview,
		pending,
		error,
		retry: () => setAttempt((n) => n + 1),
	};
}

export default useComposePreview;
