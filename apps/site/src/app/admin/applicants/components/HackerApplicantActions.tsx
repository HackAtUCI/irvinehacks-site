import { useContext } from "react";

import Box from "@cloudscape-design/components/box";
import Button from "@cloudscape-design/components/button";
import { FlashbarProps } from "@cloudscape-design/components/flashbar";
import SpaceBetween from "@cloudscape-design/components/space-between";

import { Review } from "@/lib/admin/useApplicant";
import { Uid } from "@/lib/userRecord";
import NotificationContext from "@/lib/admin/NotificationContext";
import UserContext from "@/lib/admin/UserContext";
import { isDirector, isReviewer } from "@/lib/admin/authorization";
import {
	IrvineHacksHackerScoredFields,
	HACKER_WEIGHTING_CONFIG,
	ZotHacksHackerScoredFields,
} from "@/lib/detailedScores";

const NON_SCORING_IRVINEHACKS_FIELDS = new Set([
	"previous_experience",
	"has_socials",
]);
const RAW_OVERQUALIFIED_SCORE = -1000;

interface ColoredTextBoxProps {
	text: string | undefined;
}

const ColoredTextBox = ({ text }: ColoredTextBoxProps) => {
	return (
		<Box variant="span" color="text-status-error" fontWeight="heavy">
			{text}
		</Box>
	);
};

interface ApplicantActionsProps {
	applicant: Uid;
	reviews: Review[];
	scores: IrvineHacksHackerScoredFields | ZotHacksHackerScoredFields;
	notes?: string;
	autoDecisionReason?: string | null;
	onSubmitDetailedReview: (
		uid: Uid,
		scores: IrvineHacksHackerScoredFields | ZotHacksHackerScoredFields,
		notes: string | null,
	) => void;
}

function HackerApplicantActions({
	applicant,
	reviews,
	scores,
	notes,
	autoDecisionReason,
	onSubmitDetailedReview,
}: ApplicantActionsProps) {
	const { uid, roles } = useContext(UserContext);
	const isUserDirector = isDirector(roles);
	const { setNotifications } = useContext(NotificationContext);

	const uniqueReviewers = Array.from(
		new Set(reviews.map((review) => review[1])),
	);

	// const canReview = either there are less than 2 reviewers or uid is in current reviews
	const canReview = uid
		? uniqueReviewers.length < 2 || uniqueReviewers.includes(uid)
		: false;

	if (!isReviewer(roles) && !isUserDirector) {
		return null;
	}

	if (autoDecisionReason) {
		return (
			<Box variant="awsui-key-label" color="text-status-info">
				This applicant has an auto decision and cannot be reviewed.
			</Box>
		);
	}

	const hasDirectorPreviousExperienceReview = "previous_experience" in scores;
	const canSubmit =
		canReview || (isUserDirector && hasDirectorPreviousExperienceReview);

	const handleClick = () => {
		const hasIrvineHacksScoring = [
			"frq_curiosity",
			"frq_teamwork",
			"frq_slurpee",
		].some((field) => field in scores);
		const hasZotHacksScoring = [
			"collaboration_saq",
			"tech_inspiration_saq",
			"uci_gift_saq",
			"peter_thought_process_saq",
		].some((field) => field in scores);
		const requiredZotHacksFields = [
			"collaboration_saq",
			"tech_inspiration_saq",
			"uci_gift_saq",
			"peter_thought_process_saq",
		];
		const hasMissingFields =
			(hasIrvineHacksScoring &&
				["frq_curiosity", "frq_teamwork", "frq_slurpee"].some(
					(field) => !(field in scores),
				)) ||
			(hasZotHacksScoring &&
				requiredZotHacksFields.some((field) => !(field in scores)));

		if (hasMissingFields) {
			const msgId = `missing-fields-${Date.now()}`;
			const dismiss = () =>
				setNotifications?.((prev) => prev.filter((m) => m.id !== msgId));
			setNotifications?.((prev) => [
				{
					type: "error",
					content: "Missing required fields.",
					id: msgId,
					dismissible: true,
					onDismiss: dismiss,
				} as FlashbarProps.MessageDefinition,
				...prev,
			]);
			setTimeout(dismiss, 3000);
			return;
		}

		onSubmitDetailedReview(applicant, scores, notes ?? null);
	};

	const calculateTotalScore = (
		scores: IrvineHacksHackerScoredFields | ZotHacksHackerScoredFields,
	) => {
		// Detect if we are using IrvineHacks scoring by the presence of its specific fields
		const isIrvineHacks = "has_socials" in scores || "frq_curiosity" in scores;

		if (isIrvineHacks) {
			let weightedSum = 0;
			let submittedWeight = 0;
			for (const [field, score] of Object.entries(
				scores as IrvineHacksHackerScoredFields,
			)) {
				if (NON_SCORING_IRVINEHACKS_FIELDS.has(field)) continue;

				const [maxScore, weight] =
					HACKER_WEIGHTING_CONFIG[field as keyof IrvineHacksHackerScoredFields];
				// In case of any leftover -1 values (though typically filtered out)
				const normalizedScore = score === -1 ? 0 : score;
				weightedSum += (normalizedScore / maxScore) * weight;
				submittedWeight += weight;
			}

			const totalScore = submittedWeight
				? (weightedSum / submittedWeight) * 100
				: 0;
			return Math.max(totalScore, -3);
		} else if ("resume" in scores && scores.resume === -1000) {
			return -1000;
		}

		// Fallback to simple sum for ZotHacks
		// TOOD: Make this configurable by specifying weight config
		const totalScore = Object.values(scores).reduce(
			(acc, val) => acc + (val === -1 ? 0 : val),
			0,
		);
		return Math.max(totalScore, -3);
	};

	const totalScore = calculateTotalScore(scores);
	const isOverqualified = Object.values(scores).some(
		(score) => score !== undefined && score <= RAW_OVERQUALIFIED_SCORE,
	);

	return canSubmit ? (
		<SpaceBetween direction="horizontal" size="xs">
			<SpaceBetween direction="horizontal" size="xs">
				{isOverqualified && (
					<>
						<Box variant="h3" color="text-status-error">
							OVERQUALIFIED
						</Box>
						<Box variant="h3">|</Box>
					</>
				)}
				<Box variant="h3" color="text-status-warning">
					Calculated score: {totalScore.toFixed(2)}
				</Box>
			</SpaceBetween>

			<Button onClick={handleClick} disabled={!canSubmit}>
				Submit
			</Button>
		</SpaceBetween>
	) : (
		<SpaceBetween size="xxs">
			<Box variant="awsui-key-label" color="text-status-info">
				<ColoredTextBox text={uniqueReviewers[0].split(".").at(-1)} /> and{" "}
				<ColoredTextBox text={uniqueReviewers[1].split(".").at(-1)} /> already
				submitted reviews.
			</Box>
			<Box variant="awsui-key-label" color="text-status-info">
				Contact a Logistics or Tech director if you think this is an error.
			</Box>
		</SpaceBetween>
	);
}

export default HackerApplicantActions;
