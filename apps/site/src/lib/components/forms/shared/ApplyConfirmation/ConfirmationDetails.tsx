import Image from "next/image";
import Link from "next/link";

import ih27RoundSticker from "@/assets/about/ih27-round-sticker.png";

interface ConfirmationDetailsProps {
	isLoggedIn: boolean;
	applicationURL: string;
	roleText: string;
}

const otherRoles = ["Mentor", "Volunteer"];

export default function ConfirmationDetails({
	isLoggedIn,
	applicationURL,
	roleText,
}: ConfirmationDetailsProps) {
	const nextHref = isLoggedIn
		? `${applicationURL}?prefaceAccepted=true`
		: `/login?${new URLSearchParams({ return_to: applicationURL })}`;

	return (
		<div className="relative mx-auto w-full max-w-[960px]">
			{/* Tape corners — [TBD Image]: swap with custom Figma tape SVGs if desired */}
			<div
				aria-hidden="true"
				className="pointer-events-none absolute -left-8 -top-3 z-20 h-[42px] w-[140px] -rotate-[22deg] bg-ih-yellow/80 shadow-sm sm:-left-10 sm:h-[48px] sm:w-[168px]"
			/>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute -right-8 -top-3 z-20 h-[42px] w-[140px] rotate-[24deg] bg-ih-yellow/80 shadow-sm sm:-right-10 sm:h-[48px] sm:w-[168px]"
			/>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute -bottom-3 -left-8 z-20 h-[42px] w-[140px] rotate-[30deg] bg-ih-yellow/80 shadow-sm sm:-left-10 sm:h-[48px] sm:w-[168px]"
			/>

			<div className="relative z-10 overflow-hidden bg-white shadow-[0_14px_28px_rgba(0,0,0,0.22)]">
				{/* Top green + blue lines */}
				<div aria-hidden="true" className="w-full">
					<div className="h-[20px] w-full bg-stripe-green sm:h-[26px]" />
					<div className="mt-2 h-[14px] w-full bg-stripe-blue sm:mt-2.5 sm:h-[18px]" />
				</div>

				<div className="flex flex-col items-center gap-7 px-6 pb-14 pt-10 text-black sm:px-14 sm:pb-16 sm:pt-12">
					<p className="m-0 font-geo text-[20px] tracking-wide text-ih-blue sm:text-[24px]">
						IrvineHacks 2027 – Hacker Application
					</p>
					<h1 className="m-0 text-center font-londrina text-[48px] font-normal leading-none tracking-wide text-[#2b2b2b] sm:text-[68px]">
						Before Applying
					</h1>

					<p className="m-0 max-w-[760px] text-center font-nunito text-[17px] leading-relaxed text-black sm:text-[19px]">
						By submitting an application for IrvineHacks 2027 as a{" "}
						<strong className="font-bold text-coral">Hacker</strong>, I
						understand that IrvineHacks will take place in person during the day
						from <strong>February 12 to February 14, 2027</strong>, and that
						IrvineHacks will not be providing transportation or overnight
						accommodations. {roleText}
					</p>

					<p className="m-0 rounded-[10px] border-2 border-coral bg-coral/10 px-5 py-2.5 text-center font-nunito text-[16px] font-bold text-coral sm:text-[18px]">
						Applications are due on January 29th, 2027 at 11:59 PM PST.
					</p>

					<Link
						href={nextHref}
						className="inline-flex min-h-[52px] items-center justify-center rounded-full border-[3px] border-black bg-ih-green px-9 py-2.5 font-nunito text-[19px] font-bold text-white shadow-[0_5px_0_rgba(0,0,0,0.22)] transition-transform duration-200 hover:-translate-y-0.5 hover:scale-[1.02] active:translate-y-0 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-ih-blue sm:text-[21px]"
					>
						{isLoggedIn ? "Proceed to Application" : "Log in to Apply"}
					</Link>

					<p className="m-0 font-nunito text-[16px] text-black/80 sm:text-[17px]">
						Interested in being a{" "}
						{otherRoles.map((role, index) => (
							<span key={role}>
								<Link
									href={`/${role.toLowerCase()}`}
									className="font-bold text-action-blue underline hover:text-ih-blue"
								>
									{role}
								</Link>
								{index < otherRoles.length - 1 ? " or " : " "}
							</span>
						))}
						instead?
					</p>
				</div>

				{/* Bottom blue + green lines */}
				<div aria-hidden="true" className="w-full">
					<div className="h-[14px] w-full bg-stripe-blue sm:h-[18px]" />
					<div className="mt-2 h-[20px] w-full bg-stripe-green sm:mt-2.5 sm:h-[26px]" />
				</div>
			</div>

			{/* 2027 IrvineHacks sticker */}
			<Image
				src={ih27RoundSticker}
				alt="IrvineHacks 2027 sticker"
				aria-hidden="true"
				className="pointer-events-none absolute -bottom-10 -right-4 z-20 h-auto w-[130px] -rotate-[8deg] select-none drop-shadow-[0_6px_8px_rgba(0,0,0,0.28)] sm:-bottom-12 sm:-right-10 sm:w-[190px]"
			/>
		</div>
	);
}
