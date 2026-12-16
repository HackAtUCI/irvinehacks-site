import { useId, useRef } from "react";
import {
	AlertTriangle,
	ChevronDown,
	ChevronLeft,
	ChevronRight,
	Copy,
} from "lucide-react";

import Dialog from "./Dialog";
import styles from "./composer.module.scss";
import {
	ComposePreview,
	PersonSummary,
	fieldLabel,
	normalizeEmail,
} from "./types";

interface PreviewPanelProps {
	open: boolean;
	onClose: () => void;
	preview: ComposePreview | null;
	pending: boolean;
	error: boolean;
	onRetry: () => void;
	recipients: PersonSummary[];
	/** Some group isn't counted, so `recipients` is missing people. */
	incomplete: boolean;
	selectedEmail: string | null;
	onSelectEmail: (email: string) => void;
}

const FRAME_STYLE = `<style>
html{color-scheme:light}
body{margin:0;padding:18px 20px 20px;font:15px/1.6 system-ui,-apple-system,"Segoe UI",sans-serif;color:#131A2E;overflow-wrap:anywhere}
p{margin:0 0 12px}p:last-child{margin-bottom:0}
ul,ol{margin:0 0 12px;padding-left:24px}
blockquote{margin:0 0 12px;padding-left:12px;border-left:3px solid #E3E7F1;color:#465070}
a{color:#4447DB;text-underline-offset:2px}
</style>`;

export function blankFieldMessage(field: string, count: number): string {
	const label = fieldLabel(field) ?? field;
	return `${count} ${
		count === 1 ? "recipient has" : "recipients have"
	} no ${label}. That field will be blank in their email.`;
}

function PreviewPanel({
	open,
	onClose,
	preview,
	pending,
	error,
	onRetry,
	recipients,
	incomplete,
	selectedEmail,
	onSelectEmail,
}: PreviewPanelProps) {
	const frameRef = useRef<HTMLIFrameElement>(null);
	const selectId = useId();
	const sample = preview?.sample ?? null;
	const current = normalizeEmail(selectedEmail ?? sample?.to ?? "");
	const index = Math.max(
		0,
		recipients.findIndex((r) => r.email === current),
	);

	const step = (delta: number) => {
		const next = recipients[index + delta];
		if (next) onSelectEmail(next.email);
	};

	const fitFrame = () => {
		const doc = frameRef.current?.contentDocument;
		if (frameRef.current && doc) {
			frameRef.current.style.height = `${doc.documentElement.scrollHeight}px`;
		}
	};

	const copies = [
		...(preview?.cc ?? []).map((email) => `${email} (Cc)`),
		...(preview?.bcc ?? []).map((email) => `${email} (Bcc)`),
	];
	const blanks = Object.entries(preview?.blank_fields ?? {});

	return (
		<Dialog
			open={open}
			onClose={onClose}
			title="Preview as recipient"
			width={720}
			footer={
				<>
					{pending && <span className={styles.meta}>Updating…</span>}
					<span className={styles.spacer} />
					<button
						type="button"
						className={styles.buttonSecondary}
						onClick={onClose}
					>
						Back to editing
					</button>
				</>
			}
		>
			{recipients.length === 0 ? (
				<p className={styles.emptyState}>
					Add a person or group to To, Cc or Bcc to see their email here.
				</p>
			) : (
				<div className={styles.previewPicker}>
					<div className={styles.formField}>
						<label htmlFor={selectId} className={styles.formLabel}>
							Recipient
						</label>
						<div className={styles.nativeSelect}>
							<select
								id={selectId}
								value={recipients[index]?.email ?? ""}
								onChange={(event) => onSelectEmail(event.target.value)}
							>
								{recipients.map((person) => (
									<option key={person.email} value={person.email}>
										{person.name
											? `${person.name} · ${person.email}`
											: person.email}
									</option>
								))}
							</select>
							<ChevronDown
								size={16}
								aria-hidden
								className={styles.selectChevron}
							/>
						</div>
					</div>
					<div className={styles.stepper}>
						<button
							type="button"
							className={styles.stepButton}
							aria-label="Previous recipient"
							disabled={index === 0}
							onClick={() => step(-1)}
						>
							<ChevronLeft size={16} aria-hidden />
						</button>
						<span className={styles.stepCount}>
							{index + 1} of {incomplete ? "—" : recipients.length}
						</span>
						<button
							type="button"
							className={styles.stepButton}
							aria-label="Next recipient"
							disabled={index >= recipients.length - 1}
							onClick={() => step(1)}
						>
							<ChevronRight size={16} aria-hidden />
						</button>
					</div>
				</div>
			)}

			{incomplete && (
				<p className={styles.meta}>
					Some people aren&apos;t listed, because a group hasn&apos;t been
					counted.
				</p>
			)}

			{error && (
				<div className={styles.noticeError} role="alert">
					<p>Couldn&apos;t render the preview.</p>
					<button
						type="button"
						className={styles.buttonGhost}
						onClick={onRetry}
					>
						Try again
					</button>
				</div>
			)}

			{sample && (
				<div className={styles.rendered} aria-busy={pending}>
					<dl className={styles.renderedHead}>
						<dt>To</dt>
						<dd>{sample.to}</dd>
						<dt>Subject</dt>
						<dd className={styles.renderedSubject}>
							{sample.subject || (
								<span className={styles.meta}>No subject yet</span>
							)}
						</dd>
					</dl>
					<iframe
						ref={frameRef}
						title={`Email body for ${sample.to}`}
						className={styles.renderedFrame}
						sandbox="allow-same-origin"
						srcDoc={`<!doctype html><meta charset="utf-8">${FRAME_STYLE}${sample.html}`}
						onLoad={fitFrame}
					/>
				</div>
			)}

			{copies.length > 0 && (
				<div className={styles.noticeIndigo}>
					<Copy size={16} aria-hidden className={styles.noticeIcon} />
					<p>
						{copies.join(", ")} {copies.length === 1 ? "gets" : "each get"} one
						separate copy, with fields shown as placeholders like{" "}
						{"{First name}"}.
					</p>
				</div>
			)}

			{blanks.map(([field, count]) => (
				<div key={field} className={styles.noticeNeutral}>
					<AlertTriangle size={16} aria-hidden className={styles.noticeIcon} />
					<p>{blankFieldMessage(field, count)}</p>
				</div>
			))}
		</Dialog>
	);
}

export default PreviewPanel;
