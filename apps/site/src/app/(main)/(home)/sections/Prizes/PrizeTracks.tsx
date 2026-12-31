import Image from "next/image";

import prizeRack from "@/assets/prize-tracks/Background Rack.svg";
import prizeFloor from "@/assets/prize-tracks/Floor Asset.svg";
import prizeHeader from "@/assets/prize-tracks/header label.svg";
import prizePallet from "@/assets/prize-tracks/pallet.svg";
import PrizeBox from "./PrizeBox";
import cautionStripe from "@/assets/prize-tracks/Caution.svg";

// TODO: Confirm prizes have been ordered before adding prize pictures here.
const topRowPrizes = [
	{ title: "Best Overall", description: "iPad (128 GB)" },
	{ title: "Runner Up", description: "Metaquest (VR Headset)" },
	{ title: "Second Runner Up", description: "Bose Headphones" },
	{ title: "Best for Students", description: "Pickleball Paddles" },
];

const bottomRowPrizes = [
	{ title: "Topic #2", description: "Echo Dot (Agave Green)" },
	{ title: "Topic #3", description: "Hiro Roku TV 43” Inch TV" },
	{ title: "Meme Hack/Hacker’s Choice", description: "Instant Pot" },
];

const allPrizes = [...topRowPrizes, ...bottomRowPrizes];

export default function PrizeTracks() {
	return (
		<section
			aria-labelledby="prize-tracks-heading"
			className="relative w-full overflow-x-clip bg-prize-wall pt-8 lg:pt-[8.3%]"
		>
			<h2
				id="prize-tracks-heading"
				className="pointer-events-none relative z-20 m-0 flex justify-center lg:absolute lg:inset-x-0 lg:top-0 lg:pt-[11.2%]"
			>
				<Image
					src={prizeHeader}
					alt="Prize Tracks"
					className="h-auto w-[76%] max-w-[360px] lg:w-[41%] lg:max-w-none"
				/>
			</h2>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-0 bg-top bg-repeat-y bg-[length:100%_auto] lg:hidden"
				style={{ backgroundImage: `url("${prizeRack.src}")` }}
			/>

			<Image src={prizeRack} alt="" className="hidden h-auto w-full lg:block" />

			<div className="relative lg:-mt-[0.7%]">
				<Image
					src={prizeFloor}
					alt=""
					className="absolute inset-x-0 bottom-0 block h-auto w-full lg:static"
				/>

				{/* Mobile / Tablet grid */}
				<div className="relative mx-auto grid w-[min(72%,260px)] justify-items-center gap-y-5 pb-20 sm:w-[72%] sm:max-w-[580px] sm:grid-cols-2 sm:gap-x-10 lg:hidden">
					{allPrizes.map((prize) => (
						<div
							key={prize.title}
							className="w-full [container-type:inline-size] sm:last:col-span-2 sm:last:w-[calc(50%-20px)]"
						>
							<div aria-hidden="true" className="h-[55cqw]" />
							<PrizeBox title={prize.title} description={prize.description} />
						</div>
					))}
				</div>

				{/* Desktop 2-pallet layout */}
				<div className="hidden lg:absolute lg:inset-x-0 lg:bottom-[3.5%] lg:flex lg:flex-col lg:items-center">
					<div className="relative z-10 flex w-[73.6%] justify-between">
						{topRowPrizes.map((prize) => (
							<div key={prize.title} className="w-[23.58%]">
								<PrizeBox title={prize.title} description={prize.description} />
							</div>
						))}
					</div>
					<Image
						src={prizePallet}
						alt=""
						className="relative z-0 h-auto w-[79.17%] drop-shadow-[0_7px_5px_rgba(0,0,0,0.33)]"
					/>

					<div className="relative z-10 mt-[15.3%] flex w-[54.86%] justify-between">
						{bottomRowPrizes.map((prize) => (
							<div key={prize.title} className="w-[31.65%]">
								<PrizeBox title={prize.title} description={prize.description} />
							</div>
						))}
					</div>
					<Image
						src={prizePallet}
						alt=""
						className="relative z-0 h-auto w-[79.17%] drop-shadow-[0_7px_5px_rgba(0,0,0,0.33)]"
					/>
				</div>
			</div>

			<Image
				src={cautionStripe}
				alt=""
				className="pointer-events-none absolute inset-x-0 top-0 z-30 h-auto w-full"
			/>
			<Image
				src={cautionStripe}
				alt=""
				className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-auto w-full"
			/>
		</section>
	);
}
