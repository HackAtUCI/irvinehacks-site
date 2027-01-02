import Image from "next/image";
import Link from "next/link";

import CouponButton, {
	CouponButtonProps,
} from "@/lib/components/CouponButton/CouponButton";
import TapedPaper from "@/lib/components/TapedPaper/TapedPaper";
import RoleSelector from "@/lib/components/RoleSelector/RoleSelector";

import HiringPoster from "./HiringPoster";

import applyNowTicket from "@/assets/about/apply-now-ticket.svg";
import mascotCashier from "@/assets/about/mascot-cashier.png";
import cashierFlares from "@/assets/about/cashier-flares.svg";
import greenOnionHackers from "@/assets/about/green-onion-hackers.svg";
import greenOnionProjects from "@/assets/about/green-onion-projects.svg";
import broccoliPrizes from "@/assets/about/broccoli-prizes.svg";
import barcodeHackers from "@/assets/about/barcode-hackers.svg";
import barcodeProjects from "@/assets/about/barcode-projects.svg";
import barcodePrizes from "@/assets/about/barcode-prizes.svg";

type StatCoupon = CouponButtonProps & {
	/** Wrapper classes handling the Figma tilt + placement (overlap with the card on md+) */
	wrapperClass: string;
};

const COUPON_COLORS = {
	panelBgClass: "bg-coupon-blue",
	accentTextClass: "text-coupon-blue",
	stubBgClass: "bg-coupon-green",
	expColorClass: "text-coupon-cream",
	notchBgClass: "bg-coupon-bg",
} as const;

// Reading order left→right as in Figma; Prizes gets z-10 on md+ so it sits on top.
// md+ positions are the coupon centers measured from the card column's top-left in Figma.
const STAT_COUPONS: StatCoupon[] = [
	{
		...COUPON_COLORS,
		title: "600+",
		subtitle: "Hackers",
		illustration: greenOnionHackers,
		illustrationClass:
			"-right-[3px] top-[5px] h-[135px] w-[76px] rotate-[7deg] sm:h-[150.75px] sm:w-[84.1px]",
		barcode: barcodeHackers,
		wrapperClass:
			"max-[379px]:scale-90 origin-left -rotate-[3deg] z-30 md:origin-center md:absolute md:left-[130px] md:top-[533px] md:scale-90 md:-translate-x-1/2 md:-translate-y-1/2 md:rotate-[9.46deg]",
	},
	{
		...COUPON_COLORS,
		title: "$4500+",
		subtitle: "in prizes",
		illustration: broccoliPrizes,
		illustrationClass:
			"-right-[3px] top-[11px] h-[99px] w-[71px] rotate-[36.78deg] skew-x-[4deg] sm:h-[110px] sm:w-[79.3px]",
		barcode: barcodePrizes,
		wrapperClass:
			"max-[379px]:scale-90 origin-left rotate-0 z-20 md:origin-center md:absolute md:left-[303px] md:top-[448px] md:scale-90 md:z-10 md:-translate-x-1/2 md:-translate-y-1/2",
	},
	{
		...COUPON_COLORS,
		title: "150+",
		subtitle: "Projects",
		illustration: greenOnionProjects,
		illustrationClass:
			"-right-[11px] -top-[3px] h-[100px] w-[79px] rotate-3 skew-x-[4deg] sm:h-[110.9px] sm:w-[88.16px]",
		barcode: barcodeProjects,
		wrapperClass:
			"max-[379px]:scale-90 origin-left rotate-[3deg] z-10 md:origin-center md:absolute md:left-[504px] md:top-[517px] md:scale-90 md:-translate-x-1/2 md:-translate-y-1/2 md:-rotate-[9.16deg]",
	},
];

function StripeDivider({ position }: { position: "top" | "bottom" }) {
	const stripes = (
		<>
			<div className="h-[16px] w-full bg-stripe-blue lg:h-[26px]" />
			<div className="mt-1.5 h-[11px] w-full bg-stripe-green lg:mt-[9px] lg:h-[18px]" />
		</>
	);

	return (
		<div aria-hidden="true" className="w-full">
			{position === "top" ? (
				<>
					<div className="h-[48px] w-full bg-wall-line sm:h-[68px] lg:h-[86px]" />
					<div className="mt-3.5 sm:mt-5 lg:mt-[23px]">{stripes}</div>
				</>
			) : (
				<>
					{stripes}
					{/* TODO: Re-enable wall-line bar when SponsorsShelf is restored. */}
					{/* <div className="mt-3.5 h-[48px] w-full bg-wall-line sm:mt-5 sm:h-[68px] lg:mt-[32px] lg:h-[86px]" /> */}
				</>
			)}
		</div>
	);
}

