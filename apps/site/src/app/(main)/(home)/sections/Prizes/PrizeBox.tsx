import { Fragment } from "react";
import Image from "next/image";

import box from "@/assets/prize-tracks/box.svg";
import rightFlap from "@/assets/prize-tracks/right-box-flap.svg";
import leftFlap from "@/assets/prize-tracks/left-box-flap.svg";

type PrizeBoxProps = {
	title: string;
	description: string;
};

const BARCODE_STOPS = [
	[0, 2.86],
	[4.29, 7.14],
	[10, 12.86],
	[14.29, 17.14],
	[20, 22.86],
	[24.29, 27.14],
	[30, 32.86],
	[34.29, 37.14],
	[40, 42.86],
	[44.29, 47.14],
	[50, 52.86],
	[54.29, 57.14],
	[60, 62.86],
	[64.29, 67.14],
	[70, 72.86],
	[74.29, 77.14],
	[80, 82.86],
	[84.29, 87.14],
	[90, 92.86],
	[94.29, 97.14],
];

export default function PrizeBox({ title, description }: PrizeBoxProps) {
	return (
		<div data-prize-box className="group relative">
			<div
				aria-hidden="true"
				className="absolute bottom-[60%] left-1/2 z-0 h-full w-[85%] -translate-x-1/2 rounded-t-[14%] bg-cream shadow-[0_10px_0_rgba(0,0,0,0.12)] duration-300 ease-out motion-safe:transition-transform motion-safe:group-hover:-translate-y-[33%]"
			/>

			<Image
				src={leftFlap}
				alt=""
				className="pointer-events-none absolute -left-[19%] top-[0.5%] z-0 h-auto w-[21%] lg:-left-[30%] lg:w-[31.5%]"
			/>
			<Image
				src={rightFlap}
				alt=""
				className="pointer-events-none absolute -right-[19%] top-[0.5%] z-0 h-auto w-[21%] lg:-right-[30%] lg:w-[31.5%]"
			/>

			<div className="relative z-10 drop-shadow-[0_10px_5px_rgba(0,0,0,0.25)] [container-type:inline-size]">
				<Image src={box} alt="" className="block h-auto w-full" />

				<div className="absolute bottom-[5.8%] left-[5.5%] flex w-[87.2%] origin-bottom-left -rotate-2 flex-col bg-[#fffdf7] px-[4.8cqw] pb-[4cqw] pt-[4.8cqw] shadow-[0_3px_3px_rgba(0,0,0,0.12)]">
					<span className="font-chakra text-[4cqw] font-semibold uppercase leading-none tracking-[0.4cqw] text-boulder">
						SHIP TO
					</span>
					<h3 className="m-0 font-storefront text-[8.8cqw] font-normal leading-[1.05] text-coral">
						{title.split("/").map((part, idx) => (
							<Fragment key={idx}>
								{idx > 0 && (
									<>
										/<wbr />
									</>
								)}
								{part}
							</Fragment>
						))}
					</h3>
					<p className="m-0 pt-[0.8cqw] font-nunito text-[5.6cqw] leading-tight text-ink">
						{description}
					</p>
					<div className="flex justify-end pt-[3.2cqw]">
						<svg
							aria-hidden="true"
							viewBox="0 0 100 34"
							preserveAspectRatio="none"
							className="h-[9.6cqw] w-[28cqw]"
						>
							{BARCODE_STOPS.map(([start, end]) => (
								<rect
									key={start}
									x={start}
									y={0}
									width={end - start}
									height={34}
									fill="#111111"
								/>
							))}
						</svg>
					</div>
				</div>
			</div>
		</div>
	);
}
