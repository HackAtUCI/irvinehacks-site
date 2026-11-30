import {
	ClipboardEvent,
	CSSProperties,
	ReactNode,
	useId,
	useRef,
	useState,
} from "react";
import { Plus, Users, X } from "lucide-react";
import clsx from "clsx";

import GroupBuilderPopover from "./GroupBuilderPopover";
import GroupMembersDialog from "./GroupMembersDialog";
import styles from "./composer.module.scss";
import {
	EMAIL_PATTERN,
	GroupItem,
	GroupPreview,
	RecipientItem,
	groupKey,
	isDecisionGroup,
	normalizeEmail,
} from "./types";

const POPOVER_WIDTH = 420;

interface RecipientFieldProps {
	label: string;
	items: RecipientItem[];
	onChange: (items: RecipientItem[]) => void;
	previews: Record<string, GroupPreview>;
	onPreviewLoaded: (key: string, preview: GroupPreview) => void;
	typedTo: Set<string>;
	placeholder?: string;
	trailing?: ReactNode;
	autoFocus?: boolean;
}

type Editing = { index: number | "new"; style: CSSProperties } | null;

function RecipientField({
	label,
	items,
	onChange,
	previews,
	onPreviewLoaded,
	typedTo,
	placeholder = "Type an email or add a group",
	trailing,
	autoFocus,
}: RecipientFieldProps) {
	const [text, setText] = useState("");
	const [error, setError] = useState("");
	const [editing, setEditing] = useState<Editing>(null);
	const [members, setMembers] = useState<GroupPreview | null>(null);
	const rowRef = useRef<HTMLDivElement>(null);
	const inputRef = useRef<HTMLInputElement>(null);
	const triggerRef = useRef<HTMLElement | null>(null);
	const inputId = useId();
	const errorId = useId();

	/** Add every valid address in `raw`; keep any invalid text in the input. */
	const commit = (raw: string = text) => {
		const parts = raw.split(/[\s,;]+/).filter(Boolean);
		if (parts.length === 0) {
			setText("");
			setError("");
			return;
		}
		const next = [...items];
		const invalid: string[] = [];
		for (const email of parts) {
			if (!EMAIL_PATTERN.test(email)) {
				invalid.push(email);
				continue;
			}
			const exists = next.some(
				(i) =>
					i.type === "address" &&
					normalizeEmail(i.email) === normalizeEmail(email),
			);
			if (!exists) next.push({ type: "address", email });
		}
		if (next.length !== items.length) onChange(next);
		setText(invalid.join(", "));
		setError(
			invalid.length
				? `“${invalid[0]}” isn't a valid email address.`
				: "",
		);
	};

	const onPaste = (event: ClipboardEvent<HTMLInputElement>) => {
		const pasted = event.clipboardData.getData("text");
		if (/[\s,;]/.test(pasted.trim())) {
			event.preventDefault();
			commit(`${text} ${pasted}`);
		}
	};

	const openEditor = (index: number | "new", anchor: HTMLElement) => {
		const row = rowRef.current;
		if (!row) return;
		triggerRef.current = anchor;
		const rowBox = row.getBoundingClientRect();
		const box = anchor.getBoundingClientRect();
		const left = Math.max(
			12,
			Math.min(box.left - rowBox.left, rowBox.width - POPOVER_WIDTH - 12),
		);
		setEditing({
			index,
			style: { top: box.bottom - rowBox.top + 6, left, width: POPOVER_WIDTH },
		});
	};

	const closeEditor = (refocus = true) => {
		setEditing(null);
		if (refocus) {
			const trigger = triggerRef.current;
			window.setTimeout(() => {
				const active = document.activeElement;
				if (active && active !== document.body) return;
				(trigger?.isConnected ? trigger : inputRef.current)?.focus();
			});
		}
	};

	const saveGroup = (group: GroupItem, preview: GroupPreview) => {
		const key = groupKey(group);
		onPreviewLoaded(key, preview);
		const index = editing?.index;
		const isDuplicate = (item: RecipientItem, i: number) =>
			item.type !== "address" && groupKey(item) === key && i !== index;
		if (index === "new" || index === undefined) {
			if (!items.some((item, i) => isDuplicate(item, i))) {
				onChange([...items, group]);
			}
		} else {
			onChange(
				items
					.map((item, i) => (i === index ? group : item))
					.filter((item, i) => !isDuplicate(item, i)),
			);
		}
		closeEditor();
	};

	const remove = (index: number) =>
		onChange(items.filter((_, i) => i !== index));

	const editingItem =
		editing && editing.index !== "new" ? items[editing.index] : undefined;

	return (
		<div className={styles.recipientRow} ref={rowRef}>
			<label htmlFor={inputId} className={styles.rowLabel}>
				{label}
			</label>
			<div className={styles.rowBody}>
				<div className={styles.chips}>
					{items.map((item, index) => {
						if (item.type === "address") {
							return (
								<span
									key={`address-${item.email}`}
									className={clsx(styles.chip, styles.chipAddress)}
								>
									<span className={styles.chipText}>{item.email}</span>
									<button
										type="button"
										className={styles.chipRemove}
										aria-label={`Remove ${item.email}`}
										onClick={() => remove(index)}
									>
										<X size={12} aria-hidden />
									</button>
								</span>
							);
						}
						const key = groupKey(item);
						const preview = previews[key];
						const name = preview?.label ?? "Group";
						const decision = isDecisionGroup(item);
						return (
							<span
								key={key}
								className={clsx(
									styles.chip,
									decision ? styles.chipDecision : styles.chipGroup,
								)}
							>
								<button
									type="button"
									className={styles.chipMain}
									aria-haspopup="dialog"
									aria-label={`Edit group ${name}${
										preview ? `, ${preview.count} people` : ""
									}`}
									onClick={(event) => openEditor(index, event.currentTarget)}
								>
									<Users size={14} aria-hidden />
									<span className={styles.chipText}>{name}</span>
									{preview && (
										<span className={styles.badge}>{preview.count}</span>
									)}
								</button>
								<button
									type="button"
									className={styles.chipRemove}
									aria-label={`Remove group ${name}`}
									onClick={() => remove(index)}
								>
									<X size={12} aria-hidden />
								</button>
							</span>
						);
					})}
					<button
						type="button"
						className={styles.addGroup}
						aria-haspopup="dialog"
						onClick={(event) => openEditor("new", event.currentTarget)}
					>
						<Plus size={14} aria-hidden />
						Group
					</button>
					<input
						ref={inputRef}
						autoFocus={autoFocus}
						id={inputId}
						className={styles.recipientInput}
						type="text"
						inputMode="email"
						autoComplete="off"
						spellCheck={false}
						value={text}
						placeholder={items.length === 0 ? placeholder : ""}
						aria-invalid={!!error}
						aria-describedby={error ? errorId : undefined}
						onChange={(event) => {
							const value = event.target.value;
							if (/[,;]$/.test(value)) {
								commit(value.slice(0, -1));
								return;
							}
							setText(value);
							setError("");
						}}
						onKeyDown={(event) => {
							if (event.key === "Enter") {
								event.preventDefault();
								commit();
							} else if (
								event.key === "Backspace" &&
								!event.repeat &&
								text === "" &&
								items.length > 0
							) {
								remove(items.length - 1);
							}
						}}
						onPaste={onPaste}
						onBlur={() => commit()}
					/>
				</div>
				{error && (
					<p id={errorId} className={styles.rowError} role="alert">
						{error}
					</p>
				)}
			</div>
			{trailing}
			{editing && (
				<GroupBuilderPopover
					key={editing.index}
					initial={editingItem?.type === "address" ? undefined : editingItem}
					fieldLabel={label}
					style={editing.style}
					onSave={saveGroup}
					onRemove={
						editing.index === "new"
							? undefined
							: () => {
									remove(editing.index as number);
									closeEditor();
							  }
					}
					onCancel={() => closeEditor()}
					onSeeAll={setMembers}
				/>
			)}
			<GroupMembersDialog
				preview={members}
				onClose={() => setMembers(null)}
				typedTo={typedTo}
			/>
		</div>
	);
}

export default RecipientField;