export default function About() {
	return (
		<section
			id="about"
			aria-labelledby="about-heading"
			className="relative w-full overflow-hidden bg-cream"
		>
			<StripeDivider position="top" />

			<div className="mx-auto flex w-full max-w-[1208px] flex-col gap-16 px-5 pb-24 pt-20 sm:px-10 sm:pb-28 sm:pt-24 lg:pb-32 lg:pt-28 xl:gap-[76px] xl:px-0 xl:py-[120px] xl:[zoom:0.86]">
				{/* Top Row: Apply Now + Hiring poster (left) | What is IrvineHacks? + Stat coupons (right) */}
				<div className="flex flex-col items-center gap-16 xl:flex-row xl:items-start xl:gap-[116px]">
					<div className="flex w-full max-w-[425px] shrink-0 flex-col items-center gap-6 sm:gap-[27px]">
						<Link
							href="/applications"
							aria-label="Apply Now!"
							className="group relative inline-flex w-[260px] shrink-0 items-center justify-center transition-transform duration-200 hover:scale-105 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ih-blue sm:w-[342px]"
						>
							<Image
								src={applyNowTicket}
								alt="Apply Now!"
								className="pointer-events-none h-auto w-full select-none object-contain"
							/>
						</Link>

						<div className="flex w-full justify-center">
							<HiringPoster />
						</div>
					</div>

					{/* Right: What is IrvineHacks? card + stat coupons */}
					<div className="relative flex w-full max-w-[589px] shrink-0 flex-col items-center md:mr-[49px] md:h-[610px] md:justify-start xl:mr-0 xl:mt-[12px]">
						<div className="flex w-full justify-center md:h-[417px] md:items-center">
							<TapedPaper
								variant="card"
								className="w-full max-w-[563px] rotate-2 px-6 py-8 drop-shadow-[0px_11.65px_12.49px_rgba(60,40,10,0.18)] sm:rotate-[4.07deg] sm:px-[30px] sm:py-[41px]"
							>
								<div className="flex flex-col gap-[16.65px] text-black">
									<h2
										id="about-heading"
										className="m-0 font-londrina text-[32px] font-normal leading-normal sm:text-[40px]"
									>
										What is IrvineHacks?
									</h2>
									<div className="font-nunito text-[15px] font-normal leading-normal sm:text-[16.65px]">
										<p className="m-0">
											IrvineHacks is the largest collegiate hackathon in Orange
											County, and we continue expanding and improving our event
											every year. Our focus? - Enhance the community around us
											by giving students the platform to unleash their
											creativity in an environment of forward thinking
											individuals.
										</p>
										<p className="m-0 mt-[1.364em]">
											This year, IrvineHacks will take place the weekend of
											February 12th to 14th. The event will be 100% in-person
											during the day (not overnight). Free workshops, socials,
											food, and swag will be provided!
										</p>
									</div>
								</div>
							</TapedPaper>
						</div>

						{/* Stat coupons: stacked under the card on mobile, overlapping its bottom on md+ */}
						<div className="relative z-10 mt-8 flex flex-col items-center -space-y-2 md:static md:mt-0 md:space-y-0">
							{STAT_COUPONS.map(({ wrapperClass, ...coupon }) => (
								<div key={coupon.subtitle} className={wrapperClass}>
									<CouponButton {...coupon} />
								</div>
							))}
						</div>
					</div>
				</div>
			</div>

			{/* Green / Blue / Green divider separating event overview from all 4 application roles */}
			<div aria-hidden="true" className="w-full">
				<div className="h-[11px] w-full bg-stripe-green lg:h-[18px]" />
				<div className="mt-1.5 h-[16px] w-full bg-stripe-blue lg:mt-[9px] lg:h-[26px]" />
				<div className="mt-1.5 h-[11px] w-full bg-stripe-green lg:mt-[9px] lg:h-[18px]" />
			</div>

			<div className="mx-auto flex w-full max-w-[1208px] flex-col gap-20 px-5 pb-16 pt-20 sm:px-10 sm:pb-24 sm:pt-24 lg:pt-28 xl:gap-[104px] xl:px-0">
				{/* Triple Role Selector: Hacker / Mentor / Volunteer */}
				<RoleSelector />

				{/* Bottom Row: Cashier mascot (left) | Interested in Judging? card (right) */}
				<div className="flex flex-col-reverse items-center gap-12 xl:flex-row xl:items-center xl:justify-between xl:gap-[116px]">
					<div className="relative flex w-full max-w-[320px] shrink-0 justify-center sm:max-w-[360px] xl:max-w-[425px]">
						<div className="relative aspect-[306/375] w-[240px] sm:w-[306px]">
							<Image
								src={mascotCashier}
								alt="IrvineHacks anteater mascot at the 2027 cash register"
								style={{
									left: "6.8451%",
									top: "7.9276%",
									width: "92.4837%",
									height: "87.3824%",
								}}
								className="absolute origin-top-left rotate-[3.665deg] select-none object-fill"
							/>
							<Image
								src={cashierFlares}
								alt=""
								aria-hidden="true"
								fill
								className="pointer-events-none select-none object-fill"
							/>
						</div>
					</div>

					<div className="flex w-full max-w-[589px] justify-center xl:mr-[14px]">
						<TapedPaper
							variant="card"
							className="w-full max-w-[547px] -rotate-[2deg] px-6 py-8 drop-shadow-[0px_13.58px_14.55px_rgba(60,40,10,0.18)] sm:-rotate-[3.06deg] sm:px-[38px] sm:py-[36px]"
						>
							<div className="flex flex-col items-start gap-[18px] text-black">
								<h2 className="m-0 font-londrina text-[34px] font-normal leading-normal sm:text-[46.55px]">
									Interested in Judging?
								</h2>
								<p className="m-0 font-nunito text-[16px] font-normal leading-normal sm:text-[19.39px]">
									Our judges are one of the most important members of our
									hackathons! Learn more about what it means to judge at
									IrvineHacks through the link below.
								</p>
								<div className="mt-1 flex w-full justify-center">
									<Link
										href="/judges"
										className="inline-flex min-h-[44px] items-center justify-center rounded-[3.35px] bg-coral px-5 py-2 font-nunito text-[18px] font-bold leading-normal text-white transition-transform duration-200 hover:scale-105 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ih-blue sm:text-[25.11px]"
									>
										Learn more about Judging
									</Link>
								</div>
							</div>
						</TapedPaper>
					</div>
				</div>
			</div>

			<StripeDivider position="bottom" />
		</section>
	);
}
