import TextInput from "@/lib/components/forms/TextInput";

export default function MentorProfileInformation() {
	return (
		<div className= "flex flex-col gap-5 w-11/12">
			<TextInput
				name="profile"
				labelText="GITHUB / PORTFOLIO / LINKEDIN LINK (OPTIONAL):"
				containerClass="flex flex-col w-full"
				isRequired={false}
				type="url"
				placeholder=""
			/>
			<TextInput
				name="personal"
				labelText="PERSONAL WEBSITE (OPTIONAL):"
				containerClass="flex flex-col w-full"
				isRequired={false}
				type="url"
				placeholder=""
			/>
		</div>
	);
}
