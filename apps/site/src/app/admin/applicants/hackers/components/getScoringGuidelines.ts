import { z } from "zod";
import { freshClient } from "@/lib/sanity/client";
import { groq } from "next-sanity";

export const IrvineHacksHackerScoringGuidelines = z.object({
	_id: z.string(),
	_type: z.literal("irvinehacksHackerScoringGuidelines"),
	guidelines: z.object({
		prev_experience: z.array(z.any()).optional(),
		frq_curiosity: z.array(z.any()).optional(),
		frq_teamwork: z.array(z.any()).optional(),
		frq_slurpee: z.array(z.any()).optional(),
		frq_guideline: z.array(z.any()).optional(),
	}),
});

export type IrvineHacksHackerScoringGuidelinesType = z.infer<
	typeof IrvineHacksHackerScoringGuidelines
>;

export const getIrvineHacksHackerScoringGuidelines = async () => {
	const data = await freshClient.fetch(
		groq`*[_type == "irvinehacksHackerScoringGuidelines"] | order(_updatedAt desc)[0]{
      _id,
      _type,
      guidelines {
        prev_experience,
        frq_curiosity,
        frq_teamwork,
        frq_slurpee,
        frq_guideline
      }
    }`,
	);

	return IrvineHacksHackerScoringGuidelines.parse(data);
};
