import Textfield from "@/lib/components/forms/Textfield";

export default function ShortAnswers() {
	return (
		<div className="flex flex-col gap-5 w-11/12">
			<p className="text-4xl m-0 font-bold max-[700px]:text-3xl">
				Free-Response Questions
			</p>
			<Textfield
				name="mentor_interest_saq2"
				labelText="1. WHY ARE YOU INTERESTED IN BEING A MENTOR FOR IRVINE HACKS 2027? [MINIMUM 100 WORDS]"
				containerClass="flex flex-col w-full"
				isRequired
			/>
			<Textfield
				name="mentor_tech_saq3"
				labelText="2. HOW WOULD YOU GO ABOUT HELPING A TEAM THAT IS STRUGGLING WITH A DESIGN PROBLEM?"
				containerClass="flex flex-col w-full"
				isRequired
			/>
			<Textfield
				name="mentor_design_saq4"
				labelText="3. HOW WOULD YOU HELP PARTICIPANTS TURN AN AMBITIOUS IDEA INTO SOMETHING ACHIEVABLE WITHIN THE HACKATHON?"
				containerClass="flex flex-col w-full"
				isRequired
			/>
		</div>
	);
}
