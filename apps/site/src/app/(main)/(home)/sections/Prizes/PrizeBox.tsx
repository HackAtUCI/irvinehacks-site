import Image from "next/image";

import box from "@/assets/prize-tracks/box.svg";
import rightFlap from "@/assets/prize-tracks/right-box-flap.svg";
import leftFlap from "@/assets/prize-tracks/left-box-flap.svg";

type PrizeBoxProps = {
	title: string;
	description: string;
};

export default function PrizeBox({ title, description }: PrizeBoxProps) {
	return (
		<div data-prize-box className="group relative [container-type:inline-size]">
			<div
				aria-hidden="true"
				className="absolute bottom-[60%] left-1/2 h-full w-[85%] -translate-x-1/2 rounded-t-[12cqw] bg-cream duration-300 ease-out motion-safe:transition-transform motion-safe:group-hover:-translate-y-[28cqw]"
			/>

			<Image src={box} alt="" className="relative block h-auto w-full" />

			<Image
				src={leftFlap}
				alt=""
				className="pointer-events-none absolute -left-[19%] top-0 h-auto w-[21%] lg:-left-[30%] lg:w-[30%]"
			/>
			<Image
				src={rightFlap}
				alt=""
				className="pointer-events-none absolute -right-[19%] top-0 h-auto w-[21%] lg:-right-[30%] lg:w-[30%]"
			/>

			<div className="absolute left-[11%] top-[51%] w-[77%] origin-top-left -rotate-2">
				<h3 className="m-0 font-storefront text-[max(16px,8cqw)] leading-none text-coral lg:text-[8cqw]">
					{title}
				</h3>
				<p className="m-0 font-nunito text-[max(12px,5.6cqw)] leading-tight text-ink lg:text-[5.6cqw]">
					{description}
				</p>
			</div>
		</div>
	);
}
