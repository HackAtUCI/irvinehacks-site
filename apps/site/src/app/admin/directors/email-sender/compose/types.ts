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
	people: number;
	deletable: boolean;
};
export type Origin =
	| { kind: "new" }
	| { kind: "template"; id: string; name: string }
	| {
			kind: "draft";
			id: string;
			name: string;
			revision: number;
			savedAt: string;
	  };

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
