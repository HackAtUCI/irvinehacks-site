import Image, { type StaticImageData } from "next/image";

import box from "@/assets/sponsor-tracks/sponsor-box.svg";

type SponsorTrackBoxProps = {
	sponsor: string;
	title: string;
	description: string;
	tilt?: "left" | "right";
	logo?: StaticImageData;
};

export default function SponsorTrackBox({
	sponsor,
	title,
	description,
	tilt = "left",
	logo,
}: SponsorTrackBoxProps) {
	return (
		<article className="w-full max-w-[667px] [container-type:inline-size]">
			<div aria-hidden="true" className="h-[20cqw]" />

			<div className="group relative">
				<div
					aria-hidden="true"
					className="absolute -top-[16cqw] left-[20%] aspect-[344/246] w-[52%] rotate-[2deg] rounded-[4.5cqw] bg-sunglow duration-300 ease-out motion-safe:transition-transform motion-safe:group-hover:-translate-y-[7cqw]"
				/>

				<div className={`relative ${tilt === "right" ? "rotate-[13deg]" : ""}`}>
					<Image
						src={box}
						alt=""
						className="block h-auto w-full drop-shadow-[0_1.6cqw_1cqw_rgba(0,0,0,0.28)]"
					/>

					<div className="absolute left-[5.1%] top-[46.7%] flex w-[88.2%] origin-top-left -rotate-[8.77deg] flex-col gap-[0.85cqw] px-[2.5cqw] py-[2.4cqw]">
						<div className="flex items-center justify-start gap-[1.5cqw]">
							{logo && (
								<Image
									src={logo}
									alt=""
									className="h-[6cqw] w-[11cqw] shrink-0 object-contain object-left"
								/>
							)}
							<p className="m-0 text-left font-chakra text-[1.65cqw] font-semibold uppercase leading-[normal] tracking-[0.15cqw] text-boulder">
								Presented by {sponsor}
							</p>
						</div>
						<h3 className="m-0 mt-[0.8cqw] font-storefront text-[3.9cqw] font-normal leading-[1.05] text-stripe-green">
							{title}
						</h3>
						<p className="m-0 font-nunito text-[2.25cqw] font-normal leading-[1.45] text-cod-gray">
							{description}
						</p>
					</div>
				</div>
			</div>
		</article>
	);
}
