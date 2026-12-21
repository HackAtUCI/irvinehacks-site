import ComingSoonHero from "./sections/ComingSoon/ComingSoonHero";
import InterestFormsSection from "./sections/ComingSoon/InterestFormsSection";

import PrizeTracks from "./sections/Prizes/PrizeTracks";
import SponsorTracks from "./sections/SponsorTracks/SponsorTracks";

export const revalidate = 60;

export default function Home() {
	return (
		<main className="w-full bg-cream">
			<ComingSoonHero />
			<InterestFormsSection />
			<PrizeTracks />
			<SponsorTracks />
		</main>
	);
}
