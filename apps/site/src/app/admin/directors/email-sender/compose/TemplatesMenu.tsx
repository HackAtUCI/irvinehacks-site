import { CSSProperties, useEffect, useRef, useState } from "react";
import { ChevronDown, Trash2 } from "lucide-react";
import clsx from "clsx";

import ConfirmDialog from "./ConfirmDialog";
import SaveTemplatePopover from "./SaveTemplatePopover";
import styles from "./composer.module.scss";
import { EmailContent, Origin, Template } from "./types";
import useTemplates from "./useTemplates";

const MENU_WIDTH = 340;
const EDGE = 12;

interface TemplatesMenuProps {
	content: EmailContent;
	origin: Origin;
	onLoad: (content: EmailContent, origin: Origin) => void;
	onDeleted: (id: string) => void;
}

type Panel = { kind: "menu" | "save"; style: CSSProperties } | null;

/** The Templates button, with everything that opens from it. */
function TemplatesMenu({
	content,
	origin,
	onLoad,
	onDeleted,
}: TemplatesMenuProps) {
	const { remove } = useTemplates();
	const triggerRef = useRef<HTMLButtonElement>(null);
	const [panel, setPanel] = useState<Panel>(null);
	const [saving, setSaving] = useState(false);
	const [deleting, setDeleting] = useState<Template | null>(null);
	const [busy, setBusy] = useState(false);
	const [deleteError, setDeleteError] = useState("");

	const open = (kind: "menu" | "save") => {
		const button = triggerRef.current;
		if (!button) return;
		const space = button.offsetParent?.clientWidth ?? MENU_WIDTH;
		const width = Math.min(MENU_WIDTH, space - 2 * EDGE);
		const right = button.offsetLeft + button.offsetWidth;
		setPanel({
			kind,
			style: {
				top: button.offsetTop + button.offsetHeight + 6,
				left: Math.max(EDGE, right - width),
				width,
			},
		});
	};

	const close = (refocus = true) => {
		setPanel(null);
		if (refocus) triggerRef.current?.focus();
	};

	const choose = (template: Template) => {
		onLoad(template, {
			kind: "template",
			id: template.id,
			name: template.name,
		});
		close();
	};

	const askToDelete = (template: Template) => {
		// Focus goes back to the trigger first, so the dialog returns it there.
		close();
		setDeleteError("");
		setDeleting(template);
	};

	const confirmDelete = async () => {
		if (!deleting) return;
		setBusy(true);
		setDeleteError("");
		try {
			await remove(deleting.id);
			onDeleted(deleting.id);
			setDeleting(null);
		} catch {
			setDeleteError("Couldn't delete the template. Try again.");
		} finally {
			setBusy(false);
		}
	};

	return (
		<>
			<button
				ref={triggerRef}
				type="button"
				className={styles.templatesButton}
				aria-haspopup="menu"
				aria-expanded={panel !== null}
				aria-disabled={saving}
				data-templates-trigger
				onClick={() => {
					// Closing mid-save would hide an error that arrives later.
					if (saving) return;
					if (panel) close();
					else open("menu");
				}}
			>
				Templates
				<ChevronDown size={14} aria-hidden />
			</button>
			{panel?.kind === "menu" && (
				<TemplateList
					style={panel.style}
					onChoose={choose}
					onDelete={askToDelete}
					onSaveAs={() => open("save")}
					onDismiss={close}
				/>
			)}
			{panel?.kind === "save" && (
				<SaveTemplatePopover
					style={panel.style}
					content={content}
					origin={origin}
					saving={saving}
					onSavingChange={setSaving}
					onClose={close}
				/>
			)}
			<ConfirmDialog
				open={deleting !== null}
				title={`Delete “${deleting?.name ?? ""}”?`}
				body="This removes it for every director. Emails and drafts made from it aren't affected."
				confirmLabel="Delete template"
				busy={busy}
				error={deleteError}
				onConfirm={confirmDelete}
				onClose={() => setDeleting(null)}
			/>
		</>
	);
}

interface TemplateListProps {
	style: CSSProperties;
	onChoose: (template: Template) => void;
	onDelete: (template: Template) => void;
	onSaveAs: () => void;
	onDismiss: (refocus?: boolean) => void;
}

