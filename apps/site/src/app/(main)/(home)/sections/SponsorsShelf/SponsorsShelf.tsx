import Image from "next/image";

import ChipShelfRow from "./ChipShelfRow";
import SponsorFlier from "./SponsorFlier";
import { CHIP_ROWS } from "./sponsors";
import { u } from "./scale";

import backgroundShelves from "@/assets/sponsors/background-shelves.png";
import floor from "@/assets/sponsors/floor.png";
import drinksShelfTop from "@/assets/sponsors/drinks-shelf-top.png";
import drinksShelfMiddle from "@/assets/sponsors/drinks-shelf-middle.png";
import sponsorsSign from "@/assets/sponsors/sponsors-sign.png";
import flareSmall from "@/assets/sponsors/flare-small.png";
import flareLarge from "@/assets/sponsors/flare-large.png";
import mascot from "@/assets/sponsors/mascot-janitor.png";

/*
 * All positions are Figma px relative to the top-left of the shelf unit (690×1278),
 * converted with u() so the scene scales as one piece:
 * - md+: the full 1440px scene, at 1px per design px from 1440px wide, shrinking below that.
 * - mobile: just the shelf unit, filling the screen width; mascot and flier go below it.
 */
const UNIT_W = 690;
const UNIT_H = 1278;
/** Room above the shelf for the sign and flares that stick out of it */
const TOP_SPACE = 135;
/** Where the shelf unit sits within the 1440px-wide Figma frame */
const UNIT_LEFT_IN_FRAME = 374;

/** Geometry of the four chip rows, top to bottom (paired with CHIP_ROWS) */
const CHIP_ROW_LAYOUT = [
	{ top: 258, railTop: 366, boardTop: 400, boardHeight: 24 },
	{ top: 463.49, railTop: 572, boardTop: 605, boardHeight: 25 },
	{ top: 878, railTop: 987, boardTop: 1020, boardHeight: 24 },
	{ top: 1081.79, railTop: 1190, boardTop: 1223, boardHeight: 55 },
];

export default function SponsorsShelf() {
	return (
		<section
			id="sponsors"
			aria-labelledby="sponsors-heading"
			className="relative w-full overflow-hidden bg-cream [--u:calc((100vw_-_32px)/690)] md:[--u:min(1px,calc(100vw/1440))]"
		>
			<h2 id="sponsors-heading" className="sr-only">
				Sponsors
			</h2>

			{/* Top space is padding (not the unit's margin) so it can't collapse out of
			    this wrapper, which the mascot and flier are positioned against on md+ */}
			<div
				className="relative mx-auto w-[calc(690*var(--u))] md:w-[calc(1440*var(--u))] md:pb-[calc(217*var(--u))]"
				style={{ paddingTop: u(TOP_SPACE) }}
			>
				{/* Shelf unit */}
				<div
					className="relative md:ml-[calc(374*var(--u))]"
					style={{ width: u(UNIT_W), height: u(UNIT_H) }}
				>
					{/* Faded shelves to the left and right, and the floor (desktop only) */}
					<Image
						src={backgroundShelves}
						alt=""
						aria-hidden="true"
						sizes="(min-width: 768px) 100vw, 1px"
						className="pointer-events-none absolute hidden h-auto max-w-none md:block"
						style={{
							left: u(-UNIT_LEFT_IN_FRAME),
							top: 0,
							width: u(1440),
						}}
					/>
					<Image
						src={floor}
						alt=""
						aria-hidden="true"
						sizes="(min-width: 768px) 100vw, 1px"
						className="pointer-events-none absolute hidden h-auto max-w-none md:block"
						style={{
							left: u(-UNIT_LEFT_IN_FRAME),
							top: u(UNIT_H),
							width: u(1440),
						}}
					/>

					{/* Unit back panel */}
					<div
						aria-hidden="true"
						className="absolute inset-x-0 bg-shelf-cream"
						style={{ top: u(17.25), bottom: 0 }}
					/>

					{/* Drink shelves (decorative) */}
					<Image
						src={drinksShelfTop}
						alt=""
						aria-hidden="true"
						sizes="642px"
						className="pointer-events-none absolute h-auto max-w-none"
						style={{ left: u(23), top: u(33.65), width: u(642) }}
					/>
					<Image
						src={drinksShelfMiddle}
						alt=""
						aria-hidden="true"
						sizes="640px"
						className="pointer-events-none absolute h-auto max-w-none"
						style={{ left: u(25), top: u(657.7), width: u(640) }}
					/>

					{/* Sponsor chip rows */}
					{CHIP_ROWS.map((row, i) => (
						<ChipShelfRow key={i} row={row} {...CHIP_ROW_LAYOUT[i]} />
					))}

					{/* Frame: side posts and top bar */}
					<div
						aria-hidden="true"
						className="absolute z-10 bg-shelf-brown"
						style={{ left: 0, top: u(14), width: u(29), bottom: 0 }}
					/>
					<div
						aria-hidden="true"
						className="absolute z-10 bg-shelf-brown"
						style={{ right: 0, top: u(14), width: u(29), bottom: 0 }}
					/>
					<div
						aria-hidden="true"
						className="absolute inset-x-0 top-0 z-10 bg-shelf-brown"
						style={{ height: u(17.25) }}
					/>

					{/* "SPONSORS / thank you" sign and flares */}
					<Image
						src={sponsorsSign}
						alt=""
						aria-hidden="true"
						sizes="335px"
						className="pointer-events-none absolute z-20 h-auto max-w-none"
						style={{ left: u(1.84), top: u(-118.66), width: u(335) }}
					/>
					<Image
						src={flareLarge}
						alt=""
						aria-hidden="true"
						sizes="47px"
						className="pointer-events-none absolute z-20 h-auto max-w-none -translate-x-1/2 -translate-y-1/2"
						style={{ left: u(366.78), top: u(-79.63), width: u(46.81) }}
					/>
					<Image
						src={flareSmall}
						alt=""
						aria-hidden="true"
						sizes="61px"
						className="pointer-events-none absolute z-20 h-auto max-w-none -translate-x-1/2 -translate-y-1/2"
						style={{ left: u(378.67), top: u(-45.79), width: u(60.45) }}
					/>
				</div>

				{/* Mascot and flier: under the shelf on mobile, placed on the scene on md+ */}
				<div className="flex flex-wrap items-end justify-center gap-4 pb-12 pt-10 md:contents">
					<Image
						src={mascot}
						alt="IrvineHacks koala mascot sweeping the store"
						sizes="(min-width: 768px) 376px, 136px"
						className="z-20 h-auto max-w-none shrink-0 [--u:0.36px] md:absolute md:left-[calc(50*var(--u))] md:top-[calc(1018*var(--u))] md:[--u:inherit]"
						style={{ width: u(376) }}
					/>
					<SponsorFlier className="z-20 [--u:0.72px] md:absolute md:left-[calc(962*var(--u))] md:top-[calc(737*var(--u))] md:[--u:inherit]" />
				</div>
			</div>
		</section>
	);
}
