import { KeyboardEvent, useEffect, useRef, useState } from "react";
import clsx from "clsx";

import Composer from "./compose/Composer";
import ConfirmDialog from "./compose/ConfirmDialog";
import composer from "./compose/composer.module.scss";
import { geistMono, geistSans } from "./compose/fonts";
import { EmailContent, Origin, Template } from "./compose/types";
import useEmail from "./compose/useEmail";
import Library from "./library/Library";
import styles from "./library/library.module.scss";

const TABS = [
	{ id: "compose", label: "Compose" },
	{ id: "library", label: "Library" },
] as const;
type Tab = (typeof TABS)[number]["id"];

function EmailWorkspace() {
	const email = useEmail();
	const [tab, setTab] = useState<Tab>("compose");
	const tabRefs = useRef<Partial<Record<Tab, HTMLButtonElement | null>>>({});

	/** What to do once the director saves or drops their writing. */
	const [afterConfirm, setAfterConfirm] = useState<(() => void) | null>(null);

	// Focus moves after the dialog has closed and handed focus back.
	const shownTab = useRef(tab);
	useEffect(() => {
		if (shownTab.current === tab) return;
		shownTab.current = tab;
		tabRefs.current[tab]?.focus();
	}, [tab]);

	const replaceEmail = (replace: () => void) => {
		if (email.unsaved) setAfterConfirm(() => replace);
		else replace();
	};

	const loadEmail = (content: EmailContent, origin: Origin) =>
		replaceEmail(() => email.load(content, origin));

	const onTabKeyDown = (event: KeyboardEvent) => {
		const other = tab === "compose" ? "library" : "compose";
		const keys: Record<string, Tab> = {
			ArrowLeft: other,
			ArrowRight: other,
			Home: "compose",
			End: "library",
		};
		const next = keys[event.key];
		if (!next) return;
		event.preventDefault();
		setTab(next);
	};

	const openTemplate = (template: Template) => {
		const { id, name } = template;
		replaceEmail(() => {
			email.load(template, { kind: "template", id, name });
			setTab("compose");
		});
	};

	const newEmail = () =>
		replaceEmail(() => {
			email.reset();
			setTab("compose");
		});

	return (
		<div
			className={clsx(
				composer.composerRoot,
				geistSans.variable,
				geistMono.variable,
			)}
		>
			<div className={styles.tabs} role="tablist" aria-label="Email sender">
				{TABS.map(({ id, label }) => (
					<button
						key={id}
						ref={(element) => {
							tabRefs.current[id] = element;
						}}
						type="button"
						role="tab"
						id={`email-tab-${id}`}
						aria-controls={`email-panel-${id}`}
						aria-selected={tab === id}
						tabIndex={tab === id ? 0 : -1}
						className={clsx(styles.tab, tab === id && styles.tabSelected)}
						onClick={() => setTab(id)}
						onKeyDown={onTabKeyDown}
					>
						{label}
					</button>
				))}
			</div>
			{/* Compose stays mounted, so switching tabs never loses writing. */}
			<div
				role="tabpanel"
				id="email-panel-compose"
				aria-labelledby="email-tab-compose"
				hidden={tab !== "compose"}
			>
				<Composer email={email} onLoad={loadEmail} />
			</div>
			<div
				role="tabpanel"
				id="email-panel-library"
				aria-labelledby="email-tab-library"
				hidden={tab !== "library"}
			>
				{tab === "library" && (
					<Library
						onOpen={openTemplate}
						onNew={newEmail}
						onDeleted={email.detach}
					/>
				)}
			</div>
			<ConfirmDialog
				open={afterConfirm !== null}
				title="Save changes first?"
				body="Unsaved changes will be lost."
				confirmLabel="Save"
				tone="primary"
				altLabel="Don't save"
				busy={false}
				error=""
				onAlt={() => {
					afterConfirm?.();
					setAfterConfirm(null);
				}}
				onConfirm={() => {
					const after = afterConfirm;
					setAfterConfirm(null);
					setTab("compose");
					if (after) email.saveFirst(after);
				}}
				onClose={() => setAfterConfirm(null)}
			/>
		</div>
	);
}

export default EmailWorkspace;
