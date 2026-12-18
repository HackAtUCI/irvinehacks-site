export type RoleGroup = {
	type: "role";
	role: string;
	statuses: string[];
	decisions: string[];
};
export type NotAppliedGroup = { type: "not_applied" };
export type AddressItem = { type: "address"; email: string };
export type GroupItem = RoleGroup | NotAppliedGroup;
export type RecipientItem = AddressItem | GroupItem;
export type RecipientSpec = {
	to: RecipientItem[];
	cc: RecipientItem[];
	bcc: RecipientItem[];
};

export type PersonSummary = { name: string; email: string };
export type GroupPreview = {
	count: number;
	label: string;
	people: PersonSummary[];
};

export type RoleOption = { role: string; is_applicant: boolean };
export type FilterOptions = { statuses: string[]; decisions: string[] };

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function groupKey(group: GroupItem): string {
	return group.type === "role"
		? JSON.stringify([
				"role",
				group.role,
				[...group.statuses].sort(),
				[...group.decisions].sort(),
		  ])
		: "not_applied";
}

export const FIELDS = [
	{ key: "first_name", label: "First name" },
	{ key: "last_name", label: "Last name" },
	{ key: "email", label: "Email" },
	{ key: "role", label: "Role" },
	{ key: "status", label: "Status" },
	{ key: "decision", label: "Decision" },
] as const;
export type FieldKey = (typeof FIELDS)[number]["key"];

export function fieldLabel(key: string): string | undefined {
	return FIELDS.find((f) => f.key === key)?.label;
}

export type EmailContent = {
	subject_html: string;
	body_html: string;
	recipients: RecipientSpec;
	include_signature: boolean;
};
export const EMPTY_EMAIL: EmailContent = {
	subject_html: "",
	body_html: "",
	recipients: { to: [], cc: [], bcc: [] },
	include_signature: true,
};
export type Template = EmailContent & {
	id: string;
	name: string;
	updated_at: string;
	/** Null for a starter template nobody has edited. */
	updated_by_name: string | null;
	people: number;
	deletable: boolean;
};
export type Origin =
	| { kind: "new" }
	| { kind: "template"; id: string; name: string };

export type ComposeDraft = EmailContent & { preview_email?: string };
export type RenderedEmail = { to: string; subject: string; html: string };
export type ComposePreview = {
	total: number;
	cc: string[];
	bcc: string[];
	blank_fields: Record<string, number>;
	sample: RenderedEmail | null;
};

export function humanize(value: string): string {
	const words = value.replace(/_/g, " ").toLowerCase();
	return words.charAt(0).toUpperCase() + words.slice(1);
}

export function normalizeEmail(email: string): string {
	return email.trim().toLowerCase();
}

export function isDecisionGroup(item: RecipientItem): boolean {
	return item.type === "role" && item.decisions.length > 0;
}

export function groupNoun(group: GroupItem | null, count: number): string {
	if (!group || group.type === "not_applied") {
		return count === 1 ? "person" : "people";
	}
	const role = group.role.toLowerCase();
	return count === 1 ? role : `${role}s`;
}

export function decisionKnows(group: GroupItem): string {
	if (group.type !== "role") return "their decision";
	const [only] = group.decisions;
	return group.decisions.length === 1 &&
		["ACCEPTED", "WAITLISTED", "REJECTED"].includes(only)
		? `they're ${humanize(only).toLowerCase()}`
		: "their decision";
}

/** Whether the HTML holds no text and no fields, so the API sees it as empty. */
export function isBlankHtml(html: string): boolean {
	if (html.includes("data-field")) return false;
	const text = html.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ");
	return text.trim() === "";
}

export type Sender = {
	key: string;
	label: string;
	email: string;
	name: string;
};
export type SenderOptions = { senders: Sender[]; reply_to: string };
export type SendRequest = EmailContent & {
	sender: string;
	template_id: string | null;
	skip_received: boolean;
};
export type SendEstimate = { total: number; already_received: number };
export type SendCreated = { send_id: string; total: number; skipped: number };
export type BatchResult = {
	processed: number;
	remaining: number;
	complete: boolean;
	sent_count: number;
	failed: string[];
};
export type SendStatus = {
	id: string;
	subject: string;
	to_summary: string;
	sent_by_name: string | null;
	started_at: string;
	total: number;
	sent_count: number;
	failed: string[];
	complete: boolean;
};

/** All-caps placeholders like [VENUE] that a director still needs to fill in. */
export function unfilledBrackets(...htmls: string[]): string[] {
	const found = new Set<string>();
	for (const html of htmls) {
		const text = html.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ");
		for (const match of text.matchAll(/\[[A-Z][A-Z0-9 &/_'-]{0,58}\]/g)) {
			found.add(match[0]);
		}
	}
	return Array.from(found);
}

export function subjectText(html: string): string {
	const { body } = new DOMParser().parseFromString(html, "text/html");
	body.querySelectorAll("[data-field]").forEach((chip) => {
		chip.textContent = `{${chip.textContent ?? ""}}`;
	});
	return (body.textContent ?? "").replace(/\s+/g, " ").trim();
}
