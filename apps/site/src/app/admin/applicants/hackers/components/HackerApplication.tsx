import { useMemo, useState, useEffect, useContext } from "react";
import {
	Button,
	Modal,
	Box,
	SpaceBetween,
	Container,
	Header,
} from "@cloudscape-design/components";
import { PortableText } from "@portabletext/react";
import HackerApplicationSection from "@/app/admin/applicants/hackers/components/HackerApplicationSection";
import {
	IrvineHacksHackerApplicationData,
	IrvineHacksHackerApplicationQuestion,
	Review,
} from "@/lib/admin/useApplicant";
import ScoreSection from "../../components/ScoreSection";
import ReviewerNotes from "@/app/admin/applicants/components/ReviewerNotes";
import UserContext from "@/lib/admin/UserContext";
import { Uid } from "@/lib/userRecord";
import { IrvineHacksHackerScoredFields } from "@/lib/detailedScores";
import { IrvineHacksHackerScoringGuidelinesType } from "./getScoringGuidelines";
import CharacterDisplay from "../../components/CharacterDisplay";
import SlurpeeDisplay from "../../components/SlurpeeDisplay";

type IHKeys = IrvineHacksHackerApplicationQuestion;

interface IrvineHacksHackerApplicationSections {
	[key: string]: IHKeys[];
}

const IH_HACKER_APPLICATION_SECTIONS: IrvineHacksHackerApplicationSections = {
	"Personal Information": [
		"pronouns",
		"ethnicity",
		"is_18_older",
		"t_shirt_size",
		"dietary_restrictions",
		"allergies",
	],
	Education: ["school", "major", "education_level"],
	Experience: ["portfolio", "linkedin", "is_first_hackathon"],
	Other: ["ih_reference", "areas_interested"],
};

interface IrvineHacksHackerApplicationProps {
	application_data: IrvineHacksHackerApplicationData;
	onResumeScore: (
		resumeScore: number,
		hackathonExperienceScore: number,
	) => void;
	onScoreChange: (scores: IrvineHacksHackerScoredFields) => void;
	guidelines: IrvineHacksHackerScoringGuidelinesType;
	notes: string;
	onNotesChange: (notes: string) => void;
	applicant: Uid;
	reviews: Review[];
	onDeleteNotes: (uid: Uid, idx: number) => void;
	isDirector: boolean;
	reviewDisabled?: boolean;
}

