import { PropsWithChildren, ReactNode, useEffect, useId, useRef } from "react";
import { X } from "lucide-react";

import styles from "./composer.module.scss";

interface DialogProps {
	open: boolean;
	onClose: () => void;
	title: ReactNode;
	subtitle?: ReactNode;
	width?: number;
	footer?: ReactNode;
}

function Dialog({
	open,
	onClose,
	title,
	subtitle,
	width = 640,
	footer,
	children,
}: PropsWithChildren<DialogProps>) {
	const ref = useRef<HTMLDialogElement>(null);
	const titleId = useId();

	useEffect(() => {
		const dialog = ref.current;
		if (!dialog) return;
		if (open && !dialog.open) dialog.showModal();
		if (!open && dialog.open) dialog.close();
	}, [open]);

	return (
		<dialog
			ref={ref}
			className={styles.dialog}
			style={{ width }}
			aria-labelledby={titleId}
			onCancel={(event) => {
				event.preventDefault();
				onClose();
			}}
			onClick={(event) => {
				if (event.target === ref.current) onClose();
			}}
		>
			{open && (
				<div className={styles.dialogInner}>
					<div className={styles.dialogHeader}>
						<div>
							<h2 id={titleId} className={styles.dialogTitle}>
								{title}
							</h2>
							{subtitle && <p className={styles.dialogSub}>{subtitle}</p>}
						</div>
						<button
							type="button"
							className={styles.iconButton}
							onClick={onClose}
							aria-label="Close"
						>
							<X size={18} aria-hidden />
						</button>
					</div>
					<div className={styles.dialogBody}>{children}</div>
					{footer && <div className={styles.dialogFooter}>{footer}</div>}
				</div>
			)}
		</dialog>
	);
}

export default Dialog;
