import { useState } from "react";
import axios from "axios";
import {
	Button,
	FormField,
	Input,
	SpaceBetween,
} from "@cloudscape-design/components";

import useHackerDecisionCounts from "@/lib/admin/useHackerDecisionCounts";

interface DecisionCountInputsProps {
	onSuccess: (message: string) => void;
	onError: (message: string) => void;
}

interface SetDecisionCountsResponse {
	accepted: number;
	waitlisted: number;
	rejected: number;
}

const isValidCount = (value: string) =>
	value !== "" && Number.isInteger(Number(value)) && Number(value) >= 0;

function DecisionCountInputs({ onSuccess, onError }: DecisionCountInputsProps) {
	const { counts, mutate } = useHackerDecisionCounts();
	const [acceptInput, setAcceptInput] = useState<string | null>(null);
	const [waitlistInput, setWaitlistInput] = useState<string | null>(null);
	const [submitting, setSubmitting] = useState(false);

	// Show the saved value until the user types something
	const accept =
		acceptInput ??
		(counts?.accept_count != null ? String(counts.accept_count) : "");
	const waitlist =
		waitlistInput ??
		(counts?.waitlist_count != null ? String(counts.waitlist_count) : "");
	const canSubmit = isValidCount(accept) && isValidCount(waitlist);

	async function submit() {
		setSubmitting(true);
		try {
			const { data } = await axios.post<SetDecisionCountsResponse>(
				"/api/director/set-decision-counts",
				{ accept_count: Number(accept), waitlist_count: Number(waitlist) },
			);
			await mutate();
			setAcceptInput(null);
			setWaitlistInput(null);
			onSuccess(
				`Updated decisions: ${data.accepted} accepted, ` +
					`${data.waitlisted} waitlisted, ${data.rejected} rejected.`,
			);
		} catch (error) {
			onError(
				`Failed to update decisions: ${
					error instanceof Error ? error.message : "unknown error"
				}`,
			);
		} finally {
			setSubmitting(false);
		}
	}

	return (
		<SpaceBetween size="s" direction="horizontal" alignItems="end">
			<FormField label="Accept">
				<Input
					type="number"
					inputMode="numeric"
					value={accept}
					onChange={({ detail }) => setAcceptInput(detail.value)}
					invalid={accept !== "" && !isValidCount(accept)}
				/>
			</FormField>
			<FormField label="Waitlist">
				<Input
					type="number"
					inputMode="numeric"
					value={waitlist}
					onChange={({ detail }) => setWaitlistInput(detail.value)}
					invalid={waitlist !== "" && !isValidCount(waitlist)}
				/>
			</FormField>
			<Button
				variant="primary"
				onClick={submit}
				disabled={!canSubmit}
				loading={submitting}
			>
				Apply
			</Button>
		</SpaceBetween>
	);
}

export default DecisionCountInputs;