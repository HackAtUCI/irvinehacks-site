export const volunteerTasks = [
	{ value: "setup_inventory", text: "Event Setup + Inventory Run" },
	{ value: "teardown", text: "Event Teardown" },
	{ value: "floor_security", text: "Floor Monitoring/Security" },
	{ value: "food_service", text: "Food Service" },
	{ value: "info_snack_table", text: "Information + Snack Table" },
	{ value: "social_events", text: "Social Events Execution" },
	{ value: "sponsor_support", text: "Sponsor Damage Control" },
	{ value: "workshop_support", text: "Workshop Damage Control" },
];

export const hackEvents = [
	{ value: "irvinehacks_2026", text: "IrvineHacks ‘26", row: 0 },
	{ value: "intern_recruitment_2026", text: "Intern Recruitment ‘26", row: 0 },
	{
		value: "organizer_recruitment_2026",
		text: "Organizer Recruitment ‘26",
		row: 0,
	},
	{ value: "celebrate_uci_2026", text: "Celebrate UCI 4/26", row: 1 },
	{ value: "ics_club_fair_2026", text: "Spring ‘26 ICS Club Fair", row: 1 },
	{ value: "intro_to_git_2026", text: "Intro to Git WkShp 10/26", row: 1 },
	{ value: "msba_workshop_2026", text: "Hack x UCI MSBA WkShp 4/26", row: 2 },
	{ value: "ics_bonfire_2026", text: "ICS Bonfire 9/26", row: 2 },
	{ value: "spacex_2026", text: "SpaceX Event 10/26", row: 2 },
	{ value: "cha_fundraiser_2026", text: "Cha for Tea Fundraiser 9/26", row: 3 },
	{ value: "zothacks_2026", text: "ZotHacks 2026", row: 3 },
	{ value: "starter_pack_2026", text: "Starter Pack WkShp ‘26", row: 3 },
];

export const MIN_HOURS = 10;
export const MAX_HOURS = 33;
export const FIRST_HOUR = 7;
export const LAST_HOUR = 23;

export const shiftDays = [
	{
		name: "friday_availability",
		day: "Friday",
		heading: "Fri 2/12",
		summary: "Friday, February 12 — 2 PM–12 AM",
		startHour: 14,
		endHour: 24,
	},
	{
		name: "saturday_availability",
		day: "Saturday",
		heading: "Sat 2/13",
		summary: "Saturday, February 13 — 7 AM–12 AM",
		startHour: 7,
		endHour: 24,
	},
	{
		name: "sunday_availability",
		day: "Sunday",
		heading: "Sun 2/14",
		summary: "Sunday, February 14 — 7 AM–3 PM",
		startHour: 7,
		endHour: 15,
	},
] as const;
