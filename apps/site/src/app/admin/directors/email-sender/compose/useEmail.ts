import { SetStateAction, useCallback, useState } from "react";

import {
	EMPTY_EMAIL,
	EmailContent,
	Origin,
	RecipientSpec,
	groupKey,
	normalizeEmail,
} from "./types";

type EmailState = {
	content: EmailContent;
	baseline: EmailContent;
	origin: Origin;
	loadId: number;
};

const NEW: Origin = { kind: "new" };

function recipientKeys(spec: RecipientSpec): string {
	return JSON.stringify(
		[spec.to, spec.cc, spec.bcc].map((items) =>
			items.map((item) =>
				item.type === "address" ? normalizeEmail(item.email) : groupKey(item),
			),
		),
	);
}

function sameContent(a: EmailContent, b: EmailContent): boolean {
	return (
		a.subject_html === b.subject_html &&
		a.body_html === b.body_html &&
		a.include_signature === b.include_signature &&
		recipientKeys(a.recipients) === recipientKeys(b.recipients)
	);
}

/** The email being written, where it came from, and whether it has changed. */
function useEmail() {
	const [state, setState] = useState<EmailState>({
		content: EMPTY_EMAIL,
		baseline: EMPTY_EMAIL,
		origin: NEW,
		loadId: 0,
	});

	const setContent = useCallback(
		(action: SetStateAction<EmailContent>) =>
			setState((prev) => ({
				...prev,
				content: typeof action === "function" ? action(prev.content) : action,
			})),
		[],
	);

	const load = useCallback(
		(
			{ subject_html, body_html, recipients, include_signature }: EmailContent,
			origin: Origin,
		) => {
			const content = {
				subject_html,
				body_html,
				recipients,
				include_signature,
			};
			setState((prev) => ({
				content,
				baseline: content,
				origin,
				loadId: prev.loadId + 1,
			}));
		},
		[],
	);

	const reset = useCallback(() => load(EMPTY_EMAIL, NEW), [load]);

	/**
	 * The editor writes loaded HTML its own way (link attributes, for example).
	 * Taking that as the baseline keeps loading from looking like an edit.
	 */
	const setLoadedHtml = useCallback(
		(html: Partial<Pick<EmailContent, "subject_html" | "body_html">>) =>
			setState((prev) => ({
				...prev,
				content: { ...prev.content, ...html },
				baseline: { ...prev.baseline, ...html },
			})),
		[],
	);

	const markSaved = useCallback(
		(sent: EmailContent, origin: Origin) =>
			setState((prev) => ({ ...prev, baseline: sent, origin })),
		[],
	);

	/** Keep the text but forget the template or draft, once that is deleted. */
	const detach = useCallback(
		(id: string) =>
			setState((prev) =>
				prev.origin.kind !== "new" && prev.origin.id === id
					? { ...prev, origin: NEW }
					: prev,
			),
		[],
	);

	return {
		content: state.content,
		origin: state.origin,
		loadId: state.loadId,
		dirty: !sameContent(state.content, state.baseline),
		setContent,
		load,
		reset,
		setLoadedHtml,
		markSaved,
		detach,
	};
}

export type Email = ReturnType<typeof useEmail>;

export default useEmail;
