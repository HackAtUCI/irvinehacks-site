import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Heart, Lightbulb, Monitor } from "lucide-react";

import starburst from "@/assets/role-selector/starburst.svg";
import tapeTl from "@/assets/role-selector/tape-tl.svg";
import tapeTr from "@/assets/role-selector/tape-tr.svg";
import tapeBl from "@/assets/role-selector/tape-bl.svg";
import roundLogo from "@/assets/team/round-logo.svg";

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
	{ label: "Shift", value: "February 12 - 14, 2027" },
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
	subtitle = "IrvineHacks 2027 - Staff Wanted",
	className = "",
}: RoleSelectorProps) {
	return (
		<div
			className={`relative mx-auto w-full max-w-[820px] ${className}`.trim()}
		>
			{/* Tape corners (exact Figma SVGs) */}
			<Image
				src={tapeTl}
				alt=""
				aria-hidden="true"
				draggable={false}
				className="pointer-events-none absolute -left-7 -top-3.5 z-20 h-auto w-[96px] -rotate-[22deg] select-none sm:-left-9 sm:-top-4 sm:w-[124px]"
			/>
			<Image
				src={tapeTr}
				alt=""
				aria-hidden="true"
				draggable={false}
				className="pointer-events-none absolute -right-7 -top-3.5 z-20 h-auto w-[96px] rotate-[24deg] select-none sm:-right-9 sm:-top-4 sm:w-[124px]"
			/>
			<Image
				src={tapeBl}
				alt=""
				aria-hidden="true"
				draggable={false}
				className="pointer-events-none absolute -bottom-3.5 -left-7 z-20 h-auto w-[96px] rotate-[30deg] select-none sm:-bottom-4 sm:-left-9 sm:w-[124px]"
			/>

			{/* Starburst badge (exact Figma SVG — hidden on mobile so it doesn't overlap the heading) */}
			<div
				aria-hidden="true"
				className="pointer-events-none absolute -right-9 top-20 z-20 hidden h-[148px] w-[154px] items-center justify-center sm:flex"
			>
				<Image
					src={starburst}
					alt=""
					fill
					draggable={false}
					className="-rotate-[12.5deg] select-none object-contain"
				/>
				<span className="relative rotate-[7deg] text-center font-handwritten text-[15px] leading-[16px] text-black sm:text-[19px] sm:leading-[20px]">
					no experience
					<br />
					needed!
				</span>
			</div>

			{/* White poster sheet */}
			<div className="relative z-10 overflow-hidden bg-white shadow-[0_14px_28px_rgba(0,0,0,0.22)]">
				{/* Top green + blue lines */}
				<div aria-hidden="true" className="w-full">
					<div className="h-[18px] w-full bg-stripe-green sm:h-[22px]" />
					<div className="mt-1.5 h-[12px] w-full bg-stripe-blue sm:mt-2 sm:h-[15px]" />
				</div>

				{/* Poster body */}
				<div className="flex flex-col items-center px-6 pb-9 pt-7 sm:px-10 sm:pb-10 sm:pt-9">
					<p className="m-0 text-center font-handwritten text-[20px] leading-normal text-ih-blue sm:text-[26px]">
						{subtitle}
					</p>
					<h2 className="m-0 mt-0.5 text-center font-londrina text-[46px] font-normal leading-none tracking-wide text-[#2b2b2b] sm:text-[64px]">
						{heading}
					</h2>

					{/* 3 Role Cards */}
					<div className="mt-7 grid w-full max-w-[680px] grid-cols-1 gap-5 sm:mt-9 sm:grid-cols-3 sm:gap-6">
						{ROLE_OPTIONS.map(({ title, href, bgClass, icon: Icon }) => (
							<Link
								key={title}
								href={href}
								className={`group flex flex-col items-center justify-center rounded-[20px] border-[3px] border-black ${bgClass} px-4 py-6 text-white shadow-[0_10px_12px_rgba(0,0,0,0.4)] transition-transform duration-200 hover:-translate-y-1 hover:scale-[1.02] active:translate-y-0 active:scale-[0.99] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-ih-yellow sm:py-8`}
							>
								<Icon
									aria-hidden="true"
									className="h-12 w-12 text-white sm:h-14 sm:w-14"
									strokeWidth={2}
								/>
								<span className="mt-2.5 font-storefront text-[32px] font-normal leading-none tracking-wide sm:text-[38px]">
									{title}
								</span>
								<span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-0.5 font-handwritten text-[19px] font-normal leading-normal text-black transition-transform duration-200 group-hover:scale-105 sm:text-[21px]">
									apply
									<ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
								</span>
							</Link>
						))}
					</div>

					{/* Shift / Location / Perks table */}
					<div className="mt-7 w-full max-w-[680px] overflow-hidden border-[2px] border-black sm:mt-9">
						{EVENT_DETAILS.map(({ label, value }, index) => (
							<div
								key={label}
								className={`grid grid-cols-[110px_1fr] sm:grid-cols-[180px_1fr] ${
									index > 0 ? "border-t-[2px] border-black" : ""
								}`}
							>
								<div className="flex items-center justify-center border-r-[2px] border-black bg-[#f7e2a0] px-3 py-2.5 font-handwritten text-[22px] leading-none text-black sm:py-3 sm:text-[27px]">
									{label}
								</div>
								<div className="flex items-center bg-white px-4 py-2.5 font-nunito text-[15px] font-normal text-black sm:px-5 sm:py-3 sm:text-[19px]">
									{value}
								</div>
							</div>
						))}
					</div>
				</div>

				{/* Bottom blue + green lines */}
				<div aria-hidden="true" className="w-full">
					<div className="h-[12px] w-full bg-stripe-blue sm:h-[15px]" />
					<div className="mt-1.5 h-[18px] w-full bg-stripe-green sm:mt-2 sm:h-[22px]" />
				</div>
			</div>

			{/* 2027 IrvineHacks oval sticker (single transparent vector SVG from repo) */}
			<Image
				src={roundLogo}
				alt="IrvineHacks 2027"
				aria-hidden="true"
				draggable={false}
				className="pointer-events-none absolute -bottom-11 -right-4 z-20 h-auto w-[170px] -rotate-[22deg] select-none sm:-bottom-16 sm:-right-10 sm:w-[240px]"
			/>
		</div>
	);
}
