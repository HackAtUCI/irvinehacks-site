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
						className={styles.buttonDanger}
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
