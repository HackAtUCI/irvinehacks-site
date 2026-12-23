import MultipleSelect from "@/lib/components/forms/MultipleSelect";
import SimpleRadio from "@/lib/components/forms/SimpleRadio";
import TextInput from "@/lib/components/forms/TextInput";
import ResumeInformation from "@/lib/components/forms/shared/ResumeInformation";
{/* TODO: CHECK HOW TO ADD TECH/HARDWARE MENTOR INFO */}
const experienceRatings = ["1", "2", "3", "4", "5"].map((rating) => ({
	labelText: rating,
	inputValue: rating,
}));

const designTools = [
	{ value: "figma", text: "Figma" },
	{ value: "affinity", text: "Affinity" },
	{ value: "photoshop", text: "Adobe Photoshop" },
	{ value: "illustrator", text: "Adobe Illustrator" },
	{ value: "indesign", text: "Adobe InDesign" },
	{ value: "framer", text: "Framer" },
	{ value: "other", text: "Other (please specify):" },
];

const yesNoOptions = [
	{ value: "Yes", text: "Yes" },
	{ value: "No", text: "No" },
];

const techExperienceOptions = [
	{ value: "python", text: "Python" },
	{ value: "java", text: "Java" },
	{ value: "cpp", text: "C++" },
	{ value: "javascript", text: "JavaScript" },
	{ value: "typescript", text: "TypeScript" },
	{ value: "html_css", text: "HTML/CSS" },
	{ value: "react", text: "React.js" },
	{ value: "nextjs", text: "Next.js" },
	{ value: "csharp", text: "C#" },
	{ value: "unity", text: "Unity UE5" },
	{ value: "godot", text: "Godot" },
	{ value: "git", text: "Git" },
	{ value: "sql", text: "SQL" },
	{ value: "aws", text: "AWS" },
	{ value: "vercel", text: "Vercel" },
	{ value: "other", text: "Other:" },
];

const hardwareExperienceOptions = [
	{ value: "arduino", text: "Arduino" },
	{ value: "arduino_ide", text: "Arduino IDE" },
	{ value: "embedded_c_cpp", text: "Embedded C/C++" },
	{ value: "embedded_systems", text: "Embedded Systems" },
	{ value: "breadboard_circuits", text: "Breadboard Circuits" },
	{ value: "circuit_prototyping", text: "Circuit Prototyping" },
	{ value: "sensors_actuators", text: "Sensors & Actuators" },
	{ value: "multimeter", text: "Multimeter" },
	{ value: "reading_datasheets", text: "Reading Datasheets" },
	{
		value: "serial_communication",
		text: "Serial Communication (UART/I2C/SPI)",
	},
	{ value: "hardware_debugging", text: "Hardware Debugging" },
	{ value: "power_management", text: "Power Management" },
	{ value: "other", text: "Other:" },
];

interface ExperienceInformationProps {
	isTechMentor: boolean;
	isDesignMentor: boolean;
	hidden: boolean;
}

export default function MentorExperienceInformation() {
	return (
		<div className="flex flex-col gap-10 w-11/12">
			<p className="text-4xl m-0 font-bold max-[700px]:text-3xl">
				Personal Information Continued
			</p>

			<TextInput
				name="mentor_pre_experience_saq1"
				labelText="HAVE YOU PARTICIPATED OR MENTORED AT A HACKATHON BEFORE? IF SO, PLEASE LIST WHICH ONES. IF NOT, PUT N/A."
				containerClass="flex flex-col w-full"
				isRequired
				type="text"
				placeholder=""
			/>

			<SimpleRadio
				name="figma_experience"
				values={experienceRatings}
				title="RATE YOUR EXPERIENCE WITH FIGMA [DESIGN]"
				titleClass="text-lg m-0 mb-4"
				subtitle={
					<span className="text-sm">
						No Experience to Expert on a 1-5 scale
					</span>
				}
				containerClassTotal="flex flex-col w-full"
				isRequired
				labelClass="text-lg"
				containerClassInputLabels="flex gap-2 items-center"
				containerClassValues="flex flex-wrap gap-10"
			/>

			<MultipleSelect
				name="design_experienced_tools"
				labelText="DESIGN TOOLS YOU ARE PROFICIENT IN:"
				containerClass="flex flex-col w-full"
				inputType="checkbox"
				values={designTools}
				isRequired
			/>

			<MultipleSelect
				name="resume_share_to_sponsors"
				labelText="WOULD YOU LIKE US TO SHARE YOUR RESUME WITH OUR SPONSORS?"
				containerClass="flex flex-col w-full"
				inputType="radio"
				values={yesNoOptions}
				horizontal
			/>

			<ResumeInformation
				isRequired
				labelText="UPLOAD YOUR RESUME:"
				buttonText="Select a file"
			/>
		</div>
	);
}
{/*

export default function ExperienceInformation({
	isTechMentor,
	isDesignMentor,
	hidden,
}: ExperienceInformationProps) {
	return (
		<div className={`${hidden && "hidden"} flex flex-col gap-20 w-11/12`}>
			<div className="flex flex-col gap-5 w-11/12">
				<p className="text-4xl m-0 font-bold max-[700px]:text-3xl">
					Skills Showcase
				</p>
				<Textfield
					name="mentor_prev_experience_saq1"
					labelText="Have you participated or mentored at a hackathon before? If so, please list which ones. e.g. IrvineHacks 2024 (Hacker), ZotHacks 2024 (Mentor)"
					containerClass="flex flex-col w-full"
					textAreaClass="h-36"
					isRequired={false}
				/>
			</div>

			<TechMentorQuestions isTechMentor={isTechMentor} />
			<DesignMentorQuestions isDesignMentor={isDesignMentor} />
		</div>
	);
}

*/}