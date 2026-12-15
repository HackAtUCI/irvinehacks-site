import Image from "next/image";

import { ChipRow } from "./sponsors";
import { u } from "./scale";

/** Left edge of each of the 5 bags, relative to the shelf unit (Figma px) */
const BAG_XS = [46, 168.27, 289.78, 411.29, 532.8];
/** Rendered width of one bag export (357px at 3x), including its drop shadow */
const BAG_WIDTH = 119;

interface ChipShelfRowProps {
	row: ChipRow;
	/** Top of the bags, relative to the shelf unit */
	top: number;
	/** Thin rail that crosses in front of the bags */
	railTop: number;
	/** Shelf board the bags stand on */
	boardTop: number;
	boardHeight: number;
}

export default function ChipShelfRow({
	row: { sponsor, bag },
	top,
	railTop,
	boardTop,
	boardHeight,
}: ChipShelfRowProps) {
	return (
		<>
			{BAG_XS.map((x) => (
				// Lift is quick on hover; on leave the bag falls back with a small bounce,
				// so sweeping the cursor along a row makes the bags cascade.
				<a
					key={x}
					href={sponsor.url}
					target="_blank"
					rel="noopener noreferrer"
					aria-label={`${sponsor.name} (opens in new tab)`}
					className="absolute block transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:translate-y-[calc(-10*var(--u))] hover:duration-150 hover:ease-out focus-visible:translate-y-[calc(-10*var(--u))] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ih-blue motion-reduce:transition-none"
					style={{ left: u(x), top: u(top), width: u(BAG_WIDTH) }}
				>
					<Image
						src={bag}
						alt=""
						sizes={`${BAG_WIDTH}px`}
						className="h-auto w-full"
					/>
				</a>
			))}

			{/* Rail and board sit in front of the bags; clicks pass through to the bags */}
			<div
				aria-hidden="true"
				className="pointer-events-none absolute z-10 bg-shelf-brown"
				style={{ left: u(25), width: u(640), top: u(railTop), height: u(6) }}
			/>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute z-10 bg-shelf-brown"
				style={{
					left: u(25),
					width: u(640),
					top: u(boardTop),
					height: u(boardHeight),
				}}
			/>
		</>
	);
}
