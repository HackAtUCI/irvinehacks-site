"use client";

import {
	PropsWithChildren,
	useCallback,
	useEffect,
	useRef,
	useState,
} from "react";

import styles from "./Modal.module.scss";

interface ModalProps {
	title: string;
	isOpen: boolean;
	onClose: () => void;
}

const EXIT_FALLBACK_MS = 200;

// Centered popup over a darkened page. Closes with the X, Escape, or a click
// outside of it
export default function Modal({
	title,
	isOpen,
	onClose,
	children,
}: PropsWithChildren<ModalProps>) {
	const dialogRef = useRef<HTMLDialogElement>(null);
	const previousOverflowRef = useRef<string | null>(null);
	const closeTimerRef = useRef<number | null>(null);
	const [isClosing, setIsClosing] = useState(false);

	const clearCloseTimer = useCallback(() => {
		if (closeTimerRef.current !== null) {
			window.clearTimeout(closeTimerRef.current);
			closeTimerRef.current = null;
		}
	}, []);

	const restoreScroll = useCallback(() => {
		if (previousOverflowRef.current !== null) {
			document.body.style.overflow = previousOverflowRef.current;
			previousOverflowRef.current = null;
		}
	}, []);

	const finishClose = useCallback(() => {
		clearCloseTimer();
		const dialog = dialogRef.current;
		if (dialog?.open) {
			dialog.close();
		}
		restoreScroll();
		setIsClosing(false);
	}, [clearCloseTimer, restoreScroll]);

	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog) return;

		if (isOpen) {
			clearCloseTimer();
			setIsClosing(false);
			if (!dialog.open) {
				previousOverflowRef.current = document.body.style.overflow;
				dialog.showModal();
				document.body.style.overflow = "hidden";
			}
			return;
		}

		if (dialog.open) {
			setIsClosing(true);
			clearCloseTimer();
			closeTimerRef.current = window.setTimeout(finishClose, EXIT_FALLBACK_MS);
		}
	}, [isOpen, clearCloseTimer, finishClose]);

	useEffect(() => {
		return () => {
			clearCloseTimer();
			restoreScroll();
		};
	}, [clearCloseTimer, restoreScroll]);

	return (
		<dialog
			ref={dialogRef}
			aria-label={title}
			onCancel={(e) => {
				e.preventDefault();
				onClose();
			}}
			onClose={() => {
				// Avoid triggering onClose again if closed programmatically during exit
				if (isOpen) onClose();
			}}
			onAnimationEnd={(e) => {
				if (e.target === e.currentTarget && isClosing) {
					finishClose();
				}
			}}
			onClick={(e) => {
				// the content covers the dialog, so this is only the backdrop
				if (e.target === e.currentTarget) onClose();
			}}
			className={`${styles.dialog} ${
				isClosing ? styles.closing : ""
			} m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-[800px] overflow-hidden rounded-[10px] bg-white p-0 text-form-ink backdrop:bg-[rgba(0,0,0,0.6)]`}
		>
			<div className="font-nunito flex max-h-[90dvh] flex-col">
				<div className="flex items-center justify-between gap-4 border-b-2 border-form-ink bg-form-fill px-5 py-2">
					<h2 className="m-0 text-[24px] font-bold max-sm:text-[19px]">
						{title}
					</h2>
					<button
						type="button"
						aria-label="Close"
						onClick={onClose}
						className="flex h-10 w-10 shrink-0 items-center justify-center text-[32px] leading-none transition-transform duration-150 hover:scale-110 active:scale-95"
					>
						&times;
					</button>
				</div>
				<div className="overflow-auto p-5">{children}</div>
			</div>
		</dialog>
	);
}
