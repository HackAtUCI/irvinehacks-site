import { Node } from "@tiptap/react";

import { FIELDS, fieldLabel } from "./types";

const FIELD_KEYS = new Set<string>(FIELDS.map((f) => f.key));

export const FIELD_CHIP_CLASS = "composer-field-chip";

export const FIELD_CHIP_NODE = "fieldChip";

const FieldChip = Node.create({
	name: FIELD_CHIP_NODE,
	group: "inline",
	inline: true,
	atom: true,
	selectable: true,
	draggable: false,

	addAttributes() {
		return {
			field: {
				default: null,
				parseHTML: (element) => element.getAttribute("data-field"),
				renderHTML: (attributes) => ({ "data-field": attributes.field }),
			},
		};
	},

	parseHTML() {
		return [
			{
				tag: "span[data-field]",
				getAttrs: (element) =>
					FIELD_KEYS.has(
						(element as HTMLElement).getAttribute("data-field") ?? "",
					)
						? null
						: false,
			},
		];
	},

	renderHTML({ node }) {
		const field = node.attrs.field as string;
		return ["span", { "data-field": field }, fieldLabel(field) ?? field];
	},

	renderText({ node }) {
		return `{${fieldLabel(node.attrs.field) ?? node.attrs.field}}`;
	},

	addNodeView() {
		return ({ node }) => {
			const dom = document.createElement("span");
			const field = node.attrs.field as string;
			dom.className = FIELD_CHIP_CLASS;
			dom.contentEditable = "false";
			dom.setAttribute("data-field", field);
			dom.setAttribute("aria-label", `${fieldLabel(field) ?? field} field`);
			dom.textContent = `{ ${field} }`;
			return { dom };
		};
	},
});

export default FieldChip;
