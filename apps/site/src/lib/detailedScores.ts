export interface IrvineHacksHackerScoredFields {
	has_socials?: number;
	previous_experience?: number;
	frq_curiosity?: number;
	frq_teamwork?: number;
	frq_slurpee?: number;
}

export interface ZotHacksHackerScoredFields {
	resume?: number;
	collaboration_saq?: number;
	tech_inspiration_saq?: number;
	uci_gift_saq?: number;
	peter_thought_process_saq?: number;
	hackathon_experience?: number;
}

export interface IrvineHacksMentorScoredFields {}
export interface IrvineHacksVolunteerScoredFields {}

export type ScoredFields =
	| IrvineHacksHackerScoredFields
	| IrvineHacksMentorScoredFields
	| IrvineHacksVolunteerScoredFields
	| ZotHacksHackerScoredFields;

export const HACKER_WEIGHTING_CONFIG: Record<
	keyof IrvineHacksHackerScoredFields,
	[number, number]
> = {
	frq_curiosity: [20, 0.25],
	frq_teamwork: [20, 0.2],
	frq_slurpee: [20, 0.2],
	previous_experience: [1, 0.3],
	has_socials: [1, 0.05],
};
