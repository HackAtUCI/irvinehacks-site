import SimpleRadio from "@/lib/components/forms/SimpleRadio";
import styles from "@/lib/components/forms/inputs.module.scss";

const yesNoOptions = [
	{ labelText: "Yes", inputValue: "Yes" },
	{ labelText: "No", inputValue: "No" },
];

export default function AgeInformation() {
	return (
		<div className="flex flex-col gap-7">
			<div className="flex flex-col gap-5">
				<p className="m-0 text-[20px] max-sm:text-[17px]">
					Because of limitations imposed by UCI, we are legally not allowed to
					host minors (those under 18) for IrvineHacks 2026. By answering yes,
					you affirm that you are or will be 18 years or older by February 27th,
					2026.
				</p>
				<p className="m-0 text-[20px] font-bold max-sm:text-[17px]">
					We will be checking ID. If you are a minor, you will be turned away at
					the door.
				</p>
			</div>

			<SimpleRadio
				name="is_18_older"
				values={yesNoOptions}
				title="Will you be 18 years or older by February 27th, 2026?"
				titleClass={`m-0 ${styles.label}`}
				containerClassTotal="flex flex-col gap-[18px] w-full"
				isRequired={true}
				containerClassInputLabels="flex gap-[5px] items-center"
				containerClassValues="flex gap-[17px]"
			/>
		</div>
	);
}
