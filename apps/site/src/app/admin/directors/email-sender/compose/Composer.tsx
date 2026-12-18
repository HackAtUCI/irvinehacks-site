import { useEffect, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import type { Editor } from "@tiptap/react";

import PreviewPanel from "./PreviewPanel";
import RecipientField from "./RecipientField";
import RecipientLedger, {
	decisionWarnings,
	ledgerTotals,
} from "./RecipientLedger";
import RichEditor from "./RichEditor";
import SaveTemplateControls from "./SaveTemplateControls";
import SendDialog from "./SendDialog";
import TemplatesMenu from "./TemplatesMenu";
import styles from "./composer.module.scss";
import { geistMono, geistSans } from "./fonts";
import { buildLedger } from "./ledger";
import {
	ComposeDraft,
	RecipientItem,
	RecipientSpec,
	isBlankHtml,
	normalizeEmail,
	subjectText,
} from "./types";
import useComposePreview from "./useComposePreview";
import { Email } from "./useEmail";
import useGroupPreviews from "./useGroupPreviews";
import useSend from "./useSend";
import useSignature from "./useSignature";

type Field = keyof RecipientSpec;

interface ComposerProps {
	email: Email;
	onLoad: Email["load"];
}

function Composer({ email, onLoad }: ComposerProps) {
	const { content, setContent, setLoadedHtml, loadId } = email;
	const spec = content.recipients;
	const groups = useGroupPreviews(spec, loadId);
	const { previews, onPreviewLoaded } = groups;
	const [showCcBcc, setShowCcBcc] = useState(false);
	// Cc takes focus when the rows are opened by hand, not by loading an email.
	const [focusCcFor, setFocusCcFor] = useState<number | null>(null);
	const [previewOpen, setPreviewOpen] = useState(false);
	const [previewEmail, setPreviewEmail] = useState<string | null>(null);
	const signature = useSignature();
	const send = useSend();
	const [sendOpen, setSendOpen] = useState(false);
	const [sender, setSender] = useState("");
	const [shownPhase, setShownPhase] = useState(send.phase);
	if (shownPhase !== send.phase) {
		setShownPhase(send.phase);
		if (send.phase === "paused") setSendOpen(true);
	}

	const setField = (field: Field) => (items: RecipientItem[]) =>
		setContent((prev) => ({
			...prev,
			recipients: { ...prev.recipients, [field]: items },
		}));

	const [shownLoad, setShownLoad] = useState(loadId);
	if (shownLoad !== loadId) {
		setShownLoad(loadId);
		setPreviewEmail(null);
		setShowCcBcc(spec.cc.length > 0 || spec.bcc.length > 0);
	}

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
			...content,
			preview_email: previewEmail ?? undefined,
		}),
		[content, previewEmail],
	);

	const { preview, pending, error, retry } = useComposePreview(draft);
	const totals = ledgerTotals(ledger, preview, pending || error);

	// An uncounted group's people aren't in the ledger, but the sample may be one.
	const sampleTo = preview?.sample?.to;
	const previewPeople = useMemo(() => {
		const { recipients, uncounted } = ledger;
		if (!uncounted || !sampleTo) return recipients;
		const address = normalizeEmail(sampleTo);
		return recipients.some((person) => person.email === address)
			? recipients
			: [{ name: "", email: address }, ...recipients];
	}, [ledger, sampleTo]);

	let previewBlocked: string | undefined;
	if (spec.to.length + spec.cc.length + spec.bcc.length === 0) {
		previewBlocked = "Add recipient to see preview";
	} else if (totals.total === 0) {
		previewBlocked = "Nobody is in these groups yet";
	} else if (totals.total === null) {
		previewBlocked = pending
			? "Counting recipients…"
			: "Couldn't count the recipients";
	}

	let sendBlocked: string | undefined;
	if (isBlankHtml(content.subject_html)) {
		sendBlocked = "Add a subject first";
	} else if (spec.to.length === 0) {
		sendBlocked = "Add someone to the To field first";
	} else {
		sendBlocked = previewBlocked;
	}

	const retryCount = () => {
		if (error) retry();
		groups.retry();
	};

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
							key={`to-${loadId}`}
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
											setFocusCcFor(loadId);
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
									key={`cc-${loadId}`}
									autoFocus={focusCcFor === loadId}
									label="Cc"
									items={spec.cc}
									onChange={setField("cc")}
									previews={previews}
									onPreviewLoaded={onPreviewLoaded}
									typedTo={typedTo}
								/>
								<RecipientField
									key={`bcc-${loadId}`}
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
									value={content.subject_html}
									onChange={(html) =>
										setContent((prev) => ({ ...prev, subject_html: html }))
									}
									onLoaded={(html) => setLoadedHtml({ subject_html: html })}
									singleLine
									ariaLabel="Subject"
									onFocusEditor={rememberEditor}
								/>
							</div>
						</div>
						<div className={styles.bodyRow}>
							<RichEditor
								value={content.body_html}
								onChange={(html) =>
									setContent((prev) => ({ ...prev, body_html: html }))
								}
								onLoaded={(html) => setLoadedHtml({ body_html: html })}
								ariaLabel="Email body"
								onFocusEditor={rememberEditor}
								getInsertTarget={() => lastEditor.current}
								toolbarExtra={
									<TemplatesMenu onLoad={onLoad} onDeleted={email.detach} />
								}
							/>
						</div>
						<div className={styles.signatureRow}>
							{content.include_signature && signature.length > 0 && (
								<p className={styles.signatureText} aria-label="Signature">
									{signature.join("\n")}
								</p>
							)}
							<label className={styles.checkboxLabel}>
								<input
									type="checkbox"
									checked={content.include_signature}
									onChange={(event) => {
										const { checked } = event.target;
										setContent((prev) => ({
											...prev,
											include_signature: checked,
										}));
									}}
								/>
								Include signature
							</label>
						</div>
						<div className={styles.footer}>
							<div className={styles.footerActions}>
								<button
									type="button"
									className={styles.buttonPrimary}
									aria-disabled={!!sendBlocked}
									title={sendBlocked}
									onClick={() => !sendBlocked && setSendOpen(true)}
								>
									{totals.people
										? `Send to ${totals.people} ${
												totals.people === 1 ? "person" : "people"
										  }`
										: "Send"}
								</button>
								<button
									type="button"
									className={styles.buttonSecondary}
									aria-disabled={!!previewBlocked}
									title={previewBlocked}
									onClick={() => !previewBlocked && setPreviewOpen(true)}
								>
									Preview as recipient
								</button>
							</div>
							<SaveTemplateControls email={email} />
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
					groupError={groups.error}
					onRetry={retryCount}
				/>
			</div>

			<PreviewPanel
				open={previewOpen}
				onClose={() => setPreviewOpen(false)}
				preview={preview}
				pending={pending}
				error={error}
				onRetry={retry}
				recipients={previewPeople}
				incomplete={ledger.uncounted}
				selectedEmail={previewEmail}
				onSelectEmail={setPreviewEmail}
			/>

			<SendDialog
				open={sendOpen}
				onClose={() => setSendOpen(false)}
				content={content}
				templateId={email.origin.kind === "template" ? email.origin.id : null}
				subject={sendOpen ? subjectText(content.subject_html) : ""}
				copies={totals.copies}
				blankFields={preview?.blank_fields ?? {}}
				decisionWarnings={decisionWarnings(spec, previews).map((w) => w.text)}
				send={send}
				sender={sender}
				onSenderChange={setSender}
			/>
		</div>
	);
}

export default Composer;
