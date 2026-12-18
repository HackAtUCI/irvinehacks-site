import { ReactNode, useMemo, useState } from "react";
import { Search, Trash2 } from "lucide-react";
import clsx from "clsx";

import ConfirmDialog from "../compose/ConfirmDialog";
import composer from "../compose/composer.module.scss";
import { Template } from "../compose/types";
import useTemplates from "../compose/useTemplates";
import useTimeAgo from "../compose/useTimeAgo";
import styles from "./library.module.scss";

interface LibraryProps {
	onOpen: (template: Template) => void;
	onNew: () => void;
	onDeleted: (id: string) => void;
}

function plainText(html: string): string {
	const { body } = new DOMParser().parseFromString(html, "text/html");
	return (body.textContent ?? "").replace(/\s+/g, " ").trim();
}

function Library({ onOpen, onNew, onDeleted }: LibraryProps) {
	const { templates, loading, error, retrying, retry, remove } = useTemplates();
	const ago = useTimeAgo();
	const [search, setSearch] = useState("");
	const [deleting, setDeleting] = useState<Template | null>(null);
	const [busy, setBusy] = useState(false);
	const [deleteError, setDeleteError] = useState("");

	const rows = useMemo(
		() =>
			templates.map((template) => ({
				template,
				subject: plainText(template.subject_html),
			})),
		[templates],
	);
	const lastEdited = ({ updated_at, updated_by_name }: Template) =>
		updated_by_name
			? `${ago(updated_at)} by ${updated_by_name}`
			: "Not edited yet";

	const query = search.trim().toLowerCase();
	const shown = rows.filter(({ template, subject }) =>
		[template.name, subject].some((text) => text.toLowerCase().includes(query)),
	);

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

	let message: ReactNode = null;
	if (loading) {
		message = "Loading templates…";
	} else if (error) {
		message = (
			<>
				Couldn&apos;t load templates.{" "}
				<button type="button" className={composer.inlineAction} onClick={retry}>
					{retrying ? "Trying again…" : "Try again."}
				</button>
			</>
		);
	} else if (templates.length === 0) {
		message = "No templates yet. Save one from Compose.";
	} else if (shown.length === 0) {
		message = `No templates match “${search.trim()}”.`;
	}

	return (
		<div className={styles.library}>
			<div className={clsx(composer.search, styles.search)}>
				<Search size={16} aria-hidden />
				<input
					type="search"
					aria-label="Search templates"
					placeholder="Search templates"
					value={search}
					onChange={(event) => setSearch(event.target.value)}
				/>
			</div>

			<section aria-labelledby="library-templates">
				<div className={styles.sectionHeader}>
					<h2 id="library-templates" className={styles.sectionTitle}>
						Templates
					</h2>
					{!loading && !error && (
						<span className={styles.sectionCount}>{templates.length}</span>
					)}
					<button
						type="button"
						className={composer.buttonPrimary}
						onClick={onNew}
					>
						New email
					</button>
				</div>
				<div className={styles.tableCard}>
					<table className={styles.table}>
						<thead>
							<tr>
								<th scope="col">Name</th>
								<th scope="col" className={styles.wideOnly}>
									Subject
								</th>
								<th scope="col" className={clsx(styles.wideOnly, styles.date)}>
									Last edited
								</th>
								<th scope="col" className={styles.number}>
									People
								</th>
								<th
									scope="col"
									className={styles.actions}
									aria-label="Delete"
								/>
							</tr>
						</thead>
						<tbody>
							{shown.map(({ template, subject }) => (
								<tr key={template.id}>
									<td>
										<button
											type="button"
											className={styles.name}
											title={template.name}
											onClick={() => onOpen(template)}
										>
											{template.name}
										</button>
										<p className={styles.narrowDetails}>
											{subject || "No subject"}
											<br />
											{template.updated_by_name && "Last edited "}
											{lastEdited(template)}
										</p>
									</td>
									<td className={styles.wideOnly}>{subject || "No subject"}</td>
									<td className={clsx(styles.wideOnly, styles.date)}>
										{lastEdited(template)}
									</td>
									<td className={styles.number}>{template.people}</td>
									<td className={styles.actions}>
										{template.deletable && (
											<button
												type="button"
												className={composer.iconButton}
												aria-label={`Delete template ${template.name}`}
												title="Delete template"
												onClick={() => {
													setDeleteError("");
													setDeleting(template);
												}}
											>
												<Trash2 size={16} aria-hidden />
											</button>
										)}
									</td>
								</tr>
							))}
						</tbody>
					</table>
					{message && (
						<p className={styles.message} role="status">
							{message}
						</p>
					)}
				</div>
			</section>

			<section aria-labelledby="library-sent">
				<div className={styles.sectionHeader}>
					<h2 id="library-sent" className={styles.sectionTitle}>
						Sent
					</h2>
					<span className={styles.sectionCount}>0</span>
				</div>
				<div className={styles.tableCard}>
					<table className={styles.table}>
						<thead>
							<tr>
								<th scope="col">Subject</th>
								<th scope="col" className={styles.wideOnly}>
									To
								</th>
								<th scope="col" className={styles.wideOnly}>
									Sent by
								</th>
								<th scope="col">When</th>
								<th scope="col" className={styles.number}>
									Delivered
								</th>
							</tr>
						</thead>
					</table>
					<p className={styles.message}>
						Nothing sent yet. Emails you send from Compose will show up here.
					</p>
				</div>
			</section>

			<ConfirmDialog
				open={deleting !== null}
				title={`Delete “${deleting?.name ?? ""}”?`}
				body="This removes it for every director. Emails made from it aren't affected."
				confirmLabel="Delete template"
				busy={busy}
				error={deleteError}
				onConfirm={confirmDelete}
				onClose={() => setDeleting(null)}
			/>
		</div>
	);
}

export default Library;
