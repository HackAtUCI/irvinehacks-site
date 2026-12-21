import Image from "next/image";

import heroBase from "@/assets/coming-soon/hero-base.svg";

export default function ComingSoonHero() {
	return (
		<section className="relative h-[580px] w-full overflow-hidden bg-cream sm:h-[780px] lg:h-[1080px]">
			{/* Storefront hero illustration */}
			<div className="pointer-events-none absolute inset-0">
				<Image
					src={heroBase}
					alt="IrvineHacks 2027 storefront background"
					fill
					priority
					className="object-cover object-center"
				/>
			</div>
		</section>
	);
}