function TemplateList({
	style,
	onChoose,
	onDelete,
	onSaveAs,
	onDismiss,
}: TemplateListProps) {
	// Opening the menu mounts this, which also refreshes the people counts.
	const { templates, loading, error, retrying, retry } = useTemplates();
	const ref = useRef<HTMLDivElement>(null);
	const dismissRef = useRef(onDismiss);
	dismissRef.current = onDismiss;

	const items = () =>
		Array.from(
			ref.current?.querySelectorAll<HTMLElement>("[data-menu-item]") ?? [],
		);

	useEffect(() => {
		ref.current?.focus();
		const onPointerDown = (event: PointerEvent) => {
			const target = event.target as Element;
			// The trigger button toggles the menu itself.
			if (target.closest("[data-templates-trigger]")) return;
			if (!ref.current?.contains(target)) dismissRef.current(false);
		};
		document.addEventListener("pointerdown", onPointerDown);
		return () => document.removeEventListener("pointerdown", onPointerDown);
	}, []);

	// Start on the first row, and recover if a refresh removed the focused one.
	useEffect(() => {
		const active = document.activeElement;
		if (loading || (active !== ref.current && active !== document.body)) return;
		items()[0]?.focus();
	}, [loading, templates]);

	const onKeyDown = (event: React.KeyboardEvent) => {
		const target = event.target as HTMLElement;
		const row = target.closest("[data-menu-row]");
		const rowItem = row?.querySelector<HTMLElement>("[data-menu-item]");
		const rowDelete = row?.querySelector<HTMLElement>("[data-menu-delete]");
		const all = items();
		const current = all.indexOf(rowItem ?? target);

		switch (event.key) {
			case "ArrowDown":
				all[(current + 1) % all.length]?.focus();
				break;
			case "ArrowUp":
				all[current <= 0 ? all.length - 1 : current - 1]?.focus();
				break;
			case "Home":
				all[0]?.focus();
				break;
			case "End":
				all[all.length - 1]?.focus();
				break;
			case "ArrowRight":
				rowDelete?.focus();
				break;
			case "ArrowLeft":
				rowItem?.focus();
				break;
			case "Tab":
				// One Tab reaches the row's delete button; the next leaves the menu.
				if (!event.shiftKey && rowDelete && target !== rowDelete) {
					rowDelete.focus();
				} else {
					onDismiss();
				}
				break;
			case "Escape":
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
			className={clsx(styles.menu, styles.templatesMenu)}
			style={style}
			role="menu"
			tabIndex={-1}
			aria-label="Templates"
			onKeyDown={onKeyDown}
		>
			{templates.length > 0 && (
				<>
					<p className={styles.menuHint}>Use a template</p>
					<div className={styles.templateRows} role="none">
						{templates.map((template) => (
							<div
								key={template.id}
								className={styles.templateRow}
								role="none"
								data-menu-row
							>
								<button
									type="button"
									role="menuitem"
									tabIndex={-1}
									className={styles.templateItem}
									aria-label={`${template.name}, ${template.people} ${
										template.people === 1 ? "person" : "people"
									}`}
									title={template.name}
									data-menu-item
									onClick={() => onChoose(template)}
								>
									<span className={styles.templateName}>{template.name}</span>
									<span className={styles.templateCount}>
										{template.people}
									</span>
								</button>
								{template.deletable && (
									<button
										type="button"
										role="menuitem"
										tabIndex={-1}
										className={styles.templateDelete}
										aria-label={`Delete template ${template.name}`}
										title="Delete template"
										data-menu-delete
										onClick={() => onDelete(template)}
									>
										<Trash2 size={14} aria-hidden />
									</button>
								)}
							</div>
						))}
					</div>
				</>
			)}
			{templates.length === 0 && (
				<div className={styles.templatesStatus} role="status">
					{loading && "Loading templates…"}
					{error && (
						<>
							Couldn&apos;t load templates.{" "}
							<button
								type="button"
								role="menuitem"
								tabIndex={-1}
								className={styles.inlineAction}
								data-menu-item
								onClick={retry}
							>
								{retrying ? "Trying again…" : "Try again."}
							</button>
						</>
					)}
					{!loading && !error && "No templates yet"}
				</div>
			)}
			<hr className={styles.rule} />
			<button
				type="button"
				role="menuitem"
				tabIndex={-1}
				className={styles.templateItem}
				data-menu-item
				onClick={onSaveAs}
			>
				Save as template…
			</button>
		</div>
	);
}

export default TemplatesMenu;
