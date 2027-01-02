import { defineType, defineField } from "sanity";
import { Newspaper } from "lucide-react";

export default defineType({
	name: "irvinehacksHackerScoringGuidelines",
	title: "IrvineHacks Hacker Scoring Guidelines",
	icon: Newspaper,
	type: "document",
	fields: [
		defineField({
			name: "guidelines",
			title: "Guidelines",
			type: "object",
			fields: [
				defineField({
					name: "frq_guideline",
					title: "FRQ Guideline",
					type: "array",
					of: [{ type: "block" }],
				}),
				defineField({
					name: "prev_experience",
					title: "Previous Experience",
					type: "array",
					of: [{ type: "block" }],
				}),
				defineField({
					name: "frq_curiosity",
					title: "FRQ Curiosity",
					type: "array",
					of: [{ type: "block" }],
				}),
				defineField({
					name: "frq_teamwork",
					title: "FRQ Teamwork",
					type: "array",
					of: [{ type: "block" }],
				}),
				defineField({
					name: "frq_slurpee",
					title: "FRQ Slurpee",
					type: "array",
					of: [{ type: "block" }],
				}),
			],
			options: {
				collapsible: true,
				collapsed: false,
			},
		}),
	],
});
