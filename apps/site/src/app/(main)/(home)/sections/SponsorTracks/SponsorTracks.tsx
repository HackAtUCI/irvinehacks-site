"use client";

import SponsorTrackBox from "./SponsorTrackBox";
import firstAmericanLogo from "@/assets/sponsor-tracks/first-american-logo.webp";
import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import cautionStripe from "@/assets/prize-tracks/Caution.svg";

export default function SponsorTracks() {
	const reduceMotion = useReducedMotion();

	return (
		<section
			aria-labelledby="sponsor-tracks-heading"
			className="relative w-full overflow-x-clip bg-sponsor-wall px-6 py-12"
		>
			<motion.div
				className="relative z-10"
				initial={reduceMotion ? false : { y: -24, opacity: 0 }}
				whileInView={{ y: 0, opacity: 1 }}
				viewport={{ once: true }}
				transition={{ duration: reduceMotion ? 0 : 0.45, ease: "easeOut" }}
			>
				<h2
					id="sponsor-tracks-heading"
					className="relative z-10 mx-auto my-0 w-fit -rotate-1 bg-ink px-4 py-3 text-center font-chakra text-xl font-bold uppercase tracking-[0.14em] text-sunglow lg:px-8 lg:py-3.5 lg:text-[32.174px] lg:leading-[42px] lg:tracking-[6.894px]"
				>
					Sponsor Tracks
				</h2>
			</motion.div>
			<div className="mx-auto mt-6 grid max-w-[1440px] grid-cols-1 justify-items-center gap-8 lg:grid-cols-2 lg:pb-[9%] lg:[&>*:nth-child(even)]:translate-y-[26%]">
				{[
					{ id: "top-left", x: -48, logo: firstAmericanLogo },
					{ id: "top-right", x: 48, reverseTilt: true },
					{ id: "bottom-left", x: -48, reverseTilt: true },
					{ id: "bottom-right", x: 48 },
				].map(({ id, x, reverseTilt, logo }) => (
					<div key={id} className="w-full max-w-[460px] lg:max-w-[667px]">
						<motion.div
							initial={reduceMotion ? false : { x, opacity: 0 }}
							whileInView={{ x: 0, opacity: 1 }}
							viewport={{ once: true, amount: 0.2 }}
							transition={{
								duration: reduceMotion ? 0 : 0.45,
								ease: "easeOut",
							}}
						>
							<SponsorTrackBox
								sponsor="First American"
								title="Best Use of AI in Real Estate"
								description="$150 worth of First American merch + guaranteed first-round interviews for summer ’26 internships."
								tilt={reverseTilt ? "right" : "left"}
								logo={logo}
							/>
						</motion.div>
					</div>
				))}
			</div>
			<Image
				src={cautionStripe}
				alt=""
				className="pointer-events-none absolute inset-x-0 bottom-0 block h-auto w-full"
			/>
		</section>
	);
}
