import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Heart, Lightbulb, Monitor } from "lucide-react";

import ih27RoundSticker from "@/assets/about/ih27-round-sticker.png";

export interface RoleOption {
	title: "Hacker" | "Mentor" | "Volunteer";
	href: "/apply" | "/mentor" | "/volunteer";
	bgClass: string;
	icon: typeof Monitor;
}

const ROLE_OPTIONS: RoleOption[] = [
	{
		title: "Hacker",
		href: "/apply",
		bgClass: "bg-coral",
		icon: Monitor,
	},
	{
		title: "Mentor",
		href: "/mentor",
		bgClass: "bg-ih-blue",
		icon: Lightbulb,
	},
	{
		title: "Volunteer",
		href: "/volunteer",
		bgClass: "bg-ih-green",
		icon: Heart,
	},
];

const EVENT_DETAILS = [
	{ label: "Shift", value: "February 12 – 14, 2027" },
	{ label: "Location", value: "UC Irvine" },
	{ label: "Perks", value: "Free food, workshops, socials & swag" },
];

export interface RoleSelectorProps {
	heading?: string;
	subtitle?: string;
	className?: string;
}

export default function RoleSelector({
	heading = "Apply Now!",
	subtitle = "IrvineHacks 2027 – Choose Your Role",
	className = "",
}: RoleSelectorProps) {
	return (
		<div
			className={`relative mx-auto w-full max-w-[1000px] ${className}`.trim()}
		>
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

			{/* Starburst badge — [TBD Image]: swap with custom Figma starburst SVG if desired */}
			<div
				aria-hidden="true"
				className="pointer-events-none absolute -right-4 top-20 z-20 flex h-[112px] w-[112px] rotate-[8deg] items-center justify-center rounded-full border-4 border-dashed border-ih-yellow bg-ih-yellow text-center font-nunito text-[13px] font-extrabold leading-tight text-black shadow-md sm:-right-10 sm:top-24 sm:h-[136px] sm:w-[136px] sm:text-[15px]"
			>
				<span>
					no experience
					<br />
					needed!
				</span>
			</div>

			{/* White poster sheet */}
			<div className="relative z-10 overflow-hidden bg-white shadow-[0_14px_28px_rgba(0,0,0,0.22)]">
				{/* Top green + blue lines */}
				<div aria-hidden="true" className="w-full">
					<div className="h-[20px] w-full bg-stripe-green sm:h-[26px]" />
					<div className="mt-2 h-[14px] w-full bg-stripe-blue sm:mt-2.5 sm:h-[18px]" />
				</div>

				{/* Poster body */}
				<div className="flex flex-col items-center px-6 pb-12 pt-10 sm:px-12 sm:pb-14 sm:pt-12">
					<p className="m-0 text-center font-geo text-[20px] tracking-wide text-ih-blue sm:text-[26px]">
						{subtitle}
					</p>
					<h2 className="m-0 mt-1 text-center font-londrina text-[54px] font-normal leading-none tracking-wide text-[#2b2b2b] sm:text-[78px]">
						{heading}
					</h2>

					{/* 3 Role Cards */}
					<div className="mt-10 grid w-full max-w-[820px] grid-cols-1 gap-6 sm:mt-12 sm:grid-cols-3 sm:gap-7">
						{ROLE_OPTIONS.map(({ title, href, bgClass, icon: Icon }) => (
							<Link
								key={title}
								href={href}
								className={`group flex flex-col items-center justify-center rounded-[22px] border-[3px] border-black ${bgClass} px-5 py-9 text-white shadow-[0_6px_0_rgba(0,0,0,0.22)] transition-transform duration-200 hover:-translate-y-1 hover:scale-[1.02] active:translate-y-0 active:scale-[0.99] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-ih-yellow sm:py-11`}
							>
								<Icon
									aria-hidden="true"
									className="h-14 w-14 text-white sm:h-16 sm:w-16"
									strokeWidth={2}
								/>
								<span className="mt-3 font-londrina text-[34px] font-normal leading-none tracking-wide sm:text-[40px]">
									{title}
								</span>
								<span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-1.5 font-nunito text-[15px] font-bold text-black transition-transform duration-200 group-hover:scale-105 sm:text-[16px]">
									apply
									<ArrowRight aria-hidden="true" className="h-4 w-4" />
								</span>
							</Link>
						))}
					</div>

					{/* Shift / Location / Perks table */}
					<div className="mt-10 w-full max-w-[820px] overflow-hidden border-[2px] border-black sm:mt-12">
						{EVENT_DETAILS.map(({ label, value }, index) => (
							<div
								key={label}
								className={`grid grid-cols-[110px_1fr] sm:grid-cols-[220px_1fr] ${
									index > 0 ? "border-t-[2px] border-black" : ""
								}`}
							>
								<div className="flex items-center justify-center border-r-[2px] border-black bg-[#f7e2a0] px-3 py-3 font-geo text-[18px] font-bold text-black sm:py-4 sm:text-[24px]">
									{label}
								</div>
								<div className="flex items-center bg-white px-4 py-3 font-nunito text-[15px] font-medium text-black sm:px-6 sm:py-4 sm:text-[20px]">
									{value}
								</div>
							</div>
						))}
					</div>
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
				className="pointer-events-none absolute -bottom-10 -right-4 z-20 h-auto w-[140px] -rotate-[8deg] select-none drop-shadow-[0_6px_8px_rgba(0,0,0,0.28)] sm:-bottom-12 sm:-right-10 sm:w-[210px]"
			/>
		</div>
	);
}
