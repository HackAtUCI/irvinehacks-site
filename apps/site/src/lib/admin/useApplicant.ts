import axios from "axios";
import useSWR from "swr";

import { ParticipantRole, Status, Uid, Score } from "@/lib/userRecord";
import {
	CupSize,
	Flavor,
	Topping,
} from "@/lib/components/forms/shared/SlurpeeBuilder/options";

export type Review = [string, Uid, Score, string | null];

// The application responses submitted by an applicant
interface BaseApplicationData {
	email: string;
	pronouns: string[];
	ethnicity: string;
	is_18_older: boolean;
	school: string;
	education_level: string;
	major: string;
}

export type HackathonExperience = "first_time" | "some_experience" | "veteran";

export interface ZotHacksHackerApplicationData extends BaseApplicationData {
	discord_username: string;
	school_year: string;
	dietary_restrictions: string[];
	allergies: string | null;
	hackathon_experience: HackathonExperience;
	collaboration_saq: string;
	tech_inspiration_saq: string;
	uci_gift_saq: string;
	drawing_response: string;
	peter_thought_process_saq: string;
	comments: string | null;
	resume_url: string | null;
	submission_time: string;
	reviews: Review[];
	review_breakdown: {
		[reviewer_uid: string]: {
			resume: number;
			collaboration_saq: number;
			tech_inspiration_saq: number;
			uci_gift_saq: number;
			peter_thought_process_saq: number;
		};
	};
	global_field_scores?: { resume?: number };
}

export interface IrvineHacksHackerApplicationData extends BaseApplicationData {
	is_first_hackathon: boolean;
	portfolio: string | null;
	linkedin: string | null;
	frq_curiosity: string;
	frq_teamwork: string;
	frq_slurpee: string | null;
	resume_url: string | null;
	dietary_restrictions: string[];
	allergies: string | null;
	ih_reference: string[];
	areas_interested: string[];
	t_shirt_size: string;
	submission_time: string;
	reviews: Review[];
	review_breakdown?: {
		[reviewer_uid: string]: {
			// Corresponds to general score combining resume, socials content, previous experience saq
			previous_experience?: number;
			frq_curiosity?: number;
			frq_teamwork?: number;
			frq_slurpee?: number;
			has_socials?: number;
		};
	};
	director_previous_experience_review?: {
		reviewer: Uid;
		reviewed_at: string;
		previous_experience?: number;
		has_socials?: number;
	} | null;
	global_field_scores?: { resume?: number };
	slurpee_cup_size: CupSize | null;
	slurpee_flavor: Flavor | null;
	slurpee_toppings: Topping[];
	slurpee_straws: number | null;
	slurpee_name: string | null;
	character_head_index: number | null;
	character_body_index: number | null;
	character_feet_index: number | null;
	character_companion_index: number | null;
}

export interface IrvineHacksMentorApplicationData extends BaseApplicationData {
	mentor_type: string[];
	linkedin: string | null;
	dietary_restrictions: string[];
	allergies: string | null;
	ih_reference: string[];
	areas_interested: string[];
	t_shirt_size: string;
	submission_time: string;
	reviews: Review[];
	resume_url: string | null;
	resume_share_to_sponsors: boolean;
	friday_availability: ReadonlyArray<number>;
	saturday_availability: ReadonlyArray<number>;
	sunday_availability: ReadonlyArray<number>;
	slurpee_cup_size: CupSize;
	slurpee_flavor: Flavor;
	slurpee_toppings: Topping[];
	slurpee_straws: number;
	slurpee_name: string;
	mentor_prev_experience_saq1: string | null;
	// Tech mentor specific
	github: string | null;
	portfolio: string | null;

	git_experience: string;
	arduino_experience: string;

	tech_experienced_technologies: ReadonlyArray<string>;
	hardware_experienced_technologies: ReadonlyArray<string>;

	mentor_interest_saq2: string;
	mentor_tech_saq3: string;
	mentor_interest_saq5: string;

	// Design mentor specific
	figma_experience: string;
	design_experienced_tools: ReadonlyArray<string>;
	mentor_design_saq4: string;
}

export interface ZotHacksMentorApplicationData {
	email: string;
	is_18_older: boolean;
	pronouns: string[];
	dietary_restrictions: string[];
	allergies: string | null;
	phone_number: string;
	discord_username: string;
	major: string;
	academic_status: string;
	linkedin: string | null;
	github: string | null;
	portfolio: string | null;
	resume_url: string | null;
	submission_time: string;
	reviews: Review[];
	tech_stack_frq: string;
	frontend_backend_frq: string;
	teaching_experience_frq: string;
	team_leadership_frq: string;
	comments: string | null;
	skill_python: number | null;
	skill_java: number | null;
	skill_c__: number | null;
	skill_javascript: number | null;
	other_languages_name: string | null;
	skill_html_css: number | null;
	skill_react_js: number | null;
	skill_next_js_vite: number | null;
	skill_fastapi_node_js: number | null;
	other_frameworks_name: string | null;
	skill_git: number | null;
	skill_sql__any_variation_: number | null;
	skill_aws_services: number | null;
	skill_vercel_github_pages: number | null;
	other_tools_platforms_name: string | null;
}

