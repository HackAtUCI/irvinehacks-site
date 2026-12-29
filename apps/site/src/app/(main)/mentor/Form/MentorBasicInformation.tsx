import MultipleSelect from "@/lib/components/forms/MultipleSelect";
import DropdownSelect from '@/lib/components/forms/DropdownSelect';
import SimpleRadio from "@/lib/components/forms/SimpleRadio";
import TextInput from "@/lib/components/forms/TextInput";
import {
	majorOptions,
	universityOptions,
} from "@/lib/components/forms/shared/SchoolInformation";

const pronouns = [
	{ value: "he", text: "He/him/his" },
	{ value: "she", text: "She/her/hers" },
	{ value: "they", text: "They/them/theirs" },
	{ value: "other", text: "Other:" },
];

export default function MentorBasicInformation() {
	return (
		<div className="flex flex-col gap-7">
			<div className="flex gap-5 w-full max-[1000px]:flex-col max-[1000px]:items-center">
				<DropdownSelect
					name="school"
					labelText="SCHOOL NAME:"
					values={universityOptions}
					containerClass="flex flex-col w-1/2 max-[1000px]:w-full"
				/>

				<DropdownSelect
					name="major"
					labelText="MAJOR:"
					values={majorOptions}
					containerClass="flex flex-col w-1/2 max-[1000px]:w-full"
				/>
			</div>

			<SimpleRadio
				name="is_first_hackathon"
				values={yesNoOptions}
				title="IS THIS YOUR FIRST HACKATHON?"
				titleClass="text-lg m-0 mb-4"
				containerClassTotal="flex flex-col w-full"
				isRequired
				labelClass="text-lg"
				containerClassInputLabels="flex gap-2 items-center"
				containerClassValues="flex gap-5"
			/>
		</div>
	);
}
