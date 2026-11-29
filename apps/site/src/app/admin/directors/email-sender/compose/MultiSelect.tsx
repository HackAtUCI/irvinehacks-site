import { KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown, X } from "lucide-react";
import clsx from "clsx";

import styles from "./composer.module.scss";
import { humanize } from "./types";

interface MultiSelectProps {
	label: string;
	options: string[];
	selected: string[];
	onChange: (selected: string[]) => void;
	placeholder: string;
	tone: "decision" | "status";
}

function MultiSelect({
	label,
	options,
	selected,
	onChange,
	placeholder,
	tone,
}: MultiSelectProps) {
	const [open, setOpen] = useState(false);
	const [active, setActive] = useState(0);
	const rootRef = useRef<HTMLDivElement>(null);
	const toggleRef = useRef<HTMLButtonElement>(null);
	const listRef = useRef<HTMLUListElement>(null);
	const id = useId();

	useEffect(() => {
		if (!open) return undefined;
		listRef.current?.focus();
		const onPointerDown = (event: PointerEvent) => {
			if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
		};
		document.addEventListener("pointerdown", onPointerDown);
		return () => document.removeEventListener("pointerdown", onPointerDown);
	}, [open]);

	const toggle = (value: string) =>
		onChange(
			selected.includes(value)
				? selected.filter((v) => v !== value)
				: [...selected, value],
		);

	const close = () => {
		setOpen(false);
		toggleRef.current?.focus();
	};

	const onListKeyDown = (event: KeyboardEvent) => {
		switch (event.key) {
			case "ArrowDown":
				setActive((i) => Math.min(i + 1, options.length - 1));
				break;
			case "ArrowUp":
				setActive((i) => Math.max(i - 1, 0));
				break;
			case "Home":
				setActive(0);
				break;
			case "End":
				setActive(options.length - 1);
				break;
			case " ":
			case "Enter":
				if (options[active]) toggle(options[active]);
				break;
			case "Escape":
				event.stopPropagation();
				close();
				break;
			case "Tab":
				setOpen(false);
				return;
			default:
				return;
		}
		event.preventDefault();
	};

	return (
		<div className={styles.multiSelect} ref={rootRef}>
			<div className={styles.selectBox}>
				{selected.map((value) => (
					<span
						key={value}
						className={clsx(
							styles.valuePill,
							tone === "decision"
								? styles.valuePillDecision
								: styles.valuePillStatus,
						)}
					>
						{humanize(value)}
						<button
							type="button"
							className={styles.valuePillRemove}
							aria-label={`Remove ${humanize(value)}`}
							onClick={() => toggle(value)}
						>
							<X size={11} aria-hidden />
						</button>
					</span>
				))}
				<button
					ref={toggleRef}
					type="button"
					className={styles.selectToggle}
					aria-haspopup="listbox"
					aria-expanded={open}
					aria-label={`${label}: ${
						selected.length ? selected.map(humanize).join(", ") : placeholder
					}`}
					onClick={() => setOpen((o) => !o)}
					onKeyDown={(event) => {
						if (event.key === "ArrowDown") {
							event.preventDefault();
							setOpen(true);
						}
					}}
				>
					{selected.length === 0 && (
						<span className={styles.selectPlaceholder}>{placeholder}</span>
					)}
					<ChevronDown size={16} aria-hidden className={styles.selectChevron} />
				</button>
			</div>
			{open && (
				<ul
					ref={listRef}
					className={styles.optionList}
					role="listbox"
					aria-multiselectable
					aria-label={label}
					tabIndex={-1}
					aria-activedescendant={`${id}-${active}`}
					onKeyDown={onListKeyDown}
				>
					{options.map((value, index) => {
						const checked = selected.includes(value);
						return (
							<li
								key={value}
								id={`${id}-${index}`}
								role="option"
								aria-selected={checked}
								className={clsx(
									styles.option,
									index === active && styles.optionActive,
								)}
								onPointerEnter={() => setActive(index)}
								onMouseDown={(event) => event.preventDefault()}
								onClick={() => toggle(value)}
							>
								<span
									className={clsx(
										styles.checkbox,
										checked && styles.checkboxOn,
									)}
									aria-hidden
								>
									{checked && <Check size={12} strokeWidth={3} />}
								</span>
								{humanize(value)}
							</li>
						);
					})}
				</ul>
			)}
		</div>
	);
}

export default MultiSelect;
