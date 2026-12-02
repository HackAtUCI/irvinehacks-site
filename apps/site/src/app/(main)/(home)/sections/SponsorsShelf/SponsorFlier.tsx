import Image, { StaticImageData } from "next/image";

import { u } from "./scale";

import flierTape from "@/assets/sponsors/flier-tape.png";
import squiggleTop from "@/assets/sponsors/flier/squiggle-top.svg";
import squiggleBottom from "@/assets/sponsors/flier/squiggle-bottom.svg";
import heart from "@/assets/sponsors/flier/heart.svg";
import dot from "@/assets/sponsors/flier/dot.svg";
import barcode from "@/assets/sponsors/flier/barcode.svg";
import starTop from "@/assets/sponsors/flier/star-top.svg";
import starBottom from "@/assets/sponsors/flier/star-bottom.svg";

const EMAIL = "hack@uci.edu";

/** Paper size in Figma px; the paper is rotated -7.95° inside a 251×268 box */
const PAPER_W = 220;
const PAPER_H = 240;

/** Decorations: center point on the paper, width, rotation (all from Figma) */
const DECORATIONS: {
	src: StaticImageData;
	cx: number;
	cy: number;
	w: number;
	rotate: number;
}[] = [
	{ src: squiggleTop, cx: 30.61, cy: 27.3, w: 24.96, rotate: -10.93 },
	{ src: squiggleBottom, cx: 83.69, cy: 213.25, w: 24.96, rotate: -138.77 },
	{ src: heart, cx: 142.14, cy: 206.19, w: 11.31, rotate: -18.79 },
	{ src: dot, cx: 62.25, cy: 31.49, w: 6, rotate: 7.95 },
	{ src: dot, cx: 199.88, cy: 173.89, w: 6, rotate: 7.95 },
	{ src: dot, cx: 37.64, cy: 207.79, w: 6, rotate: 7.95 },
	{ src: starTop, cx: 182.14, cy: 21.31, w: 12.73, rotate: 8.51 },
	{ src: starBottom, cx: 20.27, cy: 195.12, w: 12.73, rotate: -11.62 },
	{ src: barcode, cx: 178.14, cy: 213.1, w: 37.38, rotate: 0 },
];

/**
 * "Sponsor Us!" flier taped to the shelf. Sized in design px via `--u`, so the
 * parent decides its scale.
 */
export default function SponsorFlier({
	className = "",
}: {
	className?: string;
}) {
	return (
		<div
			className={`relative shrink-0 ${className}`}
			style={{ width: u(251.07), height: u(268.11) }}
		>
			<div
				className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-[7.95deg] bg-coupon-bg text-center text-flier-ink shadow-[2px_4px_4px_0px_rgba(0,0,0,0.25)]"
				style={{ width: u(PAPER_W), height: u(PAPER_H) }}
			>
				{DECORATIONS.map(({ src, cx, cy, w, rotate }) => (
					<Image
						key={`${cx}-${cy}`}
						src={src}
						alt=""
						aria-hidden="true"
						className="pointer-events-none absolute h-auto max-w-none"
						style={{
							left: u(cx),
							top: u(cy),
							width: u(w),
							transform: `translate(-50%, -50%) rotate(${rotate}deg)`,
						}}
					/>
				))}

				<span
					aria-hidden="true"
					className="absolute -translate-x-1/2 -translate-y-1/2 rotate-[10.1deg] whitespace-nowrap font-nunito font-semibold leading-normal text-black [text-shadow:0px_2px_2px_rgba(0,0,0,0.25)]"
					style={{ left: u(185.79), top: u(193.28), fontSize: u(12) }}
				>
					2027!
				</span>

				<p
					className="absolute m-0 -translate-x-1/2 font-handwritten leading-normal"
					style={{
						left: u(112.18),
						top: u(50.58),
						width: u(188),
						fontSize: u(40),
					}}
				>
					Sponsor Us!
				</p>
				<p
					className="absolute m-0 -translate-x-1/2 font-handwritten leading-normal"
					style={{
						left: u(111.37),
						top: u(107),
						width: u(188),
						fontSize: u(24),
					}}
				>
					Email us at{" "}
					<a
						href={`mailto:${EMAIL}`}
						className="group/email focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ih-blue"
					>
						{/* Hidden bold copy reserves the bold width, so hovering doesn't shift the text */}
						<span className="inline-grid">
							<span className="col-start-1 row-start-1 underline group-hover/email:font-bold group-focus-visible/email:font-bold">
								{EMAIL}
							</span>
							<span
								aria-hidden="true"
								className="invisible col-start-1 row-start-1 font-bold"
							>
								{EMAIL}
							</span>
						</span>
					</a>
					!
				</p>
			</div>

			{/* Pink tape holding the flier up (not rotated with the paper) */}
			<Image
				src={flierTape}
				alt=""
				aria-hidden="true"
				sizes="44px"
				className="pointer-events-none absolute h-auto max-w-none -translate-x-1/2 -translate-y-1/2"
				style={{ left: u(99.04), top: u(12.1), width: u(44) }}
			/>
		</div>
	);
}
