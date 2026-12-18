import Dialog from "./Dialog";
import styles from "./composer.module.scss";

interface ConfirmDialogProps {
	open: boolean;
	title: string;
	body: string;
	confirmLabel: string;
	busy: boolean;
	error: string;
	onConfirm: () => void;
	onClose: () => void;
	/** A choice in red text shown in place of Cancel, like Don't save. */
	altLabel?: string;
	onAlt?: () => void;
	/** Red for losing work, blue for keeping it. */
	tone?: "danger" | "primary";
}

function ConfirmDialog({
	open,
	title,
	body,
	confirmLabel,
	busy,
	error,
	onConfirm,
	onClose,
	altLabel,
	onAlt,
	tone = "danger",
}: ConfirmDialogProps) {
	const close = () => {
		if (!busy) onClose();
	};

	return (
		<Dialog
			open={open}
			onClose={close}
			title={title}
			width={440}
			footer={
				<>
					<span className={styles.spacer} />
					{altLabel && onAlt ? (
						// Leaving is the X or Escape, so the choice is just these two.
						<button
							type="button"
							className={styles.buttonDangerQuiet}
							aria-disabled={busy}
							onClick={() => !busy && onAlt()}
						>
							{altLabel}
						</button>
					) : (
						<button
							type="button"
							className={styles.buttonSecondary}
							aria-disabled={busy}
							onClick={close}
						>
							Cancel
						</button>
					)}
					<button
						type="button"
						className={
							tone === "primary" ? styles.buttonPrimary : styles.buttonDanger
						}
						aria-disabled={busy}
						onClick={() => !busy && onConfirm()}
					>
						{confirmLabel}
					</button>
				</>
			}
		>
			<p className={styles.dialogText}>{body}</p>
			{error && (
				<div className={styles.noticeError} role="alert">
					<p>{error}</p>
				</div>
			)}
		</Dialog>
	);
}

export default ConfirmDialog;
