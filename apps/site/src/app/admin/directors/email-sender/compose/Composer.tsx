import { useState } from "react";

import Box from "@cloudscape-design/components/box";
import Link from "@cloudscape-design/components/link";
import SpaceBetween from "@cloudscape-design/components/space-between";

import RecipientField from "./RecipientField";
import {
	GroupPreview,
	RecipientItem,
	RecipientSpec,
	groupKey,
} from "./types";

type Field = keyof RecipientSpec;

function Composer() {
	const [spec, setSpec] = useState<RecipientSpec>({
		to: [],
		cc: [],
		bcc: [],
	});
	const [previews, setPreviews] = useState<Record<string, GroupPreview>>({});
	const [showCcBcc, setShowCcBcc] = useState(false);

	const setField = (field: Field) => (items: RecipientItem[]) =>
		setSpec((prev) => ({ ...prev, [field]: items }));

	const onPreviewLoaded = (key: string, preview: GroupPreview) =>
		setPreviews((prev) => ({ ...prev, [key]: preview }));

	// Approximate: sums token counts without deduplicating across fields.
	const total = (Object.values(spec) as RecipientItem[][])
		.flat()
		.reduce(
			(sum, item) =>
				sum +
				(item.type === "address" ? 1 : (previews[groupKey(item)]?.count ?? 0)),
			0,
		);

	const field = (name: Field, label: string) => (
		<RecipientField
			label={label}
			items={spec[name]}
			onChange={setField(name)}
			previews={previews}
			onPreviewLoaded={onPreviewLoaded}
		/>
	);

	return (
		<SpaceBetween size="m">
			{field("to", "To")}
			{!showCcBcc && (
				<Link onFollow={() => setShowCcBcc(true)}>Cc Bcc</Link>
			)}
			{showCcBcc && (
				<>
					{field("cc", "Cc")}
					{field("bcc", "Bcc")}
				</>
			)}
			<Box color="text-body-secondary">
				{total} recipient{total === 1 ? "" : "s"}
			</Box>
		</SpaceBetween>
	);
}

export default Composer;
