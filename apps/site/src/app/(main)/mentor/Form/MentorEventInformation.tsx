import MultipleSelect from "@/lib/components/forms/MultipleSelect";
import SimpleRadio from "@/lib/components/forms/SimpleRadio";

const sizes = [
    { labelText: "Small", inputValue: "S" },
    { labelText: "Medium", inputValue: "M" },
    { labelText: "Large", inputValue: "L" },
    { labelText: "Extra Large", inputValue: "XL" },
];

const dietaryRestrictions = [
	{ value: "none", text: "None (no restrictions)" },
	{ value: "vegetarian", text: "Vegetarian" },
	{ value: "vegan", text: "Vegan" },
	{ value: "no_beef", text: "No Beef" },
	{ value: "no_pork", text: "No Pork" },
	{ value: "gluten_free", text: "Gluten-free" },
	{ value: "other", text: "Other (please specify):" },
];

const allergies = [
    { value: "none", text: "No allergies" },
	{ value: "peanuts_tree_nuts", text: "Peanuts/Tree nuts" },
	{ value: "milk_dairy", text: "Milk/Dairy" },
	{ value: "soy", text: "Soy" },
	{ value: "wheat", text: "Wheat" },
	{ value: "sesame", text: "Sesame" },
	{ value: "other", text: "Other (please specify):" },
];

const ihReferences = [
    { value: "aif", text: "Anteater Involvement Fair (AIF)" },
	{ value: "discord", text: "Discord" },
	{ value: "instagram", text: "Instagram" },
	{ value: "classes", text: "Classes (Ed, Canvas, Announcements, etc.)" },
	{ value: "word_of_mouth", text: "Word of Mouth" },
	{ value: "other", text: "Other:" },
];

export default function MentorEventInformation() {
    return (
        <div className="flex flex-col gap-10 w-11/12">
            <p className="text-4xl m-0 font-bold max-[700px]:text-3xl">
                Personal Information Continued
            </p>

            <SimpleRadio
                name="t_shirt_size"
                values={sizes}
                title="T-SHIRT SIZE:"
                titleClass="text-lg m-0 mb-4"
                subtitle={
                    <a
						href="https://drive.google.com/file/d/1Pzz5KYmFGCSGXuVOg2E9znkYVfun0X4w/view?usp=sharing"
						className="underline text-[#0084ff]"
						target="_blank"
						rel="noopener noreferrer"
					>
						VIEW SIZING CHART
					</a>
                }
				containerClassTotal="flex flex-col w-full"
				isRequired
				labelClass="text-lg"
				containerClassInputLabels="flex gap-2 items-center"
				containerClassValues="flex flex-wrap gap-5"
            />

            <div className="flex flex-col gap-4 w-full">
                <p className="text-2xl m-0 max-[700px]:text-1xl">
                    Please keep in mind that IrvineHacks takes place February 12–14. If you observe any religious or personal dietary practices during this weekend (e.g., Lent or Ramadan), please select the options that reflect your dietary needs during the event weekend.
                </p>
                <MultipleSelect
                    name="dietary_restrictions"
                    labelText="DIETARY RESTRICTIONS:"
					containerClass="flex flex-col w-full"
					inputType="checkbox"
					values={dietaryRestrictions}
					isRequired
                />
				<p className="m-0 uppercase">
					Note: If no dietary restrictions, applicants <strong>must</strong>{" "}
					select the first option
				</p>
            </div>

			<MultipleSelect
				name="allergies"
				labelText="DO YOU HAVE ANY ALLERGIES?"
				containerClass="flex flex-col w-full"
				inputType="checkbox"
				values={allergies}
				isRequired
			/>

			<MultipleSelect
				name="ih_reference"
				labelText="WHERE DID YOU HEAR ABOUT IRVINEHACKS? (SELECT ALL THAT APPLY)"
				containerClass="flex flex-col w-full"
				inputType="checkbox"
				values={ihReferences}
				isRequired
			/>
        </div>
    );
}