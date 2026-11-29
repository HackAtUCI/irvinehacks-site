import { CSSProperties, useEffect, useId, useRef, useState } from "react";

import styles from "./composer.module.scss";
import { FIELDS, FieldKey } from "./types";

interface InsertFieldMenuProps {
	style: CSSProperties;
	onSelect: (field: FieldKey) => void;
	onDismiss: () => void;
}

function InsertFieldMenu({ style, onSelect, onDismiss }: InsertFieldMenuProps) {
	const ref = useRef<HTMLDivElement>(null);
	const [active, setActive] = useState(0);
	const id = useId();
	const dismissRef = useRef(onDismiss);
	dismissRef.current = onDismiss;

	useEffect(() => {
		ref.current?.focus();
		const onPointerDown = (event: PointerEvent) => {
			const target = event.target as Element;
			// The trigger button toggles the menu itself.
			if (target.closest("[data-field-menu-trigger]")) return;
			if (!ref.current?.contains(target)) dismissRef.current();
		};
		document.addEventListener("pointerdown", onPointerDown);
		return () => document.removeEventListener("pointerdown", onPointerDown);
	}, []);

	const onKeyDown = (event: React.KeyboardEvent) => {
		switch (event.key) {
			case "ArrowDown":
				setActive((i) => (i + 1) % FIELDS.length);
				break;
			case "ArrowUp":
				setActive((i) => (i - 1 + FIELDS.length) % FIELDS.length);
				break;
			case "Home":
				setActive(0);
				break;
			case "End":
				setActive(FIELDS.length - 1);
				break;
			case "Enter":
			case " ":
				onSelect(FIELDS[active].key);
				break;
			case "Escape":
			case "Tab":
				onDismiss();
				break;
			default:
				return;
		}
		event.preventDefault();
	};

	return (
		<div
			ref={ref}
			className={styles.menu}
			style={style}
			role="listbox"
			tabIndex={-1}
			aria-label="Insert field"
			aria-activedescendant={`${id}-${FIELDS[active].key}`}
			onKeyDown={onKeyDown}
		>
			<p className={styles.menuHint}>Fills in per person when sent</p>
			{FIELDS.map((field, index) => (
				<div
					key={field.key}
					id={`${id}-${field.key}`}
					role="option"
					aria-selected={index === active}
					className={styles.menuItem}
					onPointerEnter={() => setActive(index)}
					onMouseDown={(event) => event.preventDefault()}
					onClick={() => onSelect(field.key)}
				>
					<span className={styles.menuItemText}>
						<span className={styles.menuItemName}>{field.label}</span>
						<span className={styles.menuItemExample}>e.g. {field.example}</span>
					</span>
					<span className={styles.menuItemKey}>{field.key}</span>
				</div>
			))}
			<p className={styles.menuTip}>
				Tip: type {"{"} in the subject or body to open this list
			</p>
		</div>
	);
}

export default InsertFieldMenu;
