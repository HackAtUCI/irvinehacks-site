import type { StaticImageData } from "next/image";

import bagEkadenceGreen from "@/assets/sponsors/bag-ekadence-green.svg";
import bagGoogleYellow from "@/assets/sponsors/bag-google-yellow.svg";
import bagGoogleRed from "@/assets/sponsors/bag-google-red.svg";
import bagEkadenceBlue from "@/assets/sponsors/bag-ekadence-blue.svg";

export interface Sponsor {
	name: string;
	url: string;
}

const EKADENCE: Sponsor = { name: "eKadence", url: "https://www.ekadence.com" };
const GOOGLE: Sponsor = { name: "Google", url: "https://about.google/" };

export interface ChipRow {
	sponsor: Sponsor;
	/** Chip bag artwork (with the sponsor's logo) exported from Figma as SVG */
	bag: StaticImageData;
}

/**
 * The four chip rows on the shelf, top to bottom. Each row shows 5 bags of one sponsor.
 * To change a sponsor, swap the entry here (and add its bag artwork to assets/sponsors).
 */
export const CHIP_ROWS: [ChipRow, ChipRow, ChipRow, ChipRow] = [
	{ sponsor: EKADENCE, bag: bagEkadenceGreen },
	{ sponsor: GOOGLE, bag: bagGoogleYellow },
	{ sponsor: GOOGLE, bag: bagGoogleRed },
	{ sponsor: EKADENCE, bag: bagEkadenceBlue },
];
