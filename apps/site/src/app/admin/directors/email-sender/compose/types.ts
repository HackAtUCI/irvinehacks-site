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

/** Stable cache key for a group's preview. */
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
