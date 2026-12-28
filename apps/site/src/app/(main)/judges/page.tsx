import type { Metadata } from "next";
import Image from "next/image";

import TapedPaper from "@/lib/components/TapedPaper/TapedPaper";

import judgesHeading from "@/assets/judges/judges-heading.svg";
import mascotJudges from "@/assets/judges/mascot-judges.png";
import judgeApplyRibbon from "@/assets/judges/judge-apply-ribbon.svg";

const JUDGE_APPLICATION_URL =
	"https://docs.google.com/forms/d/e/1FAIpQLScsNEjUMP93yu63CMvUaJdsgljo6YjkQiu_IN_x9kZJcSmdzQ/viewform";

export const metadata: Metadata = {
	title: "Judges | IrvineHacks 2027",
};

function StripeDivider() {
	return (
		<div aria-hidden="true" className="w-full">
			<div className="h-[16px] w-full bg-stripe-blue lg:h-[26px]" />
			<div className="mt-1.5 h-[11px] w-full bg-stripe-green lg:mt-[9px] lg:h-[18px]" />
		</div>
	);
}

export default function JudgesPage() {
	return (
		<main className="flex min-h-[calc(100vh-90px)] w-full flex-col justify-between overflow-x-hidden bg-cream pt-[116px] sm:pt-[148px] lg:pt-[171px]">
			<StripeDivider />

			<section className="mx-auto flex w-full max-w-[1320px] flex-1 flex-col items-center px-5 py-12 sm:px-10 sm:py-16 lg:pb-[104px] lg:pt-[65px]">
				{/* Outlined Judges heading */}
				<h1 className="sr-only">Judges</h1>
				<Image
					src={judgesHeading}
					alt=""
					aria-hidden="true"
					priority
					className="h-auto w-[240px] select-none sm:w-[320px] lg:w-[394px]"
				/>

				{/* Mascot (left) | Why Judge card + aligned CTA ribbon (right) */}
				<div className="mt-10 flex w-full flex-col-reverse items-center justify-center gap-12 lg:mt-[76px] lg:flex-row lg:items-center lg:gap-[64px]">
					<div className="flex w-full max-w-[380px] shrink-0 justify-center sm:max-w-[460px] lg:max-w-[512px]">
						<Image
							src={mascotJudges}
							alt="IrvineHacks anteater mascot stocking store shelves"
							priority
							className="h-auto w-full -rotate-[4.85deg] select-none object-contain"
						/>
					</div>

					<div className="flex w-full max-w-[673px] justify-center">
						<TapedPaper
							variant="card"
							className="w-full rotate-[2deg] px-6 pb-9 pt-10 drop-shadow-[0px_13.92px_14.91px_rgba(60,40,10,0.18)] sm:rotate-[4.07deg] sm:px-[36px] sm:pb-[44px] sm:pt-[62px]"
						>
							<div className="flex flex-col items-center text-black">
								<div className="flex w-full flex-col gap-[19.88px]">
									<h2 className="m-0 font-londrina text-[32px] font-normal leading-normal sm:text-[47.72px]">
										Why Judge for IrvineHacks?
									</h2>
									<p className="m-0 font-nunito text-[16px] font-normal leading-normal sm:text-[19.88px]">
										IrvineHacks wouldn&apos;t be possible without amazing
										judges! By judging, you&apos;ll be able to connect with
										industry professionals, professors, graduate students, and
										hackathon enthusiasts. Additionally, witness cutting-edge
										projects and provide feedback to aspiring developers!
									</p>
								</div>

								{/* Centered & parallel green serrated ribbon CTA (fixes Figma misalignment) */}
								<a
									href={JUDGE_APPLICATION_URL}
									target="_blank"
									rel="noopener noreferrer"
									className="group relative mt-8 inline-flex h-[102px] w-[300px] items-center justify-center transition-transform duration-200 hover:scale-105 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ih-blue sm:mt-10 sm:h-[132px] sm:w-[405px]"
								>
									<Image
										src={judgeApplyRibbon}
										alt=""
										aria-hidden="true"
										className="pointer-events-none h-full w-full select-none object-contain"
									/>
									<span className="pointer-events-none absolute inset-0 flex items-center justify-center">
										<span className="flex h-[62%] w-[78%] -rotate-[2.1deg] items-center justify-center rounded-[16px] bg-white px-4 sm:rounded-[20px]">
											<span className="whitespace-nowrap font-geo text-[24px] leading-none text-black sm:text-[36.48px]">
												Apply to be a Judge!
											</span>
										</span>
									</span>
								</a>
							</div>
						</TapedPaper>
					</div>
				</div>
			</section>

			<div className="mb-8 w-full lg:mb-[39px]">
				<StripeDivider />
			</div>
		</main>
	);
}
