import { StaticImageData } from "next/image";

import cupBodyS from "@/assets/images/slurpee/cup-body-s.svg";
import cupBodyM from "@/assets/images/slurpee/cup-body-m.svg";
import cupBodyL from "@/assets/images/slurpee/cup-body-l.svg";
import cupLidS from "@/assets/images/slurpee/cup-lid-s.svg";
import cupLidM from "@/assets/images/slurpee/cup-lid-m.svg";
import cupLidL from "@/assets/images/slurpee/cup-lid-l.svg";
import cupLidOutlineS from "@/assets/images/slurpee/cup-lid-outline-s.svg";
import cupLidOutlineM from "@/assets/images/slurpee/cup-lid-outline-m.svg";
import cupLidOutlineL from "@/assets/images/slurpee/cup-lid-outline-l.svg";
import cupBandS from "@/assets/images/slurpee/cup-band-s.svg";
import cupBandM from "@/assets/images/slurpee/cup-band-m.svg";
import cupBandL from "@/assets/images/slurpee/cup-band-l.svg";
import cupStripeRedS from "@/assets/images/slurpee/cup-stripe-red-s.svg";
import cupStripeRedM from "@/assets/images/slurpee/cup-stripe-red-m.svg";
import cupStripeRedL from "@/assets/images/slurpee/cup-stripe-red-l.svg";
import cupStripeGreenS from "@/assets/images/slurpee/cup-stripe-green-s.svg";
import cupStripeGreenM from "@/assets/images/slurpee/cup-stripe-green-m.svg";
import cupStripeGreenL from "@/assets/images/slurpee/cup-stripe-green-l.svg";
import cupBaseS from "@/assets/images/slurpee/cup-base-s.svg";
import cupBaseM from "@/assets/images/slurpee/cup-base-m.svg";
import cupBaseL from "@/assets/images/slurpee/cup-base-l.svg";
import cupRim from "@/assets/images/slurpee/cup-rim.svg";

import whippedCreamS from "@/assets/images/slurpee/topping-whipped-cream-s.svg";
import whippedCreamM from "@/assets/images/slurpee/topping-whipped-cream-m.svg";
import whippedCreamL from "@/assets/images/slurpee/topping-whipped-cream-l.svg";
import bobaS from "@/assets/images/slurpee/topping-boba-s.svg";
import bobaM from "@/assets/images/slurpee/topping-boba-m.svg";
import bobaL from "@/assets/images/slurpee/topping-boba-l.svg";
import mochiS from "@/assets/images/slurpee/topping-mochi-s.svg";
import mochiM from "@/assets/images/slurpee/topping-mochi-m.svg";
import mochiL from "@/assets/images/slurpee/topping-mochi-l.svg";
import poppingPearlsS from "@/assets/images/slurpee/topping-popping-pearls-s.svg";
import poppingPearlsM from "@/assets/images/slurpee/topping-popping-pearls-m.svg";
import poppingPearlsL from "@/assets/images/slurpee/topping-popping-pearls-l.svg";
import gummyBearsS from "@/assets/images/slurpee/topping-gummy-bears-s.svg";
import gummyBearsM from "@/assets/images/slurpee/topping-gummy-bears-m.svg";
import gummyBearsL from "@/assets/images/slurpee/topping-gummy-bears-l.svg";
import jellyCubes from "@/assets/images/slurpee/topping-jelly-cubes.svg";
import sprinkles from "@/assets/images/slurpee/topping-sprinkles.svg";

import strawRed from "@/assets/images/slurpee/straw-red.svg";
import strawBlue from "@/assets/images/slurpee/straw-blue.svg";
import strawGreen from "@/assets/images/slurpee/straw-green.svg";

import { CupSize, Flavor, StrawCount, Topping } from "./options";

interface Box {
	left: number;
	top: number;
	width: number;
	height: number;
}

export const CUP: Record<
	CupSize,
	{
		width: number;
		height: number;
		body: StaticImageData;
		lid: StaticImageData;
		lidOutline: StaticImageData;
		band: StaticImageData;
		stripeRed: StaticImageData;
		stripeGreen: StaticImageData;
		base: StaticImageData;
		baseInset: string;
		labelInset: string;
		labelSize: number;
	}
> = {
	small: {
		width: 158.531,
		height: 285.001,
		body: cupBodyS,
		lid: cupLidS,
		lidOutline: cupLidOutlineS,
		band: cupBandS,
		stripeRed: cupStripeRedS,
		stripeGreen: cupStripeGreenS,
		base: cupBaseS,
		baseInset: "98.6% 16.92% 0 17.19%",
		labelInset: "53.13% 17.42% 33.12% 16.85%",
		labelSize: 18,
	},
	medium: {
		width: 178,
		height: 320,
		body: cupBodyM,
		lid: cupLidM,
		lidOutline: cupLidOutlineM,
		band: cupBandM,
		stripeRed: cupStripeRedM,
		stripeGreen: cupStripeGreenM,
		base: cupBaseM,
		baseInset: "99.06% 16.99% 0 17.27%",
		labelInset: "53.44% 17.15% 32.81% 17.12%",
		labelSize: 20,
	},
	large: {
		width: 194,
		height: 350,
		body: cupBodyL,
		lid: cupLidL,
		lidOutline: cupLidOutlineL,
		band: cupBandL,
		stripeRed: cupStripeRedL,
		stripeGreen: cupStripeGreenL,
		base: cupBaseL,
		baseInset: "98.57% 16.92% 0 17.19%",
		labelInset: "53.43% 17.26% 32.82% 17.01%",
		labelSize: 24,
	},
};

