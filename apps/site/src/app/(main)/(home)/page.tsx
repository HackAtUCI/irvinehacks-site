import ComingSoonHero from "./sections/ComingSoon/ComingSoonHero";
import About from "./sections/About/About";
import SponsorsShelf from "./sections/SponsorsShelf/SponsorsShelf";
import PrizeTracks from "./sections/Prizes/PrizeTracks";
import SponsorTracks from "./sections/SponsorTracks/SponsorTracks";
import FAQ from "./sections/FAQ/FAQ";
import TeamSection from "./sections/Team/TeamSection";

export const revalidate = 60;

export default function Home() {
	return (
		<main className="w-full bg-cream">
			<ComingSoonHero />
			<div className="relative z-0 -mt-[35vh]">
				<About />
			</div>
			<SponsorsShelf />
			<PrizeTracks />
			<SponsorTracks />
			<TeamSection />
			<FAQ />
		</main>
	);
}
