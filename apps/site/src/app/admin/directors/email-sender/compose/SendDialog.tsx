import axios from "axios";
import { useEffect, useId, useState } from "react";
import useSWR from "swr";
import { AlertTriangle, ChevronDown } from "lucide-react";

import Dialog from "./Dialog";
import styles from "./composer.module.scss";
import {
	EmailContent,
	SendEstimate,
	SenderOptions,
	fieldLabel,
	isBlankHtml,
	unfilledBrackets,
} from "./types";
import { Send } from "./useSend";

const SENDERS_URL = "/api/director/compose/senders";
const fetcher = async (url: string) =>
	(await axios.get<SenderOptions>(url)).data;

const people = (count: number) =>
	`${count} ${count === 1 ? "person" : "people"}`;

interface SendDialogProps {
	open: boolean;
	onClose: () => void;
	content: EmailContent;
	templateId: string | null;
	subject: string;
	copies: number;
	blankFields: Record<string, number>;
	/** Groups picked by decision, which isn't released yet. */
	decisionWarnings: string[];
	send: Send;
	/** Kept between sends, so a director picks it once. */
	sender: string;
	onSenderChange: (sender: string) => void;
}

function SendDialog({
	open,
	onClose,
	content,
	templateId,
	subject,
	copies,
	blankFields,
	decisionWarnings,
	send,
	sender,
	onSenderChange,
}: SendDialogProps) {
	const senderId = useId();
	const { data: options, error: optionsError } = useSWR<SenderOptions>(
		open ? SENDERS_URL : null,
		fetcher,
	);
	const [estimate, setEstimate] = useState<SendEstimate | null>(null);
	const [estimateError, setEstimateError] = useState(false);
	const [skip, setSkip] = useState(true);
	const confirming = send.phase === "idle" || send.phase === "starting";

	// Count who already got this template each time the dialog opens.
	useEffect(() => {
		if (!open || !confirming) return undefined;
		setEstimate(null);
		setEstimateError(false);
		setSkip(true);
		const controller = new AbortController();
		axios
			.post<SendEstimate>(
				"/api/director/compose/sends/estimate",
				{
					...content,
					sender: "",
					template_id: templateId,
					skip_received: false,
				},
				{ signal: controller.signal },
			)
			.then((res) => setEstimate(res.data))
			.catch((err) => {
				if (!axios.isCancel(err)) setEstimateError(true);
			});
		return () => controller.abort();
		// Only on open: the email can't change while the dialog covers it.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [open]);

	const busy = send.phase === "starting" || send.phase === "sending";
	const close = () => {
		if (busy) return;
		// A paused send stays, so the Send button can reopen it to continue.
		if (send.phase === "done") send.reset();
		onClose();
	};

	if (!confirming) {
		return <ProgressView open={open} send={send} onClose={close} />;
	}

	const already = estimate?.already_received ?? 0;
	const total = estimate ? estimate.total - (skip ? already : 0) : null;
	const brackets = unfilledBrackets(content.subject_html, content.body_html);
	const blanks = Object.entries(blankFields).filter(([, count]) => count > 0);
	const chosen = options?.senders.find((option) => option.key === sender);
	const canSend =
		!!chosen && total !== null && total > 0 && send.phase === "idle";

	const confirm = () => {
		if (!canSend) return;
		void send.start(
			{
				...content,
				sender,
				template_id: templateId,
				skip_received: skip,
			},
			subject,
		);
	};

	return (
		<Dialog
			open={open}
			onClose={close}
			title="Send this email?"
			subtitle={subject || "No subject"}
			width={520}
			footer={
				<>
					<span className={styles.spacer} />
					<button
						type="button"
						className={styles.buttonSecondary}
						aria-disabled={busy}
						onClick={close}
					>
						Cancel
					</button>
					<button
						type="button"
						className={styles.buttonPrimary}
						aria-disabled={!canSend}
						title={chosen ? undefined : "Choose who it's from first"}
						onClick={confirm}
					>
						{send.phase === "starting"
							? "Starting…"
							: total === null
							  ? "Send"
							  : `Send to ${people(total)}`}
					</button>
				</>
			}
		>
			<div className={styles.sendForm}>
				<div className={styles.formField}>
					<label htmlFor={senderId} className={styles.formLabel}>
						From
					</label>
					<div className={styles.nativeSelect}>
						<select
							id={senderId}
							value={chosen ? sender : ""}
							disabled={!options}
							onChange={(event) => onSenderChange(event.target.value)}
						>
							<option value="" disabled>
								{optionsError
									? "Couldn't load addresses"
									: "Choose who it's from"}
							</option>
							{options?.senders.map((option) => (
								<option key={option.key} value={option.key}>
									{option.label}: {option.name} ({option.email})
								</option>
							))}
						</select>
						<ChevronDown
							size={16}
							aria-hidden
							className={styles.selectChevron}
						/>
					</div>
					{options && (
						<p className={styles.sendHint}>Replies go to {options.reply_to}</p>
					)}
				</div>

				<p className={styles.dialogText}>
					{total === null
						? estimateError
							? "Couldn't count the recipients. Close this and try again."
							: "Counting recipients…"
						: `${people(total)} ${
								total === 1 ? "gets" : "each get"
						  } their own email, with their details filled in.`}
					{copies > 0 &&
						` Everyone on Cc and Bcc (${copies}) gets one copy, marked as a copy.`}
				</p>

				{already > 0 && (
					<label className={styles.checkboxLabel}>
						<input
							type="checkbox"
							checked={skip}
							onChange={(event) => setSkip(event.target.checked)}
						/>
						Skip {people(already)} who already got this template
					</label>
				)}

				{decisionWarnings.map((text) => (
					<div key={text} className={styles.noticeDecision} role="note">
						<AlertTriangle
							size={16}
							aria-hidden
							className={styles.noticeIcon}
						/>
						<p>{text}</p>
					</div>
				))}

				{(brackets.length > 0 ||
					blanks.length > 0 ||
					isBlankHtml(content.body_html)) && (
					<div className={styles.noticeDecision} role="note">
						<AlertTriangle
							size={16}
							aria-hidden
							className={styles.noticeIcon}
						/>
						<ul className={styles.sendWarnings}>
							{brackets.length > 0 && (
								<li>Still to fill in: {brackets.join(", ")}</li>
							)}
							{blanks.map(([field, count]) => (
								<li key={field}>
									{fieldLabel(field) ?? field} is blank for {people(count)}.
									They&apos;ll see nothing there.
								</li>
							))}
							{isBlankHtml(content.body_html) && (
								<li>The email has no body.</li>
							)}
						</ul>
					</div>
				)}

				{send.error && (
					<div className={styles.noticeError} role="alert">
						<p>{send.error}</p>
					</div>
				)}
			</div>
		</Dialog>
	);
}

interface ProgressViewProps {
	open: boolean;
	send: Send;
	onClose: () => void;
}

function ProgressView({ open, send, onClose }: ProgressViewProps) {
	const { phase, progress, error } = send;
	if (!progress) return null;
	const { total, sentCount, failed, skipped } = progress;
	const handled = Math.min(sentCount + failed.length, total);
	const shownFailed = failed.slice(0, 5);

	let title = `Sending… ${handled} of ${total}`;
	if (phase === "done") title = failed.length ? "Sent, with problems" : "Sent";
	if (phase === "paused") title = "Sending paused";

	return (
		<Dialog
			open={open}
			onClose={onClose}
			title={title}
			subtitle={progress.subject || "No subject"}
			width={520}
			footer={
				<>
					<span className={styles.spacer} />
					{phase === "paused" && (
						<>
							<button
								type="button"
								className={styles.buttonSecondary}
								onClick={onClose}
							>
								Later
							</button>
							<button
								type="button"
								className={styles.buttonPrimary}
								onClick={send.resume}
							>
								Continue sending
							</button>
						</>
					)}
					{phase === "done" && (
						<button
							type="button"
							className={styles.buttonPrimary}
							onClick={onClose}
						>
							Done
						</button>
					)}
				</>
			}
		>
			<div className={styles.sendForm}>
				<div
					className={styles.sendProgress}
					role="progressbar"
					aria-label="Emails sent"
					aria-valuemin={0}
					aria-valuemax={total}
					aria-valuenow={handled}
				>
					<span style={{ width: `${total ? (handled / total) * 100 : 0}%` }} />
				</div>
				<p className={styles.dialogText}>
					{phase === "done"
						? `Sent to ${people(sentCount)}.`
						: `${sentCount} of ${total} sent.`}
					{skipped > 0 && ` Skipped ${people(skipped)} who already got it.`}
					{phase === "sending" && " Keep this page open until it finishes."}
					{phase === "paused" &&
						" Nobody gets it twice. Continue to send it to the rest."}
				</p>
				{phase === "paused" && error && (
					<div className={styles.noticeError} role="alert">
						<p>{error}</p>
					</div>
				)}
				{failed.length > 0 && (
					<div className={styles.noticeError} role="status">
						<p>
							{people(failed.length)} didn&apos;t get it:{" "}
							{shownFailed.join(", ")}
							{failed.length > shownFailed.length &&
								`, and ${failed.length - shownFailed.length} more`}
							. They won&apos;t be retried, so send to them again if needed.
						</p>
					</div>
				)}
			</div>
		</Dialog>
	);
}

export default SendDialog;
