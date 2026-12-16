import axios from "axios";

import {
	CSSProperties,
	FormEvent,
	RefObject,
	useEffect,
	useId,
	useRef,
	useState,
} from "react";
import { ChevronDown } from "lucide-react";
import clsx from "clsx";

import styles from "./composer.module.scss";
import { EmailContent, Origin, Template, isBlankHtml } from "./types";
import useTemplates from "./useTemplates";

const MAX_NAME = 100;

interface SaveTemplatePopoverProps {
	style?: CSSProperties;
	/** The button that opens and closes the popover. */
	triggerRef: RefObject<HTMLButtonElement>;
	content: EmailContent;
	origin: Origin;
	saving: boolean;
	onSavingChange: (saving: boolean) => void;
	onSaved: (template: Template) => void;
	onClose: (refocus?: boolean) => void;
}

function saveError(err: unknown): string {
	const status = axios.isAxiosError(err) ? err.response?.status : undefined;
	if (status === 409) {
		return "A template with this name exists. Choose Replace to update it.";
	}
	if (status === 404) {
		return "That template was deleted. Save this as a new template instead.";
	}
	if (status === 422) {
		return "Check the subject, message and email addresses, then try again.";
	}
	return "Couldn't save the template. Try again.";
}

function SaveTemplatePopover({
	style,
	triggerRef,
	content,
	origin,
	saving,
	onSavingChange,
	onSaved,
	onClose,
}: SaveTemplatePopoverProps) {
	const {
		templates,
		loading,
		error: listError,
		create,
		replace,
	} = useTemplates();
	const fromTemplate = origin.kind === "template" ? origin.id : "";
	const [choice, setChoice] = useState<"new" | "replace">(
		fromTemplate ? "replace" : "new",
	);
	const [name, setName] = useState("");
	const [templateId, setTemplateId] = useState(fromTemplate);
	const [error, setError] = useState("");
	const formRef = useRef<HTMLFormElement>(null);
	const nameRef = useRef<HTMLInputElement>(null);
	const submitRef = useRef<HTMLButtonElement>(null);
	const replaceRef = useRef<HTMLInputElement>(null);
	const id = useId();

	const nothingToReplace = !loading && !listError && templates.length === 0;
	const mode = nothingToReplace ? "new" : choice;
	const target = templates.find((t) => t.id === templateId);
	const blank =
		isBlankHtml(content.subject_html) && isBlankHtml(content.body_html);
	const ready = !blank && (mode === "new" ? name.trim() !== "" : !!target);

	const dismissRef = useRef<() => void>(() => undefined);
	dismissRef.current = () => {
		if (!saving) onClose(false);
	};

	useEffect(() => {
		(replaceRef.current?.checked ? replaceRef : nameRef).current?.focus();
		const onPointerDown = (event: PointerEvent) => {
			const element = event.target as Element;
			// The trigger button closes the popover itself.
			if (triggerRef.current?.contains(element)) return;
			if (!formRef.current?.contains(element)) dismissRef.current();
		};
		document.addEventListener("pointerdown", onPointerDown);
		return () => document.removeEventListener("pointerdown", onPointerDown);
	}, [triggerRef]);

	const choose = (next: "new" | "replace") => {
		setChoice(next);
		setError("");
	};

	const save = async (event: FormEvent) => {
		event.preventDefault();
		if (!ready || saving) return;
		onSavingChange(true);
		setError("");
		try {
			if (mode === "new") {
				onSaved(await create(name.trim(), content));
			} else if (target) {
				onSaved(await replace(target.id, content));
			}
			onSavingChange(false);
			onClose();
		} catch (err) {
			setError(saveError(err));
			onSavingChange(false);
			if (axios.isAxiosError(err) && err.response?.status === 404) {
				// The template is gone, so the next step is naming a new one.
				nameRef.current?.focus();
			} else if (!formRef.current?.contains(document.activeElement)) {
				submitRef.current?.focus();
			}
		}
	};

	let placeholder = "Choose a template";
	if (loading) placeholder = "Loading templates…";
	else if (listError) placeholder = "Couldn't load templates";
	else if (nothingToReplace) placeholder = "No templates yet";

	const action = mode === "new" ? "Save template" : "Replace template";

	return (
		<form
			ref={formRef}
			className={clsx(styles.popover, styles.savePopover)}
			style={style}
			role="dialog"
			aria-labelledby={`${id}-title`}
			onSubmit={save}
			onKeyDown={(event) => {
				if (event.key === "Escape" && !saving) {
					event.preventDefault();
					onClose();
				}
			}}
		>
			<h3 id={`${id}-title`} className={styles.popoverTitle}>
				Save as template
			</h3>
			<p className={styles.meta}>
				Saves the recipients, subject and body. Every director will see it in
				Templates.
			</p>

			<div
				className={clsx(
					styles.choiceCard,
					mode === "new" && styles.choiceCardOn,
				)}
			>
				<label className={styles.choiceLabel}>
					<input
						type="radio"
						name={`${id}-mode`}
						checked={mode === "new"}
						onChange={() => choose("new")}
					/>
					New template
				</label>
				<input
					ref={nameRef}
					className={styles.input}
					type="text"
					autoComplete="off"
					aria-label="Template name"
					placeholder="Template name"
					maxLength={MAX_NAME}
					value={name}
					aria-describedby={error ? `${id}-error` : undefined}
					onPointerDown={() => mode !== "new" && choose("new")}
					onChange={(event) => {
						setName(event.target.value);
						choose("new");
					}}
				/>
			</div>

			<div
				className={clsx(
					styles.choiceCard,
					mode === "replace" && styles.choiceCardOn,
				)}
			>
				<label className={styles.choiceLabel}>
					<input
						ref={replaceRef}
						type="radio"
						name={`${id}-mode`}
						checked={mode === "replace"}
						disabled={nothingToReplace}
						onChange={() => choose("replace")}
					/>
					Replace an existing template
				</label>
				<div className={styles.nativeSelect}>
					<select
						aria-label="Template to replace"
						value={target?.id ?? ""}
						disabled={templates.length === 0}
						onPointerDown={() => mode !== "replace" && choose("replace")}
						onChange={(event) => {
							setTemplateId(event.target.value);
							choose("replace");
						}}
					>
						<option value="" disabled>
							{placeholder}
						</option>
						{templates.map((template) => (
							<option key={template.id} value={template.id}>
								{template.name}
							</option>
						))}
					</select>
					<ChevronDown size={16} aria-hidden className={styles.selectChevron} />
				</div>
			</div>

			{mode === "replace" && (
				<p className={styles.replaceWarning}>
					Replaces the saved wording and recipients for everyone.
				</p>
			)}

			{error && (
				<div id={`${id}-error`} className={styles.noticeError} role="alert">
					<p>{error}</p>
				</div>
			)}

			<div className={styles.popoverFooter}>
				<span className={styles.spacer} />
				<button
					type="button"
					className={styles.buttonSecondary}
					aria-disabled={saving}
					onClick={() => !saving && onClose()}
				>
					Cancel
				</button>
				<button
					ref={submitRef}
					type="submit"
					className={styles.buttonPrimary}
					aria-disabled={!ready || saving}
				>
					{saving ? "Saving…" : action}
				</button>
			</div>
		</form>
	);
}

export default SaveTemplatePopover;
