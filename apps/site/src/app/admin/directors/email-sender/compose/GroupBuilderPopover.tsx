import axios from "axios";

import {
	CSSProperties,
	useEffect,
	useId,
	useMemo,
	useRef,
	useState,
} from "react";
import { AlertTriangle, ChevronDown, ChevronRight } from "lucide-react";

import useComposeOptions from "@/lib/admin/useComposeOptions";
import MultiSelect from "./MultiSelect";
import styles from "./composer.module.scss";
import {
	GroupItem,
	GroupPreview,
	decisionKnows,
	groupKey,
	groupNoun,
} from "./types";

const NOT_APPLIED = "__not_applied__";
const SAMPLE_SIZE = 4;

interface GroupBuilderPopoverProps {
	initial?: GroupItem;
	fieldLabel: string;
	style: CSSProperties;
	onSave: (group: GroupItem, preview: GroupPreview) => void;
	onRemove?: () => void;
	onCancel: () => void;
	onSeeAll: (preview: GroupPreview) => void;
}

function GroupBuilderPopover({
	initial,
	fieldLabel,
	style,
	onSave,
	onRemove,
	onCancel,
	onSeeAll,
}: GroupBuilderPopoverProps) {
	const { roles, filters, loading, error } = useComposeOptions();
	const [selection, setSelection] = useState<string | null>(() => {
		if (!initial) return null;
		return initial.type === "role" ? initial.role : NOT_APPLIED;
	});
	const [statuses, setStatuses] = useState<string[]>(
		initial?.type === "role" ? initial.statuses : [],
	);
	const [decisions, setDecisions] = useState<string[]>(
		initial?.type === "role" ? initial.decisions : [],
	);
	const [fetched, setFetched] = useState<{
		key: string;
		preview: GroupPreview;
	} | null>(null);
	const [previewError, setPreviewError] = useState(false);
	const rootRef = useRef<HTMLDivElement>(null);
	const roleRef = useRef<HTMLSelectElement>(null);
	const titleId = useId();
	const roleId = useId();
	const cancelRef = useRef(onCancel);
	cancelRef.current = onCancel;

	const roleInfo = roles.find((r) => r.role === selection);
	const isApplicantRole = roleInfo?.is_applicant;

	const group: GroupItem | null = useMemo(() => {
		if (selection === null) return null;
		if (selection === NOT_APPLIED) return { type: "not_applied" };
		if (!roleInfo) return null;
		return {
			type: "role",
			role: selection,
			statuses: isApplicantRole ? statuses : [],
			decisions: isApplicantRole ? decisions : [],
		};
	}, [selection, statuses, decisions, roleInfo, isApplicantRole]);

	const preview =
		group && fetched && fetched.key === groupKey(group)
			? fetched.preview
			: null;

	useEffect(() => {
		setPreviewError(false);
		if (!group) return undefined;
		const key = groupKey(group);
		let cancelled = false;
		axios
			.post<GroupPreview>("/api/director/compose/groups/preview", group)
			.then((res) => {
				if (!cancelled) setFetched({ key, preview: res.data });
			})
			.catch(() => {
				if (!cancelled) setPreviewError(true);
			});
		return () => {
			cancelled = true;
		};
	}, [group]);

	useEffect(() => {
		roleRef.current?.focus();
		const onPointerDown = (event: PointerEvent) => {
			const target = event.target as Element;
			if (target.closest("dialog")) return;
			if (!rootRef.current?.contains(target)) cancelRef.current();
		};
		document.addEventListener("pointerdown", onPointerDown);
		return () => document.removeEventListener("pointerdown", onPointerDown);
	}, []);

	const showFilters = !!isApplicantRole;
	const noun = groupNoun(group, preview?.count ?? 2);

	return (
		<div
			ref={rootRef}
			className={styles.popover}
			style={style}
			role="dialog"
			aria-labelledby={titleId}
			onKeyDown={(event) => {
				if (event.key === "Escape") {
					event.preventDefault();
					onCancel();
				}
			}}
		>
			<div className={styles.popoverHeader}>
				<h3 id={titleId} className={styles.popoverTitle}>
					{initial ? "Edit group" : "Add group"}
				</h3>
				<span className={styles.meta}>in {fieldLabel}</span>
			</div>

			{error && (
				<div className={styles.noticeError} role="alert">
					Couldn&apos;t load roles and filters. Close this and try again.
				</div>
			)}

			<div className={styles.formField}>
				<label htmlFor={roleId} className={styles.formLabel}>
					Role
				</label>
				<div className={styles.nativeSelect}>
					<select
						id={roleId}
						ref={roleRef}
						value={selection ?? ""}
						disabled={loading}
						onChange={(event) => {
							setSelection(event.target.value || null);
							setStatuses([]);
							setDecisions([]);
						}}
					>
						<option value="" disabled>
							{loading ? "Loading roles…" : "Choose a role"}
						</option>
						{roles.map((r) => (
							<option key={r.role} value={r.role}>
								{r.role}
							</option>
						))}
						<option value={NOT_APPLIED}>Started but didn&apos;t apply</option>
					</select>
					<ChevronDown size={16} aria-hidden className={styles.selectChevron} />
				</div>
			</div>

			{showFilters && (
				<>
					<div className={styles.formField}>
						<span className={styles.formLabel}>Status</span>
						<MultiSelect
							label="Status"
							options={filters.statuses}
							selected={statuses}
							onChange={setStatuses}
							placeholder="Any status"
							tone="status"
						/>
					</div>
					<div className={styles.formField}>
						<span className={styles.formLabel}>Decision</span>
						<MultiSelect
							label="Decision"
							options={filters.decisions}
							selected={decisions}
							onChange={setDecisions}
							placeholder="Any decision"
							tone="decision"
						/>
					</div>
				</>
			)}

			{group && group.type === "role" && group.decisions.length > 0 && (
				<div className={styles.noticeDecision}>
					<AlertTriangle size={16} aria-hidden className={styles.noticeIcon} />
					<p>
						Decisions aren&apos;t public until they&apos;re released. These{" "}
						{groupNoun(group, 2)} may not know {decisionKnows(group)} yet.
					</p>
				</div>
			)}

			{group && (
				<>
					<hr className={styles.rule} />
					{previewError ? (
						<div className={styles.noticeError} role="alert">
							Couldn&apos;t count this group. Change a filter to try again.
						</div>
					) : (
						<>
							<p className={styles.matchCount} aria-live="polite">
								{preview ? (
									<>
										<strong>{preview.count}</strong> {noun} match
									</>
								) : (
									<span className={styles.meta}>Counting…</span>
								)}
							</p>
							{preview && preview.count > 0 && (
								<div className={styles.matchList}>
									{preview.people.slice(0, SAMPLE_SIZE).map((person) => (
										<div key={person.email} className={styles.matchRow}>
											<span className={styles.matchName}>
												{person.name || "No name"}
											</span>
											<span className={styles.matchEmail}>{person.email}</span>
										</div>
									))}
									<button
										type="button"
										className={styles.seeAll}
										onClick={() => onSeeAll(preview)}
									>
										See all {preview.count} {noun}
										<ChevronRight size={14} aria-hidden />
									</button>
								</div>
							)}
						</>
					)}
				</>
			)}

			<div className={styles.popoverFooter}>
				{onRemove && (
					<button
						type="button"
						className={styles.buttonGhostDanger}
						onClick={onRemove}
					>
						Remove group
					</button>
				)}
				<span className={styles.spacer} />
				<button
					type="button"
					className={styles.buttonSecondary}
					onClick={onCancel}
				>
					Cancel
				</button>
				<button
					type="button"
					className={styles.buttonPrimary}
					disabled={!group || !preview}
					onClick={() => group && preview && onSave(group, preview)}
				>
					{initial ? "Save" : "Add group"}
				</button>
			</div>
		</div>
	);
}

export default GroupBuilderPopover;
