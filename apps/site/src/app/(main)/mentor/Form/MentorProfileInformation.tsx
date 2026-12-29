import TextInput from "@/lib/components/forms/TextInput";

const links = [
	{ name: "linkedin", label: "LinkedIn (optional):" },
	{ name: "github", label: "GitHub profiile / portfolio (optional):" },
	{ name: "portfolio", label: "Personal website (optional):" },
];

export default function MentorProfileInformation() {
	return (
		<div className="flex flex-col gap-9">
			{links.map(({ name, label }) => (
				<TextInput
					key={name}
					name={name}
					labelText={label}
					containerClass="flex flex-col"
					inputClass="mt-[22px] h-[34px] w-[410px] max-w-full text-[20px]"
					type="url"
					placeholder=""
					isRequired={false}
				/>
			))}
		</div>
	);
}
