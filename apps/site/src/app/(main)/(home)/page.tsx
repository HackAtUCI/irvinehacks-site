import ComingSoonHero from "./sections/ComingSoon/ComingSoonHero";
import About from "./sections/About/About";
// TODO: Re-enable sponsors sections once finalized.
// import SponsorsShelf from "./sections/SponsorsShelf/SponsorsShelf";
// import SponsorTracks from "./sections/SponsorTracks/SponsorTracks";
// TODO: Re-enable PrizeTracks once released (late Jan, ~1/22) and confirm prizes have been ordered before adding images.
// import PrizeTracks from "./sections/Prizes/PrizeTracks";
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
			{/* TODO: Re-enable sponsors sections once finalized. */}
			{/* <SponsorsShelf /> */}
			{/* TODO: Re-enable PrizeTracks once released (late Jan, ~1/22) and confirm prizes have been ordered before adding images. */}
			{/* <PrizeTracks /> */}
			{/* <SponsorTracks /> */}
			<TeamSection />
			<FAQ />
		</main>
	);
}
