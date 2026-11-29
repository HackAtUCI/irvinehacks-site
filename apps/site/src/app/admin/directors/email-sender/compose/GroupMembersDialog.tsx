import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";

import Dialog from "./Dialog";
import styles from "./composer.module.scss";
import { GroupPreview, normalizeEmail } from "./types";

const PAGE = 50;

interface GroupMembersDialogProps {
	preview: GroupPreview | null;
	onClose: () => void;
	typedTo: Set<string>;
}

function GroupMembersDialog({
	preview,
	onClose,
	typedTo,
}: GroupMembersDialogProps) {
	const [query, setQuery] = useState("");
	const [shown, setShown] = useState(PAGE);

	useEffect(() => {
		setQuery("");
		setShown(PAGE);
	}, [preview]);

	const matches = useMemo(() => {
		const people = preview?.people ?? [];
		const q = query.trim().toLowerCase();
		if (!q) return people;
		return people.filter(
			(p) =>
				p.name.toLowerCase().includes(q) || p.email.toLowerCase().includes(q),
		);
	}, [preview, query]);

	const count = preview?.count ?? 0;
	const visible = matches.slice(0, shown);

	return (
		<Dialog
			open={preview !== null}
			onClose={onClose}
			title={preview?.label ?? "Group"}
			subtitle={`${count} ${
				count === 1 ? "person" : "people"
			} · each gets their own email`}
			footer={
				<>
					<span className={styles.meta}>
						Showing {visible.length} of {matches.length}
					</span>
					<span className={styles.spacer} />
					{matches.length > shown && (
						<button
							type="button"
							className={styles.buttonGhost}
							onClick={() => setShown((n) => n + PAGE)}
						>
							Show {Math.min(PAGE, matches.length - shown)} more
						</button>
					)}
					<span className={styles.spacer} />
					<button
						type="button"
						className={styles.buttonSecondary}
						onClick={onClose}
					>
						Close
					</button>
				</>
			}
		>
			<label className={styles.search}>
				<Search size={16} aria-hidden />
				<input
					type="search"
					placeholder="Search name or email"
					aria-label="Search name or email"
					value={query}
					onChange={(event) => {
						setQuery(event.target.value);
						setShown(PAGE);
					}}
				/>
			</label>
			<div className={styles.tableWrap}>
				<table className={styles.membersTable}>
					<thead>
						<tr>
							<th scope="col">Name</th>
							<th scope="col">Email</th>
						</tr>
					</thead>
					<tbody>
						{visible.map((person) => (
							<tr key={person.email}>
								<td className={styles.memberName}>{person.name || "—"}</td>
								<td>
									<span className={styles.memberEmail}>{person.email}</span>
									{!person.name && <span className={styles.tag}>No name</span>}
									{typedTo.has(normalizeEmail(person.email)) && (
										<span className={styles.tag}>Also typed in To</span>
									)}
								</td>
							</tr>
						))}
						{visible.length === 0 && (
							<tr>
								<td colSpan={2} className={styles.tableEmpty}>
									{query
										? `Nobody matches “${query}”`
										: "Nobody is in this group yet"}
								</td>
							</tr>
						)}
					</tbody>
				</table>
			</div>
		</Dialog>
	);
}

export default GroupMembersDialog;