export interface VolunteerApplicationData extends BaseApplicationData {
	t_shirt_size: string;
	ih_reference: string[];
	is_first_hackathon: boolean | null;
	hack_uci_events: string[];
	volunteer_hours: number | null;
	volunteer_tasks: string[];
	frq_volunteer: string;
	frq_wish: string | null;
	dietary_restrictions: string[];
	allergies: string | null;
	friday_availability: ReadonlyArray<number>;
	saturday_availability: ReadonlyArray<number>;
	sunday_availability: ReadonlyArray<number>;
	submission_time: string;
	reviews: Review[];
	slurpee_cup_size: CupSize | null;
	slurpee_flavor: Flavor;
	slurpee_toppings: Topping[];
	slurpee_straws: number;
	slurpee_name: string;
}

export type IrvineHacksHackerApplicationQuestion = Exclude<
	keyof IrvineHacksHackerApplicationData,
	"reviews"
>;

export type IrvineHacksMentorApplicationQuestion = Exclude<
	keyof IrvineHacksMentorApplicationData,
	"reviews"
>;

export type VolunteerApplicationQuestion = Exclude<
	keyof VolunteerApplicationData,
	"reviews"
>;

export type ZotHacksHackerApplicationQuestion = Exclude<
	keyof ZotHacksHackerApplicationData,
	"reviews"
>;

type ApplicationData =
	| IrvineHacksHackerApplicationData
	| IrvineHacksMentorApplicationData
	| ZotHacksMentorApplicationData
	| VolunteerApplicationData
	| ZotHacksHackerApplicationData;

export interface Applicant {
	_id: Uid;
	first_name: string;
	last_name: string;
	roles: ReadonlyArray<ParticipantRole>;
	status: Status;
	auto_decision_reason?: string | null;
	avg_score?: number | null;
	is_overqualified: boolean;
	application_data: ApplicationData;
}

const fetcher = async ([api, applicationType, uid]: [string, string, Uid]) => {
	if (!uid) {
		return null;
	}
	const res = await axios.get<Applicant>(api + `${applicationType}/${uid}`);
	return res.data;
};

function useApplicant(
	uid: Uid,
	applicationType: "hacker" | "mentor" | "volunteer",
) {
	const { data, error, isLoading, mutate } = useSWR<
		Applicant | null,
		unknown,
		[string, string, Uid]
	>(["/api/admin/applicant/", applicationType, uid], fetcher);

	async function submitReview(
		uid: Uid,
		score: number,
		notes: string | null = null,
	) {
		await axios.post("/api/admin/review", {
			applicant: uid,
			score: score,
			notes: notes,
		});
		// TODO: provide success status to display in alert
		mutate();
	}

	async function submitDetailedReview(
		uid: Uid,
		scores: object,
		notes: string | null = null,
	) {
		await axios.post("/api/admin/detailed-review", {
			applicant: uid,
			scores: scores,
			notes: notes?.trim() || null,
		});
		// TODO: provide success status to display in alert
		mutate();
	}

	async function voidApplicant(uid: Uid) {
		await axios.post(`/api/director/void-applicant/${uid}`);
		mutate();
	}

	async function deleteNotes(uid: Uid, reviewIndex: number) {
		await axios.delete("/api/admin/delete-notes", {
			data: {
				applicant: uid,
				review_index: reviewIndex,
			},
		});
		mutate();
	}

	async function directorAutoAccept(uid: Uid) {
		await axios.post(`/api/admin/applicant/hacker/${uid}/director-auto-accept`);
		mutate();
	}

	async function directorUndoAutoAccept(uid: Uid) {
		await axios.post(
			`/api/admin/applicant/hacker/${uid}/director-undo-auto-accept`,
		);
		mutate();
	}

	return {
		applicant: data,
		loading: isLoading,
		error,
		submitReview,
		submitDetailedReview,
		deleteNotes,
		voidApplicant,
		directorAutoAccept,
		directorUndoAutoAccept,
	};
}

export type submitReview = (
	uid: Uid,
	score: number,
	notes?: string | null,
) => Promise<void>;
export type submitDetailedReview = (
	uid: Uid,
	scores: object,
	notes?: string | null,
) => Promise<void>;
export type deleteNotes = (uid: Uid, reviewIndex: number) => Promise<void>;
export type voidApplicant = (uid: Uid) => Promise<void>;

export default useApplicant;
