import { useState } from "react";

import Button from "@cloudscape-design/components/button";
import FormField from "@cloudscape-design/components/form-field";
import Input from "@cloudscape-design/components/input";
import Link from "@cloudscape-design/components/link";
import SpaceBetween from "@cloudscape-design/components/space-between";
import TokenGroup from "@cloudscape-design/components/token-group";

import GroupBuilderModal from "./GroupBuilderModal";
import GroupPreviewModal from "./GroupPreviewModal";
import {
	EMAIL_PATTERN,
	GroupItem,
	GroupPreview,
	RecipientItem,
	groupKey,
} from "./types";

interface RecipientFieldProps {
	label: string;
	items: RecipientItem[];
	onChange: (items: RecipientItem[]) => void;
	/** Preview data for groups, keyed by `groupKey`. */
	previews: Record<string, GroupPreview>;
	onPreviewLoaded: (key: string, preview: GroupPreview) => void;
}

function RecipientField({
	label,
	items,
	onChange,
	previews,
	onPreviewLoaded,
}: RecipientFieldProps) {
	const [text, setText] = useState("");
	const [error, setError] = useState("");
	const [builderOpen, setBuilderOpen] = useState(false);
	const [previewing, setPreviewing] = useState<GroupPreview | null>(null);

	const commit = (raw: string = text) => {
		const email = raw.trim();
		if (!email) {
			setText("");
			setError("");
			return;
		}
		if (!EMAIL_PATTERN.test(email)) {
			setError("Enter a valid email address");
			return;
		}
		const exists = items.some(
			(i) =>
				i.type === "address" && i.email.toLowerCase() === email.toLowerCase(),
		);
		if (!exists) {
			onChange([...items, { type: "address", email }]);
		}
		setText("");
		setError("");
	};

	const handleAddGroup = (group: GroupItem, preview: GroupPreview) => {
		const key = groupKey(group);
		// Intentional: the cache is shared by To/Cc/Bcc, and the freshly fetched
		// preview is the latest count for this group, so always overwrite it.
		onPreviewLoaded(key, preview);
		if (!items.some((i) => i.type !== "address" && groupKey(i) === key)) {
			onChange([...items, group]);
		}
		setBuilderOpen(false);
	};

	const tokens = items.map((item) => {
		if (item.type === "address") {
			return { label: item.email };
		}
		const preview = previews[groupKey(item)];
		return {
			label: preview ? `${preview.label} · ${preview.count}` : "Group",
		};
	});

	// TokenGroup labels are plain strings, so group previews open from links.
	const groupPreviews = items.flatMap((item) => {
		if (item.type === "address") return [];
		const key = groupKey(item);
		return previews[key] ? [{ key, preview: previews[key] }] : [];
	});

	return (
		<>
			<FormField label={label} errorText={error}>
				<SpaceBetween size="xs">
					<SpaceBetween size="xs" direction="horizontal">
						<Input
							value={text}
							placeholder="Add an email address"
							invalid={!!error}
							onChange={({ detail }) => {
								if (detail.value.endsWith(",")) {
									commit(detail.value.slice(0, -1));
									return;
								}
								setText(detail.value);
								setError("");
							}}
							onKeyDown={({ detail }) => {
								if (detail.key === "Enter") {
									commit();
								}
							}}
							onBlur={() => commit()}
						/>
						<Button iconName="add-plus" onClick={() => setBuilderOpen(true)}>
							Group
						</Button>
					</SpaceBetween>
					{tokens.length > 0 && (
						<TokenGroup
							items={tokens}
							onDismiss={({ detail }) =>
								onChange(items.filter((_, i) => i !== detail.itemIndex))
							}
							i18nStrings={{
								limitShowMore: "Show more",
								limitShowFewer: "Show fewer",
							}}
						/>
					)}
					{groupPreviews.length > 0 && (
						<SpaceBetween size="xs" direction="horizontal">
							{groupPreviews.map(({ key, preview }) => (
								<Link key={key} onFollow={() => setPreviewing(preview)}>
									{`View ${preview.label}`}
								</Link>
							))}
						</SpaceBetween>
					)}
				</SpaceBetween>
			</FormField>
			<GroupBuilderModal
				visible={builderOpen}
				onDismiss={() => setBuilderOpen(false)}
				onAdd={handleAddGroup}
			/>
			<GroupPreviewModal
				preview={previewing}
				onDismiss={() => setPreviewing(null)}
			/>
		</>
	);
}

export default RecipientField;
