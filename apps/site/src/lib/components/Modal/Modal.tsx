"use client";

import { PropsWithChildren, useEffect, useRef } from "react";

interface ModalProps {
	title: string;
	isOpen: boolean;
	onClose: () => void;
}

// Centered popup over a darkened page. Closes with the X, Escape, or a click
// outside of it
export default function Modal({
	title,
	isOpen,
	onClose,
	children,
}: PropsWithChildren<ModalProps>) {
	const dialogRef = useRef<HTMLDialogElement>(null);

	useEffect(() => {
		if (!isOpen) return;
		const dialog = dialogRef.current;
		const previousOverflow = document.body.style.overflow;
		dialog?.showModal();
		document.body.style.overflow = "hidden";
		return () => {
			dialog?.close();
			document.body.style.overflow = previousOverflow;
		};
	}, [isOpen]);

	return (
		<dialog
			ref={dialogRef}
			aria-label={title}
			onClose={onClose}
			onClick={(e) => {
				// the content covers the dialog, so this is only the backdrop
				if (e.target === e.currentTarget) onClose();
			}}
			className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-[800px] overflow-hidden rounded-[10px] bg-white p-0 text-form-ink backdrop:bg-[rgba(0,0,0,0.6)]"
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
						className="flex h-10 w-10 shrink-0 items-center justify-center text-[32px] leading-none"
					>
						&times;
					</button>
				</div>
				<div className="overflow-auto p-5">{children}</div>
			</div>
		</dialog>
	);
}
