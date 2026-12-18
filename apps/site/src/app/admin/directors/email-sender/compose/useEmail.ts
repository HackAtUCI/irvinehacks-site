import { SetStateAction, useCallback, useState } from "react";

import {
	EMPTY_EMAIL,
	EmailContent,
	Origin,
	RecipientSpec,
	groupKey,
	isBlankHtml,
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

/** Whether there is no writing and nobody to send to. */
function isEmpty({ subject_html, body_html, recipients }: EmailContent) {
	const { to, cc, bcc } = recipients;
	return (
		isBlankHtml(subject_html) &&
		isBlankHtml(body_html) &&
		to.length + cc.length + bcc.length === 0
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
	/** What to do once the director saves this email as a template. */
	const [afterSave, setAfterSave] = useState<(() => void) | null>(null);
	const saveFirst = useCallback(
		(after: () => void) => setAfterSave(() => after),
		[],
	);
	const clearAfterSave = useCallback(() => setAfterSave(null), []);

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

	/**
	 * Keep the text but forget the template, once that is deleted. Nothing else
	 * holds the text now, so all of it counts as unsaved.
	 */
	const detach = useCallback(
		(id: string) =>
			setState((prev) =>
				prev.origin.kind !== "new" && prev.origin.id === id
					? { ...prev, baseline: EMPTY_EMAIL, origin: NEW }
					: prev,
			),
		[],
	);

	const dirty = !sameContent(state.content, state.baseline);

	return {
		content: state.content,
		origin: state.origin,
		loadId: state.loadId,
		dirty,
		/** Whether replacing this email would lose any writing. */
		unsaved: dirty && !isEmpty(state.content),
		setContent,
		load,
		reset,
		setLoadedHtml,
		markSaved,
		detach,
		afterSave,
		saveFirst,
		clearAfterSave,
	};
}

export type Email = ReturnType<typeof useEmail>;

export default useEmail;