export { cupRim };

export const FLAVOR_FILL: Record<Flavor | "none", string> = {
	none: "bg-slurpee-empty",
	creativity: "bg-slurpee-ramune",
	explorer: "bg-slurpee-yakult",
	problem_solving: "bg-slurpee-melon",
	communication: "bg-slurpee-strawberry",
	project_management: "bg-slurpee-grape",
};

export const WHIPPED_CREAM: Record<CupSize, StaticImageData> = {
	small: whippedCreamS,
	medium: whippedCreamM,
	large: whippedCreamL,
};
export const WHIPPED_CREAM_INSET = "1.56% 6.18% 74.71% 6.18%";

export const TOPPING_LAYERS: {
	topping: Exclude<Topping, "industry">;
	src: Record<CupSize, StaticImageData>;
	box: Record<CupSize, Box>;
}[] = [
	{
		topping: "software",
		src: { small: bobaS, medium: bobaM, large: bobaL },
		box: {
			small: { left: 38, top: 21, width: 19.161, height: 22 },
			medium: { left: 38, top: 21, width: 27, height: 31 },
			large: { left: 38, top: 21, width: 29.999, height: 34.444 },
		},
	},
	{
		topping: "hardware",
		src: { small: mochiS, medium: mochiM, large: mochiL },
		box: {
			small: { left: 121, top: 44, width: 18.285, height: 16 },
			medium: { left: 115, top: 45, width: 32, height: 28 },
			large: { left: 115, top: 45, width: 38.857, height: 34 },
		},
	},
	{
		topping: "ai_data",
		src: {
			small: poppingPearlsS,
			medium: poppingPearlsM,
			large: poppingPearlsL,
		},
		box: {
			small: { left: 39, top: 247, width: 27.692, height: 22.011 },
			medium: { left: 39, top: 247, width: 39, height: 31 },
			large: { left: 39, top: 247, width: 46, height: 36.564 },
		},
	},
	{
		topping: "infrastructure",
		src: { small: jellyCubes, medium: jellyCubes, large: jellyCubes },
		box: {
			small: { left: 115, top: 228, width: 17, height: 15.111 },
			medium: { left: 115, top: 228, width: 27, height: 24 },
			large: { left: 115, top: 223.56, width: 32, height: 28.444 },
		},
	},
	{
		topping: "design",
		src: { small: sprinkles, medium: sprinkles, large: sprinkles },
		box: {
			small: { left: 24, top: 28, width: 105.66, height: 40.82 },
			medium: { left: 22, top: 26, width: 132, height: 51 },
			large: { left: 22, top: 23.19, width: 139.4, height: 53.86 },
		},
	},
	{
		topping: "fun",
		src: { small: gummyBearsS, medium: gummyBearsM, large: gummyBearsL },
		box: {
			small: { left: 24, top: 9, width: 112.834, height: 59 },
			medium: { left: 24, top: 9, width: 132, height: 69.022 },
			large: { left: 24, top: 9, width: 145.998, height: 76.342 },
		},
	},
];

export const STRAW_OVERHANG = 75;

type StrawColor = "red" | "blue" | "green";

const STRAW: Record<
	StrawColor,
	{
		src: StaticImageData;
		rotate: number;
		width: number;
		height: number;
		small: { left: number; top: number };
		other: { left: number; top: number };
	}
> = {
	red: {
		src: strawRed,
		rotate: 9.83,
		width: 31.403,
		height: 100.053,
		small: { left: 64.26, top: 10.01 },
		other: { left: 79.24, top: 0 },
	},
	blue: {
		src: strawBlue,
		rotate: -8.14,
		width: 28.58,
		height: 100.08,
		small: { left: 35.98, top: 21 },
		other: { left: 51, top: 11 },
	},
	green: {
		src: strawGreen,
		rotate: 9.83,
		width: 31.402,
		height: 100.053,
		small: { left: 91.98, top: 28.01 },
		other: { left: 107, top: 18 },
	},
};

const STRAWS_BY_COUNT: Record<StrawCount, StrawColor[]> = {
	0: [],
	1: ["red"],
	2: ["red", "blue"],
	3: ["red", "green", "blue"],
};

export const STRAW_SIZE = { width: 14.712, height: 98.995 };

export function getStraws(size: CupSize, count: StrawCount) {
	return STRAWS_BY_COUNT[count].map((color) => {
		const straw = STRAW[color];
		const position = size === "small" ? straw.small : straw.other;
		return {
			color,
			src: straw.src,
			rotate: straw.rotate,
			box: { ...position, width: straw.width, height: straw.height },
		};
	});
}
