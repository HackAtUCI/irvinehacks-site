"use client";

import {
	PropsWithChildren,
	useCallback,
	useEffect,
	useRef,
	useState,
} from "react";

import clsx from "clsx";
import Image from "next/image";

import closeIcon from "@/assets/icons/close.svg";

import styles from "./Modal.module.scss";

interface ModalProps {
	title: string;
	isOpen: boolean;
	onClose: () => void;
	large?: boolean;
}

const EXIT_FALLBACK_MS = 200;

// Centered popup over a darkened page. Closes with the X, Escape, or a click
// outside of it
export default function Modal({
	title,
	isOpen,
	onClose,
	large = false,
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
				if (isOpen && !dialogRef.current?.open) onClose();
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
			className={clsx(
				styles.dialog,
				isClosing && styles.closing,
				"m-auto max-h-[90dvh] w-[calc(100%-2rem)] overflow-hidden rounded-[10px] bg-white p-0 text-form-ink backdrop:bg-[rgba(0,0,0,0.6)]",
				large ? "max-w-[875px]" : "max-w-[800px]",
			)}
		>
			<div className="font-nunito flex max-h-[90dvh] flex-col">
				<div
					className={clsx(
						"flex shrink-0 items-center justify-between gap-4 bg-form-fill",
						large
							? "min-h-[79px] px-8 max-sm:min-h-[56px] max-sm:px-4"
							: "border-b-2 border-form-ink px-5 py-2",
					)}
				>
					<h2
						className={clsx(
							"m-0 font-bold max-sm:text-[19px]",
							large ? "text-[30px] text-ink" : "text-[24px]",
						)}
					>
						{title}
					</h2>
					<button
						type="button"
						aria-label="Close"
						onClick={onClose}
						className="flex h-10 w-10 shrink-0 items-center justify-center text-[32px] leading-none transition-transform duration-150 hover:scale-110 active:scale-95"
					>
						{large ? <Image src={closeIcon} alt="" /> : <>&times;</>}
					</button>
				</div>
				<div
					className={clsx(
						"overflow-auto",
						large ? "px-8 pb-[38px] pt-[26px] max-sm:p-4" : "p-5",
					)}
				>
					{children}
				</div>
			</div>
		</dialog>
	);
}