function IrvineHacksHackerApplication({
	application_data,
	onResumeScore,
	onScoreChange,
	guidelines,
	notes,
	applicant,
	onNotesChange,
	reviews,
	onDeleteNotes,
	isDirector,
	reviewDisabled = false,
}: IrvineHacksHackerApplicationProps) {
	const { uid: reviewer_uid } = useContext(UserContext);
	const formattedUid = reviewer_uid?.split(".").at(-1);

	// Previous Experience options used for dropdown-based ScoreSection
	const previousExperienceOptions = useMemo(
		() => [
			{ label: "Select a score", value: "-1" },
			{ label: "Weak", value: "0" },
			{ label: "Medium", value: "0.5" },
			{ label: "Strong", value: "1" },
		],
		[],
	);

	// Controlled scores for each section
	const [previousExperienceScore, setPreviousExperienceScore] =
		useState<number>(
			application_data.director_previous_experience_review
				?.previous_experience ??
				(formattedUid
					? application_data?.review_breakdown?.[formattedUid]
							?.previous_experience ?? -1
					: -1),
		);

	const [frqCuriosityScore, setFrqCuriosityScore] = useState<number>(
		formattedUid
			? application_data?.review_breakdown?.[formattedUid]?.frq_curiosity ?? -1
			: -1,
	);
	const [frqTeamworkScore, setFrqTeamworkScore] = useState<number>(
		formattedUid
			? application_data?.review_breakdown?.[formattedUid]?.frq_teamwork ?? -1
			: -1,
	);
	const [frqSlurpeeScore, setFrqSlurpeeScore] = useState<number>(
		formattedUid
			? application_data?.review_breakdown?.[formattedUid]?.frq_slurpee ?? -1
			: -1,
	);

	const [showResume, setShowResume] = useState<boolean>(false);

	const hasSocials =
		isDirector && (application_data.linkedin || application_data.portfolio)
			? 1
			: 0;

	const hackathonExperienceScore =
		isDirector && application_data.is_first_hackathon ? 5 : 0;

	useEffect(() => {
		const scoresObject: IrvineHacksHackerScoredFields = {};

		// Only include fields that don't have -1 values
		if (isDirector && previousExperienceScore !== -1) {
			scoresObject.has_socials = hasSocials;
			scoresObject.previous_experience = previousExperienceScore;
		}
		if (frqCuriosityScore !== -1) {
			scoresObject.frq_curiosity = frqCuriosityScore;
		}
		if (frqTeamworkScore !== -1) {
			scoresObject.frq_teamwork = frqTeamworkScore;
		}
		if (frqSlurpeeScore !== -1) {
			scoresObject.frq_slurpee = frqSlurpeeScore;
		}

		onScoreChange(scoresObject);
	}, [
		hasSocials,
		previousExperienceScore,
		frqCuriosityScore,
		frqTeamworkScore,
		frqSlurpeeScore,
		application_data,
		isDirector,
		onScoreChange,
	]);

	return (
		<SpaceBetween direction="vertical" size="m">
			<Header variant="h2">IrvineHacks Hacker Application</Header>
			{isDirector && (
				<>
					<Container>
						{Object.entries(IH_HACKER_APPLICATION_SECTIONS).map(
							([section, propsToShow]) => (
								<HackerApplicationSection
									key={section}
									title={section}
									data={application_data}
									propsToShow={propsToShow}
								/>
							),
						)}
					</Container>
					<ScoreSection
						title="Previous Experience"
						leftColumn={
							guidelines?.guidelines?.prev_experience && (
								<PortableText value={guidelines.guidelines.prev_experience} />
							)
						}
						rightColumn={
							<>
								<Button onClick={() => setShowResume(true)}>View resume</Button>
								<br />
								<a
									href={
										application_data.resume_url
											? application_data.resume_url
											: ""
									}
									rel="noopener noreferrer"
									target="_blank"
								>
									{application_data.resume_url}
								</a>
								{showResume && (
									<Modal
										onDismiss={() => setShowResume(false)}
										visible={showResume}
										closeAriaLabel="Close modal"
										header="Resume"
										size="max"
									>
										<Box>
											<iframe
												src={`${application_data.resume_url}/preview`}
												title="Resume"
												style={{ width: "100%", height: "80vh", border: 0 }}
											/>
										</Box>
									</Modal>
								)}
							</>
						}
						options={previousExperienceOptions}
						useDropdown
						value={previousExperienceScore}
						onChange={(value) => {
							setPreviousExperienceScore(value);
							onResumeScore(value, hackathonExperienceScore);
						}}
						disabled={reviewDisabled}
					/>
				</>
			)}
			{guidelines?.guidelines?.frq_guideline && (
				<Container>
					<SpaceBetween direction="vertical" size="m">
						<Header variant="h2">General FRQ Guidelines</Header>
						<PortableText value={guidelines.guidelines.frq_guideline} />
					</SpaceBetween>
				</Container>
			)}
			<ScoreSection
				title="Describe something you taught yourself, learned, or explored out of curiosity. What sparked your interest, and where did it lead you? [150 words]"
				min={0}
				max={20}
				leftColumn={
					guidelines?.guidelines?.frq_curiosity && (
						<PortableText value={guidelines.guidelines.frq_curiosity} />
					)
				}
				rightColumn={<p>{application_data.frq_curiosity}</p>}
				value={frqCuriosityScore}
				onChange={setFrqCuriosityScore}
				wordLimit={150}
				disabled={reviewDisabled}
			/>
			<ScoreSection
				title="If someone had to describe you in a team setting, how would they describe you? Give an example to explain. [150 words]"
				min={0}
				max={20}
				leftColumn={
					guidelines?.guidelines?.frq_teamwork && (
						<PortableText value={guidelines.guidelines.frq_teamwork} />
					)
				}
				rightColumn={<p>{application_data.frq_teamwork}</p>}
				value={frqTeamworkScore}
				onChange={setFrqTeamworkScore}
				wordLimit={150}
				disabled={reviewDisabled}
			/>
			<ScoreSection
				title="Now that you've built your Slurpee, explain your choices, what they say about you, and/or what you hope to get out of IrvineHacks. [75 words]"
				min={0}
				max={20}
				leftColumn={
					guidelines?.guidelines?.frq_slurpee && (
						<PortableText value={guidelines.guidelines.frq_slurpee} />
					)
				}
				rightColumn={<p>{application_data.frq_slurpee ?? "Not provided"}</p>}
				value={frqSlurpeeScore}
				onChange={setFrqSlurpeeScore}
				wordLimit={75}
				disabled={reviewDisabled}
			/>
			{isDirector &&
				application_data.slurpee_cup_size &&
				application_data.slurpee_flavor &&
				application_data.slurpee_straws !== null &&
				application_data.slurpee_name !== null && (
					<SlurpeeDisplay
						cupSize={application_data.slurpee_cup_size}
						flavor={application_data.slurpee_flavor}
						toppings={application_data.slurpee_toppings}
						straws={application_data.slurpee_straws}
						name={application_data.slurpee_name}
					/>
				)}
			{isDirector &&
				!application_data.slurpee_cup_size &&
				application_data.character_head_index !== null &&
				application_data.character_body_index !== null &&
				application_data.character_feet_index !== null &&
				application_data.character_companion_index !== null && (
					<CharacterDisplay
						headIndex={application_data.character_head_index}
						bodyIndex={application_data.character_body_index}
						feetIndex={application_data.character_feet_index}
						companionIndex={application_data.character_companion_index}
					/>
				)}
			<ReviewerNotes
				applicant={applicant}
				notes={notes}
				onNotesChange={onNotesChange}
				reviews={reviews}
				onDeleteNotes={onDeleteNotes}
				reviewerId={reviewer_uid}
				disabled={reviewDisabled}
			/>
		</SpaceBetween>
	);
}

export default IrvineHacksHackerApplication;
