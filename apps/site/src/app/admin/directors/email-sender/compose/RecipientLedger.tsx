import { useId } from "react";

import { AlertTriangle } from "lucide-react";
import clsx from "clsx";

import { blankFieldMessage } from "./PreviewPanel";
import styles from "./composer.module.scss";
import { Ledger } from "./ledger";
import {
	ComposePreview,
	GroupItem,
	GroupPreview,
	RecipientSpec,
	decisionKnows,
	groupKey,
	groupNoun,
	isDecisionGroup,
} from "./types";

interface RecipientLedgerProps {
	ledger: Ledger;
	spec: RecipientSpec;
	previews: Record<string, GroupPreview>;
	preview: ComposePreview | null;
	pending: boolean;
	error: boolean;
	onRetry: () => void;
}

export type Totals = { people: number; copies: number; total: number };

export function ledgerTotals(
	ledger: Ledger,
	preview: ComposePreview | null,
	stale: boolean,
): Totals {
	const exact = stale ? null : preview;
	const people = exact?.total ?? ledger.peopleCount;
	const copies = exact
		? exact.cc.length + exact.bcc.length
		: ledger.copyCount;
	return { people, copies, total: people + copies };
}

function RecipientLedger({
	ledger,
	spec,
	previews,
	preview,
	pending,
	error,
	onRetry,
}: RecipientLedgerProps) {
	const titleId = useId();
	const totals = ledgerTotals(ledger, preview, pending || error);
	const empty = ledger.people.length === 0 && ledger.copies.length === 0;

	const decisionGroups = new Map<string, GroupItem>();
	for (const item of [...spec.to, ...spec.cc, ...spec.bcc]) {
		if (item.type !== "address" && isDecisionGroup(item)) {
			decisionGroups.set(groupKey(item), item);
		}
	}

	return (
		<section
			className={styles.ledger}
			aria-labelledby={titleId}
			aria-busy={pending}
		>
			<div>
				<h2 id={titleId} className={styles.cardTitle}>
					Email Count
				</h2>
			</div>

			{empty ? (
				<p className={styles.emptyState}>
					Add a group or an address to To and the count shows up here.
				</p>
			) : (
				<>
					{ledger.people.length > 0 && (
						<div className={styles.ledgerSection}>
							{ledger.people.map((row) => (
								<div key={row.id} className={styles.ledgerRow}>
									<div className={styles.ledgerRowText}>
										<span
											className={clsx(
												styles.ledgerRowLabel,
												row.decision && styles.ledgerRowDecision,
											)}
										>
											{row.label}
										</span>
										{row.note && (
											<span className={styles.ledgerRowNote}>{row.note}</span>
										)}
									</div>
									<span
										className={clsx(
											styles.count,
											row.count === 0 && styles.countMuted,
										)}
									>
										{row.count}
									</span>
								</div>
							))}
							{totals.copies > 0 && (
								<div className={clsx(styles.ledgerRow, styles.ledgerSubtotal)}>
									<span>People</span>
									<span className={styles.count}>{totals.people}</span>
								</div>
							)}
						</div>
					)}

					{ledger.copies.length > 0 && (
						<>
							<hr className={styles.rule} />
							<div className={styles.ledgerSection}>
								<p className={styles.sectionLabel}>
									Copies · one each, not personalized
								</p>
								{ledger.copies.map((row) => (
									<div key={row.id} className={styles.ledgerRow}>
										<div className={styles.ledgerRowText}>
											<span className={styles.ledgerRowLabel}>{row.label}</span>
											{row.note && (
												<span className={styles.ledgerRowNote}>{row.note}</span>
											)}
										</div>
										<span
											className={clsx(
												styles.count,
												row.count === 0 && styles.countMuted,
											)}
										>
											{row.count}
										</span>
									</div>
								))}
							</div>
						</>
					)}

					<hr className={styles.rule} />
					<div className={styles.ledgerTotal}>
						<span>Total emails</span>
						<span className={styles.totalNumber} aria-live="polite">
							{totals.total}
						</span>
					</div>
				</>
			)}

			{error && (
				<div className={styles.noticeError} role="alert">
					<p>
						Couldn&apos;t get the exact count. The numbers above are an
						estimate.
					</p>
					<button
						type="button"
						className={styles.buttonGhost}
						onClick={onRetry}
					>
						Try again
					</button>
				</div>
			)}

			{Array.from(decisionGroups.entries()).map(([key, group]) => {
				const count = previews[key]?.count ?? 0;
				return (
					<div key={key} className={styles.noticeDecision}>
						<AlertTriangle
							size={16}
							aria-hidden
							className={styles.noticeIcon}
						/>
						<p>
							{count} {groupNoun(group, count)} {count === 1 ? "is" : "are"}{" "}
							picked by decision, which isn&apos;t released yet. They may not
							know {decisionKnows(group)}.
						</p>
					</div>
				);
			})}

			{Object.entries(preview?.blank_fields ?? {}).map(([field, count]) => (
				<div key={field} className={styles.noticeNeutral}>
					<AlertTriangle size={16} aria-hidden className={styles.noticeIcon} />
					<p>{blankFieldMessage(field, count)}</p>
				</div>
			))}
		</section>
	);
}

export default RecipientLedger;
