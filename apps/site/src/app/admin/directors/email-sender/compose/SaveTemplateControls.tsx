import { useEffect, useRef, useState } from "react";

import SaveTemplatePopover from "./SaveTemplatePopover";
import styles from "./composer.module.scss";
import { Email } from "./useEmail";

function SaveTemplateControls({ email }: { email: Email }) {
	const {
		content,
		origin,
		dirty,
		loadId,
		markSaved,
		afterSave,
		clearAfterSave,
	} = email;
	const buttonRef = useRef<HTMLButtonElement>(null);
	const [open, setOpen] = useState(false);
	const [saving, setSaving] = useState(false);

	const currentLoad = useRef(loadId);
	currentLoad.current = loadId;

	useEffect(() => {
		if (afterSave) setOpen(true);
	}, [afterSave]);

	const close = (refocus = true) => {
		setOpen(false);
		clearAfterSave();
		if (refocus) buttonRef.current?.focus();
	};

	return (
		<div className={styles.templateControls}>
			<p className={styles.templateSource} aria-live="polite">
				{origin.kind === "template" &&
					(dirty
						? `From “${origin.name}” · edited`
						: `Template: “${origin.name}”`)}
			</p>
			<button
				ref={buttonRef}
				type="button"
				className={styles.buttonSecondary}
				aria-haspopup="dialog"
				aria-expanded={open}
				aria-disabled={saving}
				onClick={() => {
					if (saving) return;
					if (open) close();
					else setOpen(true);
				}}
			>
				Save as template
			</button>
			{open && (
				<SaveTemplatePopover
					triggerRef={buttonRef}
					content={content}
					origin={origin}
					saving={saving}
					onSavingChange={setSaving}
					onSaved={({ id, name }) => {
						if (currentLoad.current === loadId) {
							markSaved(content, { kind: "template", id, name });
						}
						clearAfterSave();
						afterSave?.();
					}}
					onClose={close}
				/>
			)}
		</div>
	);
}

export default SaveTemplateControls;
