export type CupSize = "small" | "medium" | "large";

export type Flavor =
	| "creativity"
	| "explorer"
	| "problem_solving"
	| "communication"
	| "project_management";

export type Topping =
	| "software"
	| "hardware"
	| "ai_data"
	| "infrastructure"
	| "industry"
	| "design"
	| "fun";

export type StrawCount = 0 | 1 | 2 | 3;

export interface Slurpee {
	size: CupSize | null;
	flavor: Flavor | null;
	toppings: Topping[];
	straws: StrawCount | null;
	name: string;
}

export const CUP_SIZES: {
	value: CupSize;
	letter: string;
	label: string;
	caption: string;
}[] = [
	{ value: "small", letter: "S", label: "Small", caption: "0 hackathons" },
	{ value: "medium", letter: "M", label: "Medium", caption: "1-3 hackathons" },
	{ value: "large", letter: "L", label: "Large", caption: "4+ hackathons" },
];

export const FLAVORS: {
	value: Flavor;
	drink: string;
	trait: string;
	colorClass: string;
}[] = [
	{
		value: "creativity",
		drink: "Ramune",
		trait: "Creativity",
		colorClass: "bg-slurpee-ramune",
	},
	{
		value: "explorer",
		drink: "Yakult",
		trait: "Explorer",
		colorClass: "bg-slurpee-yakult",
	},
	{
		value: "problem_solving",
		drink: "Melon Soda",
		trait: "Problem Solving",
		colorClass: "bg-slurpee-melon",
	},
	{
		value: "communication",
		drink: "Strawberry Milk",
		trait: "Communication",
		colorClass: "bg-slurpee-strawberry",
	},
	{
		value: "project_management",
		drink: "Grape",
		trait: "Project Management",
		colorClass: "bg-slurpee-grape",
	},
];

export const TOPPINGS: {
	value: Topping;
	name: string;
	trait: string;
	colorClass: string;
}[] = [
	{
		value: "software",
		name: "Boba",
		trait: "Software",
		colorClass: "bg-slurpee-boba",
	},
	{
		value: "hardware",
		name: "Mochi",
		trait: "Hardware/Embedded",
		colorClass: "bg-slurpee-mochi",
	},
	{
		value: "ai_data",
		name: "Popping Pearls",
		trait: "AI/Data",
		colorClass: "bg-slurpee-pearls",
	},
	{
		value: "infrastructure",
		name: "Jelly Cubes",
		trait: "Infrastructure",
		colorClass: "bg-slurpee-jelly",
	},
	{
		value: "industry",
		name: "Whipped Cream",
		trait: "Industry – Finance, Health, Education",
		colorClass: "bg-slurpee-cream",
	},
	{
		value: "design",
		name: "Sprinkles",
		trait: "Design",
		colorClass: "bg-slurpee-sprinkles",
	},
	{
		value: "fun",
		name: "Gummy Bears",
		trait: "Fun",
		colorClass: "bg-slurpee-gummy",
	},
];

export const STRAW_COUNTS: {
	value: StrawCount;
	caption: string;
}[] = [
	{ value: 0, caption: "No Team Yet" },
	{ value: 1, caption: "+1 teammate" },
	{ value: 2, caption: "+2 teammates" },
	{ value: 3, caption: "+3 teammates" },
];
