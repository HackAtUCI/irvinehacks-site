import axios from "axios";

import { useEffect, useMemo, useState } from "react";

import Alert from "@cloudscape-design/components/alert";
import Box from "@cloudscape-design/components/box";
import Button from "@cloudscape-design/components/button";
import FormField from "@cloudscape-design/components/form-field";
import Modal from "@cloudscape-design/components/modal";
import Multiselect from "@cloudscape-design/components/multiselect";
import Select from "@cloudscape-design/components/select";
import SpaceBetween from "@cloudscape-design/components/space-between";

import useComposeOptions from "@/lib/admin/useComposeOptions";
import { GroupItem, GroupPreview, groupKey } from "./types";

const NOT_APPLIED = "__not_applied__";

interface GroupBuilderModalProps {
	visible: boolean;
	onDismiss: () => void;
	onAdd: (group: GroupItem, preview: GroupPreview) => void;
}

function toOptions(values: string[]) {
	return values.map((v) => ({ label: v, value: v }));
}

function GroupBuilderModal({
	visible,
	onDismiss,
	onAdd,
}: GroupBuilderModalProps) {
	const { roles, filters, loading, error } = useComposeOptions();
	const [selection, setSelection] = useState<string | null>(null);
	const [statuses, setStatuses] = useState<string[]>([]);
	const [decisions, setDecisions] = useState<string[]>([]);
	// Keep the fetched preview together with the group key it belongs to.
	const [fetched, setFetched] = useState<{
		key: string;
		preview: GroupPreview;
	} | null>(null);
	const [previewError, setPreviewError] = useState(false);

	const isApplicantRole = roles.find((r) => r.role === selection)?.is_applicant;

	const group: GroupItem | null = useMemo(() => {
		if (selection === null) return null;
		if (selection === NOT_APPLIED) return { type: "not_applied" };
		return {
			type: "role",
			role: selection,
			statuses: isApplicantRole ? statuses : [],
			decisions: isApplicantRole ? decisions : [],
		};
	}, [selection, statuses, decisions, isApplicantRole]);

	// Only trust a preview that was fetched for the current group.
	const preview =
		group && fetched && fetched.key === groupKey(group)
			? fetched.preview
			: null;

	useEffect(() => {
		setFetched(null);
		setPreviewError(false);
		if (!group || !visible) return undefined;
		const key = groupKey(group);
		let cancelled = false;
		axios
			.post<GroupPreview>("/api/director/compose/groups/preview", group)
			.then((res) => {
				if (!cancelled) setFetched({ key, preview: res.data });
			})
			.catch(() => {
				if (!cancelled) setPreviewError(true);
			});
		return () => {
			cancelled = true;
		};
	}, [group, visible]);

	const reset = () => {
		setSelection(null);
		setStatuses([]);
		setDecisions([]);
	};

	const handleDismiss = () => {
		reset();
		onDismiss();
	};

	const handleAdd = () => {
		if (!group || !preview) return;
		onAdd(group, preview);
		reset();
	};

	const roleOptions = [
		...roles.map((r) => ({ label: r.role, value: r.role })),
		{ label: "Started but didn't apply", value: NOT_APPLIED },
	];
	const selectedRole = roleOptions.find((o) => o.value === selection) ?? null;

	return (
		<Modal
			visible={visible}
			onDismiss={handleDismiss}
			header="Add a group"
			footer={
				<Box float="right">
					<SpaceBetween direction="horizontal" size="xs">
						<Button variant="link" onClick={handleDismiss}>
							Cancel
						</Button>
						<Button variant="primary" disabled={!preview} onClick={handleAdd}>
							Add group
						</Button>
					</SpaceBetween>
				</Box>
			}
		>
			<SpaceBetween size="m">
				{error && <Alert type="error">Unable to load group options.</Alert>}
				<FormField label="Group">
					<Select
						selectedOption={selectedRole}
						onChange={({ detail }) => {
							setSelection(detail.selectedOption.value ?? null);
							setStatuses([]);
							setDecisions([]);
						}}
						options={roleOptions}
						statusType={loading ? "loading" : "finished"}
						placeholder="Choose a group"
					/>
				</FormField>
				{isApplicantRole && (
					<>
						<FormField label="Statuses">
							<Multiselect
								selectedOptions={toOptions(statuses)}
								onChange={({ detail }) =>
									setStatuses(
										detail.selectedOptions.map((o) => o.value as string),
									)
								}
								options={toOptions(filters.statuses)}
								placeholder="Any status"
							/>
						</FormField>
						<FormField label="Decisions">
							<Multiselect
								selectedOptions={toOptions(decisions)}
								onChange={({ detail }) =>
									setDecisions(
										detail.selectedOptions.map((o) => o.value as string),
									)
								}
								options={toOptions(filters.decisions)}
								placeholder="Any decision"
							/>
						</FormField>
					</>
				)}
				{decisions.length > 0 && (
					<Alert type="warning">
						Applicants may not have been told their decision yet.
					</Alert>
				)}
				{previewError && (
					<Alert type="error">Unable to preview this group.</Alert>
				)}
				{preview && (
					<Box>
						{preview.label}: <strong>{preview.count}</strong> recipient
						{preview.count === 1 ? "" : "s"}
					</Box>
				)}
			</SpaceBetween>
		</Modal>
	);
}

export default GroupBuilderModal;
