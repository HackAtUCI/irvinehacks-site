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
			className={`relative mx-auto w-full max-w-[1000px] ${className}`.trim()}
		>
			{/* Tape corners (exact Figma SVGs) */}
			<Image
				src={tapeTl}
				alt=""
				aria-hidden="true"
				draggable={false}
				className="pointer-events-none absolute -left-8 -top-4 z-20 h-auto w-[112px] -rotate-[22deg] select-none sm:-left-10 sm:-top-5 sm:w-[148px]"
			/>
			<Image
				src={tapeTr}
				alt=""
				aria-hidden="true"
				draggable={false}
				className="pointer-events-none absolute -right-8 -top-4 z-20 h-auto w-[112px] rotate-[24deg] select-none sm:-right-10 sm:-top-5 sm:w-[148px]"
			/>
			<Image
				src={tapeBl}
				alt=""
				aria-hidden="true"
				draggable={false}
				className="pointer-events-none absolute -bottom-4 -left-8 z-20 h-auto w-[112px] rotate-[30deg] select-none sm:-bottom-5 sm:-left-10 sm:w-[148px]"
			/>

			{/* Starburst badge (exact Figma SVG) */}
			<div
				aria-hidden="true"
				className="pointer-events-none absolute -right-4 top-20 z-20 flex h-[128px] w-[134px] items-center justify-center sm:-right-10 sm:top-24 sm:h-[178px] sm:w-[186px]"
			>
				<Image
					src={starburst}
					alt=""
					fill
					draggable={false}
					className="-rotate-[12.5deg] select-none object-contain"
				/>
				<span className="relative rotate-[7deg] text-center font-handwritten text-[17px] leading-[18px] text-black sm:text-[23px] sm:leading-[24px]">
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
					<p className="m-0 text-center font-handwritten text-[22px] leading-normal text-ih-blue sm:text-[32px]">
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
								<span className="mt-3 font-storefront text-[38px] font-normal leading-none tracking-wide sm:text-[46px]">
									{title}
								</span>
								<span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white px-6 py-1 font-handwritten text-[22px] font-normal leading-normal text-black transition-transform duration-200 group-hover:scale-105 sm:text-[24px]">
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
								className={`grid grid-cols-[120px_1fr] sm:grid-cols-[220px_1fr] ${
									index > 0 ? "border-t-[2px] border-black" : ""
								}`}
							>
								<div className="flex items-center justify-center border-r-[2px] border-black bg-[#f7e2a0] px-3 py-3 font-handwritten text-[24px] leading-none text-black sm:py-4 sm:text-[32px]">
									{label}
								</div>
								<div className="flex items-center bg-white px-4 py-3 font-nunito text-[16px] font-normal text-black sm:px-6 sm:py-4 sm:text-[24px]">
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

			{/* 2027 IrvineHacks oval sticker (single transparent vector SVG from repo) */}
			<Image
				src={roundLogo}
				alt="IrvineHacks 2027"
				aria-hidden="true"
				draggable={false}
				className="pointer-events-none absolute -bottom-14 -right-4 z-20 h-auto w-[210px] -rotate-[22deg] select-none sm:-bottom-20 sm:-right-12 sm:w-[300px]"
			/>
		</div>
	);
}
