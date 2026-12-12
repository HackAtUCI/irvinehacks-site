import Image from "next/image";

import prizeRack from "@/assets/prize-tracks/Background Rack.svg";
import prizeFloor from "@/assets/prize-tracks/Floor Asset.svg";
import prizeHeader from "@/assets/prize-tracks/header label.svg";
import prizePallet from "@/assets/prize-tracks/pallet.svg";
import PrizeBox from "./PrizeBox";
import cautionStripe from "@/assets/prize-tracks/Caution.svg";
import styles from "./PrizeTracks.module.css";

const prizes = [
	{ title: "Best Overall", description: "HIBOY Electric Scooter" },
	{ title: "Best Runner Up", description: "Creality Ender-3 Series" },
	{ title: "Hacker’s Choice", description: "Bose QCSCNC Headphones" },
	{ title: "Best UI/UX", description: "iPad 128GB" },
];

export default function PrizeTracks() {
	return (
		<section
			aria-labelledby="prize-tracks-heading"
			className={`relative w-full bg-prize-wall pt-8 lg:pt-[7%] ${styles.section}`}
		>
			<h2
				id="prize-tracks-heading"
				className="pointer-events-none relative z-20 m-0 flex justify-center lg:absolute lg:inset-x-0 lg:top-0 lg:pt-[9.2%]"
			>
				<Image
					src={prizeHeader}
					alt="Prize Tracks"
					className={`h-auto w-[76%] max-w-[360px] lg:w-[41%] lg:max-w-none ${styles.headingImage}`}
				/>
			</h2>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-0 bg-top bg-repeat-y bg-[length:100%_auto] lg:hidden"
				style={{ backgroundImage: `url("${prizeRack.src}")` }}
			/>

			<Image src={prizeRack} alt="" className="hidden h-auto w-full lg:block" />

			<div className="relative lg:-mt-[1%]">
				<Image
					src={prizeFloor}
					alt=""
					className="absolute inset-x-0 bottom-0 block h-auto w-full lg:static"
				/>
				<Image
					src={prizePallet}
					alt=""
					className="absolute bottom-[45%] left-1/2 hidden h-auto w-[83%] -translate-x-1/2 drop-shadow-[0_7px_5px_rgba(0,0,0,0.33)] lg:block"
				/>
				<div className="relative mx-auto grid w-[min(72%,260px)] justify-items-center gap-y-5 pb-20 sm:w-[72%] sm:max-w-[580px] sm:grid-cols-2 sm:gap-x-10 lg:absolute lg:bottom-[67%] lg:left-1/2 lg:mx-0 lg:flex lg:w-[76%] lg:max-w-none lg:-translate-x-1/2 lg:justify-between lg:gap-0 lg:pb-0">
					{prizes.map((prize) => (
						<div
							key={prize.title}
							className="w-full [container-type:inline-size] lg:w-[23%] lg:[container-type:normal]"
						>
							<div aria-hidden="true" className="h-[53cqw] lg:hidden" />
							<PrizeBox title={prize.title} description={prize.description} />
						</div>
					))}
				</div>
			</div>

			<Image
				src={cautionStripe}
				alt=""
				className="pointer-events-none absolute inset-x-0 top-0 h-auto w-full"
			/>
			<Image
				src={cautionStripe}
				alt=""
				className="pointer-events-none absolute inset-x-0 bottom-0 h-auto w-full"
			/>
		</section>
	);
}
