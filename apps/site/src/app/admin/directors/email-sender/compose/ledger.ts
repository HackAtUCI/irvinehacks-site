import {
	GroupPreview,
	PersonSummary,
	RecipientSpec,
	groupKey,
	isDecisionGroup,
	normalizeEmail,
} from "./types";

type Field = keyof RecipientSpec;

const FIELD_NAMES: Record<Field, string> = { to: "To", cc: "Cc", bcc: "Bcc" };

export type PeopleRow = {
	id: string;
	label: string;
	/** Null until the group has been counted. */
	count: number | null;
	decision: boolean;
	note?: string;
};

export type CopyRow = {
	id: string;
	label: string;
	count: number;
	note?: string;
};

export type Ledger = {
	people: PeopleRow[];
	copies: CopyRow[];
	peopleCount: number;
	copyCount: number;
	/** Some group has no preview, so the counts here are incomplete. */
	uncounted: boolean;
	recipients: PersonSummary[];
};

export function buildLedger(
	spec: RecipientSpec,
	previews: Record<string, GroupPreview>,
): Ledger {
	const fields: Field[] = ["to", "cc", "bcc"];
	const ordered = new Map<string, PersonSummary>();
	const claimedBy = new Map<string, string>();
	const groupRows: PeopleRow[] = [];
	const typedRows: PeopleRow[] = [];
	let uncounted = false;

	for (const field of fields) {
		spec[field].forEach((item, index) => {
			if (item.type === "address") {
				const email = normalizeEmail(item.email);
				if (field === "to" && !ordered.has(email)) {
					ordered.set(email, { name: "", email });
				}
				return;
			}
			const preview = previews[groupKey(item)];
			if (!preview) uncounted = true;
			const label = preview?.label ?? "Group";
			let fresh = 0;
			for (const person of preview?.people ?? []) {
				const email = normalizeEmail(person.email);
				ordered.set(email, { name: person.name, email });
				if (!claimedBy.has(email)) {
					claimedBy.set(email, label);
					fresh += 1;
				}
			}
			const overlap = (preview?.count ?? 0) - fresh;
			groupRows.push({
				id: `${field}-${index}`,
				label: field === "to" ? label : `${FIELD_NAMES[field]} · ${label}`,
				count: preview ? fresh : null,
				decision: isDecisionGroup(item),
				note:
					overlap > 0
						? `${overlap} already counted in an earlier group`
						: undefined,
			});
		});
	}

	const typedTo = new Set<string>();
	spec.to.forEach((item, index) => {
		if (item.type !== "address") return;
		const email = normalizeEmail(item.email);
		const owner = claimedBy.get(email);
		const counted = !owner && !typedTo.has(email);
		typedTo.add(email);
		typedRows.push({
			id: `to-${index}`,
			label: item.email,
			count: counted ? 1 : 0,
			decision: false,
			note: owner ? `Already in ${owner}` : undefined,
		});
	});

	const copies: CopyRow[] = [];
	for (const field of ["cc", "bcc"] as const) {
		const seen = new Set<string>();
		spec[field].forEach((item, index) => {
			if (item.type !== "address") return;
			const email = normalizeEmail(item.email);
			const personalized = ordered.has(email);
			copies.push({
				id: `${field}-${index}`,
				label: `${FIELD_NAMES[field]} · ${item.email}`,
				count: personalized || seen.has(email) ? 0 : 1,
				note: personalized ? "Already gets a personalized email" : undefined,
			});
			seen.add(email);
		});
	}

	return {
		people: [...groupRows, ...typedRows],
		copies,
		peopleCount: ordered.size,
		copyCount: copies.reduce((sum, row) => sum + row.count, 0),
		uncounted,
		recipients: Array.from(ordered.values()),
	};
}
