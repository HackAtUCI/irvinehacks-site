import { useEffect, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import type { Editor } from "@tiptap/react";

import PreviewPanel from "./PreviewPanel";
import RecipientField from "./RecipientField";
import RecipientLedger, { ledgerTotals } from "./RecipientLedger";
import RichEditor from "./RichEditor";
import styles from "./composer.module.scss";
import { geistMono, geistSans } from "./fonts";
import { buildLedger } from "./ledger";
import {
	ComposeDraft,
	GroupPreview,
	RecipientItem,
	RecipientSpec,
	normalizeEmail,
} from "./types";
import useComposePreview from "./useComposePreview";
import useSignature from "./useSignature";

type Field = keyof RecipientSpec;

function Composer() {
	const [spec, setSpec] = useState<RecipientSpec>({
		to: [],
		cc: [],
		bcc: [],
	});
	const [previews, setPreviews] = useState<Record<string, GroupPreview>>({});
	const [showCcBcc, setShowCcBcc] = useState(false);
	const [subjectHtml, setSubjectHtml] = useState("");
	const [bodyHtml, setBodyHtml] = useState("");
	const [previewOpen, setPreviewOpen] = useState(false);
	const [previewEmail, setPreviewEmail] = useState<string | null>(null);
	const [includeSignature, setIncludeSignature] = useState(true);
	const signature = useSignature();

	const setField = (field: Field) => (items: RecipientItem[]) =>
		setSpec((prev) => ({ ...prev, [field]: items }));

	const onPreviewLoaded = (key: string, preview: GroupPreview) =>
		setPreviews((prev) => ({ ...prev, [key]: preview }));

	const typedTo = useMemo(() => {
		const set = new Set<string>();
		for (const item of spec.to) {
			if (item.type === "address") {
				set.add(normalizeEmail(item.email));
			}
		}
		return set;
	}, [spec.to]);

	const ledger = useMemo(() => buildLedger(spec, previews), [spec, previews]);

	const draft: ComposeDraft = useMemo(
		() => ({
			subject_html: subjectHtml,
			body_html: bodyHtml,
			recipients: spec,
			include_signature: includeSignature,
			preview_email: previewEmail ?? undefined,
		}),
		[subjectHtml, bodyHtml, spec, includeSignature, previewEmail],
	);

	const { preview, pending, error, retry } = useComposePreview(draft);
	const totals = ledgerTotals(ledger, preview, pending || error);

	// Like Gmail: Cc/Bcc close again when you click or tab away from them while
	// they hold nothing, including half-typed text still in an input.
	const ccBccRef = useRef<HTMLDivElement>(null);
	const ccBccEmpty = useRef(true);
	ccBccEmpty.current = spec.cc.length === 0 && spec.bcc.length === 0;
	useEffect(() => {
		if (!showCcBcc) return undefined;
		const onLeave = (event: Event) => {
			const wrap = ccBccRef.current;
			if (!wrap || wrap.contains(event.target as Node)) return;
			const typing = Array.from(wrap.querySelectorAll("input")).some(
				(input) => input.value.trim() !== "",
			);
			if (ccBccEmpty.current && !typing) setShowCcBcc(false);
		};
		document.addEventListener("pointerdown", onLeave);
		document.addEventListener("focusin", onLeave);
		return () => {
			document.removeEventListener("pointerdown", onLeave);
			document.removeEventListener("focusin", onLeave);
		};
	}, [showCcBcc]);

	const lastEditor = useRef<Editor | null>(null);
	const rememberEditor = (editor: Editor) => {
		lastEditor.current = editor;
	};

	return (
		<div
			className={clsx(
				styles.composerRoot,
				geistSans.variable,
				geistMono.variable,
			)}
		>
			<div className={styles.composerLayout}>
				<div className={styles.sheetColumn}>
					<div className={styles.sheet}>
						<RecipientField
							label="To"
							items={spec.to}
							onChange={setField("to")}
							previews={previews}
							onPreviewLoaded={onPreviewLoaded}
							typedTo={typedTo}
							trailing={
								!showCcBcc && (
									<button
										type="button"
										className={styles.buttonGhost}
										onClick={() => {
											setShowCcBcc(true);
										}}
									>
										Cc Bcc
									</button>
								)
							}
						/>
						{showCcBcc && (
							<div ref={ccBccRef}>
								<RecipientField
									autoFocus
									label="Cc"
									items={spec.cc}
									onChange={setField("cc")}
									previews={previews}
									onPreviewLoaded={onPreviewLoaded}
									typedTo={typedTo}
								/>
								<RecipientField
									label="Bcc"
									items={spec.bcc}
									onChange={setField("bcc")}
									previews={previews}
									onPreviewLoaded={onPreviewLoaded}
									typedTo={typedTo}
								/>
							</div>
						)}
						<div className={styles.subjectRow}>
							<span className={styles.rowLabel} aria-hidden>
								Subject
							</span>
							<div className={styles.rowBody}>
								<RichEditor
									value={subjectHtml}
									onChange={setSubjectHtml}
									singleLine
									ariaLabel="Subject"
									onFocusEditor={rememberEditor}
								/>
							</div>
						</div>
						<div className={styles.bodyRow}>
							<RichEditor
								value={bodyHtml}
								onChange={setBodyHtml}
								ariaLabel="Email body"
								onFocusEditor={rememberEditor}
								getInsertTarget={() => lastEditor.current}
							/>
						</div>
						<div className={styles.signatureRow}>
							{includeSignature && signature.length > 0 && (
								<p className={styles.signatureText} aria-label="Signature">
									{signature.join("\n")}
								</p>
							)}
							<label className={styles.checkboxLabel}>
								<input
									type="checkbox"
									checked={includeSignature}
									onChange={(event) => setIncludeSignature(event.target.checked)}
								/>
								Include signature
							</label>
						</div>
						<div className={styles.footer}>
							<div className={styles.footerActions}>
								<button
									type="button"
									className={styles.buttonPrimary}
									disabled
									title="Sending isn't available yet"
								>
									{totals.people > 0
										? `Send to ${totals.people} ${
												totals.people === 1 ? "person" : "people"
										  }`
										: "Send"}
								</button>
								<button
									type="button"
									className={styles.buttonSecondary}
									aria-disabled={totals.total === 0}
									title={
										totals.total === 0 ? "Add recipient to see preview" : undefined
									}
									onClick={() => totals.total > 0 && setPreviewOpen(true)}
								>
									Preview as recipient
								</button>
							</div>
						</div>
					</div>
				</div>
				<RecipientLedger
					ledger={ledger}
					spec={spec}
					previews={previews}
					preview={preview}
					pending={pending}
					error={error}
					onRetry={retry}
				/>
			</div>

			<PreviewPanel
				open={previewOpen}
				onClose={() => setPreviewOpen(false)}
				preview={preview}
				pending={pending}
				error={error}
				onRetry={retry}
				recipients={ledger.recipients}
				selectedEmail={previewEmail}
				onSelectEmail={setPreviewEmail}
			/>
		</div>
	);
}

export default Composer;
