import TextInput from "@/lib/components/forms/TextInput";

export default function MentorProfileInformation() {
	return (
		<div className="flex flex-col gap-7">
			<TextInput
				name="linkedin"
				labelText="LinkedIn Profile"
				containerClass="flex flex-col w-full"
				isRequired={false}
				type="url"
				placeholder="https://"
			/>
			<TextInput
				name="github"
				labelText="GitHub Profile / Portfolio"
				containerClass="flex flex-col w-full"
				isRequired={false}
				type="url"
				placeholder="https://"
			/>
			<TextInput
				name="portfolio"
				labelText="Personal Website"
				containerClass="flex flex-col w-full"
				isRequired={false}
				type="url"
				placeholder="https://"
			/>
		</div>
	);
}
