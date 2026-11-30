"use client";

import { useState } from "react";
import Image from "next/image";
import type { StaticImageData } from "next/image";
import { teamMembers } from "@/lib/data/team";

import linkedinIcon from "@/assets/team/linkedin.svg";
import petrSoda from "@/assets/team/petr-soda.svg";
import pink from "@/assets/team/made-with-love.svg";
import orange from "@/assets/team/orange-tag.svg";
import roundLogo from "@/assets/team/round-logo.svg";
import pushpin from "@/assets/team/pushpin.svg";
import loophole from "@/assets/team/loophole.svg";
import tape from "@/assets/team/tape.svg";
import teamNav from "@/assets/team/team-nav.svg";
import corkboard from "@/assets/team/corkboard-texture.png";
import torn0 from "@/assets/team/torn-0.svg";
import torn1 from "@/assets/team/torn-1.svg";
import torn2 from "@/assets/team/torn-2.svg";
import torn3 from "@/assets/team/torn-3.svg";
import stubCorp from "@/assets/team/stub-corporate.svg";
import stubDes from "@/assets/team/stub-design.svg";
import stubLog from "@/assets/team/stub-logistics.svg";
import stubMark from "@/assets/team/stub-marketing.svg";
import stubTech from "@/assets/team/stub-tech.svg";
import tornCorp from "@/assets/team/torn-corp.svg";
import tornDes from "@/assets/team/torn-des.svg";
import tornLog from "@/assets/team/torn-log.svg";
import tornMark from "@/assets/team/torn-mark.svg";
import tornTech from "@/assets/team/torn-tech.svg";

type Committee = "Logistics" | "Corporate" | "Marketing" | "Design" | "Tech";

interface TeamMember {
	name: string;
	position: string;
	image: string;
	linkedInUrl: string;
}

interface TabConfig {
	name: Committee;
	untornStub: StaticImageData;
	tornStub: StaticImageData;
	left: number;
	top: number;
	width: number;
}

const NAV_WIDTH = 434;
const NAV_STAGE_HEIGHT = 347;

const COMMITTEE_TABS: TabConfig[] = [
	{ name: "Logistics", untornStub: stubLog, tornStub: tornLog, left: 35, top: 134, width: 58 },
	{ name: "Corporate", untornStub: stubCorp, tornStub: tornCorp, left: 108, top: 144, width: 65 },
	{ name: "Marketing", untornStub: stubMark, tornStub: tornMark, left: 207, top: 146, width: 48 },
	{ name: "Design", untornStub: stubDes, tornStub: tornDes, left: 284, top: 151, width: 58 },
	{ name: "Tech", untornStub: stubTech, tornStub: tornTech, left: 371, top: 158, width: 48 },
];

const TORN_EDGES = [
	{
		image: torn1,
		left: -3,
		top: 144,
		width: 60,
		height: 70,
		transform: "rotate(3deg)",
	},
	{
		image: torn3,
		left: 86,
		top: 140,
		width: 140,
		height: 70,
		transform: "rotate(1deg)",
	},
	{
		image: torn0,
		left: 241,
		top: 158,
		width: 60,
		height: 60,
		transform: "rotate(-176deg) scaleY(-1)",
	},
	{
		image: torn2,
		left: 325,
		top: 170,
		width: 60,
		height: 60,
		transform: "rotate(-176deg) scaleY(-1)",
	},
];

export default function TeamSection() {
	const [selectedCommittee, setSelectedCommittee] = useState<Committee>("Logistics");
	const members: TeamMember[] = teamMembers[selectedCommittee];
	const directors = members.filter((member) => member.position.includes("Director"));
	const organizers = members.filter((member) => member.position.includes("Organizer"));
	const interns = members.filter((member) => member.position.includes("Intern"));

	return (
		<section className="relative w-full overflow-hidden bg-cream">
			<div aria-hidden="true" className="w-full">
				<div className="h-[48px] w-full bg-wall-line sm:h-[68px] lg:h-[86px]" />
				<div className="mt-3.5 h-[16px] w-full bg-stripe-blue sm:mt-5 lg:mt-[23px] lg:h-[26px]" />
				<div className="mt-1.5 h-[11px] w-full bg-stripe-green lg:mt-[9px] lg:h-[18px]" />
			</div>

            <div className="mx-auto flex w-full max-w-[960px] flex-col items-center px-4 py-14 sm:px-8 lg:py-20">
				<div className="mb-10 rounded-[8px] bg-ink px-10 py-3.5 shadow-md sm:px-12 sm:py-4">
					<span className="font-nunito text-[22px] font-bold tracking-[0.25em] text-white sm:text-[28px]">
						STAFF ONLY
					</span>
				</div>

				<div
					className="isolate relative w-full border-[12px] border-[#3c2e2d] bg-[#ad9a8c] bg-repeat px-4 pb-6 pt-6 shadow-xl sm:px-10"
                    style={{
                        minHeight: "min(1600px, 166vw)",
                        backgroundImage: `url(${corkboard.src})`,
                    }}
				>


                    <Image
                        src={petrSoda}
                        alt=""
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-2 -top-[200px] z-30 h-auto w-[195px] sm:-right-20 sm:-top-[245px] sm:w-[400px]"
                    />
					<div
						aria-hidden="true"
						className="pointer-events-none absolute inset-0 z-0 opacity-30 mix-blend-overlay"
						style={{
							backgroundImage: `url(${corkboard.src})`,
							backgroundPosition: "center top",
							backgroundRepeat: "repeat-y",
							backgroundSize: "100% auto",
						}}
					/>
					<div
						aria-hidden="true"
						className="pointer-events-none absolute left-0 top-0 z-20 h-[600px] w-full"
					>
						<Image
							src={orange}
							alt=""
							className="absolute left-[4.5%] top-[8%] h-auto w-[14.2%]"
						/>
						<Image
							src={pink}
							alt=""
							className="absolute left-[4.5%] top-[27%] h-auto w-[14.2%]"
						/>
						<Image
							src={roundLogo}
							alt=""
							className="absolute left-[79.5%] top-[16%] h-auto w-[17.2%]"
						/>
					</div>

					<div className="relative z-10 flex flex-col items-center">
						<div
							role="group"
							aria-label="Team committees"
							className="relative mx-auto mb-12 aspect-[434/347] w-full max-w-[434px]"
						>
							<Image
								src={teamNav}
								alt="Meet the Team!"
								className="pointer-events-none absolute left-0 top-0 z-10 h-auto w-full"
							/>

							{TORN_EDGES.map(
								({ image, left, top, width, height, transform }) => (
									<Image
										key={image.src}
										src={image}
										alt=""
										aria-hidden="true"
										className="pointer-events-none absolute z-20"
										style={{
											left: `${(left / NAV_WIDTH) * 100}%`,
											top: `${(top / NAV_STAGE_HEIGHT) * 100}%`,
											width: `${(width / NAV_WIDTH) * 100}%`,
											height: `${(height / NAV_STAGE_HEIGHT) * 100}%`,
											objectFit: "fill",
											transform,
										}}
									/>
								),
							)}

							<Image
								src={pushpin}
								alt=""
								aria-hidden="true"
								className="pointer-events-none absolute left-[2%] top-[-6%] z-30 h-auto w-[7.8%]"
							/>
							<Image
								src={pushpin}
								alt=""
								aria-hidden="true"
								className="pointer-events-none absolute left-[88.6%] top-0 z-30 h-auto w-[7.8%]"
							/>

							{COMMITTEE_TABS.map((tab) => {
								const isSelected = selectedCommittee === tab.name;

								return (
									<button
										key={tab.name}
										type="button"
										aria-label={`Show ${tab.name} team`}
										aria-pressed={isSelected}
										onClick={() => setSelectedCommittee(tab.name)}
										className={`absolute flex items-center justify-center p-0 transition-transform duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ih-blue ${
											isSelected
												? "z-30 translate-y-3"
												: "z-30 hover:-translate-y-3"
										}`}
										style={{
											left: `${(tab.left / NAV_WIDTH) * 100}%`,
											top: `${((tab.top + (isSelected ? 30 : 0)) / NAV_STAGE_HEIGHT) * 100}%`,
											width: `${(tab.width / NAV_WIDTH) * 100}%`,
										}}
									>
										<Image
											src={isSelected ? tab.tornStub : tab.untornStub}
											alt=""
											aria-hidden="true"
											className="pointer-events-none block h-auto w-full"
										/>
										<span
											className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-90 whitespace-nowrap font-nunito text-[14px] text-ink xs:text-[16px] sm:text-[18px] lg:text-[20px] ${
												isSelected ? "font-bold" : "font-normal"
											}`}
										>
											{tab.name}
										</span>
									</button>
								);
							})}
						</div>

						<div className="mb-14 flex w-full max-w-[720px] flex-wrap justify-center gap-6">
							{directors.map((director, index) => (
								<DirectorBadge
									key={director.name}
									member={director}
									linkedinIcon={linkedinIcon}
									rotation={index % 2 === 0 ? -2 : 9}
								/>
							))}
						</div>

						<div className="mb-6 flex w-full max-w-[720px] flex-wrap justify-center gap-x-6 gap-y-6">
							{organizers.map((organizer) => (
								<PolaroidCard
									key={organizer.name}
									member={organizer}
									linkedinIcon={linkedinIcon}
								/>
							))}
						</div>

						<div className="flex w-full max-w-[720px] flex-wrap justify-center gap-x-6 gap-y-6">
							{interns.map((intern) => (
								<PolaroidCard
									key={intern.name}
									member={intern}
									linkedinIcon={linkedinIcon}
								/>
							))}
						</div>
					</div>
				</div>
			</div>

			<div aria-hidden="true" className="w-full">
				<div className="h-[16px] w-full bg-stripe-blue lg:h-[26px]" />
				<div className="mt-1.5 h-[11px] w-full bg-stripe-green lg:mt-[9px] lg:h-[18px]" />
				<div className="mt-3.5 h-[48px] w-full bg-wall-line sm:mt-5 sm:h-[68px] lg:mt-[23px] lg:h-[86px]" />
			</div>
		</section>
	);
}

function DirectorBadge({
	member,
	linkedinIcon,
	rotation,
}: {
	member: TeamMember;
	linkedinIcon: StaticImageData;
	rotation: number;
}) {
	return (
		<div className="relative w-[216px]" style={{ transform: `rotate(${rotation}deg)` }}>
			<Image
				src={loophole}
				alt=""
				aria-hidden="true"
				className="pointer-events-none absolute -top-[50px] left-[48%] z-20 h-auto w-[80px] -translate-x-1/2"
			/>

			<div className="flex min-h-[252px] w-full overflow-hidden rounded-[12px] bg-paper shadow-md">
				<div className="flex w-[170px] shrink-0 flex-col items-start justify-center py-4 pl-6">
					<div className="relative aspect-[13/14] w-[130px] overflow-hidden rounded-[4px] border border-ih-green bg-white">
						<Image
							src={member.image}
							alt={member.name}
							fill
							sizes="130px"
							className="object-cover"
						/>
					</div>
					<p className="mt-3 w-[130px] break-words border-b border-ih-green pb-0.5 font-handwritten text-[20px] leading-tight text-ink">
						{member.name}
					</p>
					<a
						href={member.linkedInUrl}
						target="_blank"
						rel="noopener noreferrer"
						aria-label={`${member.name}'s LinkedIn`}
						className="-mt-1 inline-block w-fit transition-transform hover:scale-110"
					>
						<Image src={linkedinIcon} alt="LinkedIn" className="h-5 w-5" />
					</a>
				</div>

				<div className="flex w-[46px] shrink-0 items-center justify-center bg-ih-green px-2">
					<span className="rotate-90 whitespace-nowrap font-nunito text-[16px] font-bold text-white">
						{member.position}
					</span>
				</div>
			</div>
		</div>
	);
}

function PolaroidCard({
	member,
	linkedinIcon,
}: {
	member: TeamMember;
	linkedinIcon: StaticImageData;
}) {
	return (
		<div className="relative w-[162px] pt-[15px]">
			<Image
				src={tape}
				alt=""
				aria-hidden="true"
				className="pointer-events-none absolute left-1/2 top-0 z-20 h-auto w-16 -translate-x-1/2"
			/>
			<div className="flex h-[263px] flex-col bg-paper p-4 shadow-md">
				<div className="relative aspect-square w-full overflow-hidden rounded-[2px] bg-white">
					<Image
						src={member.image}
						alt={member.name}
						fill
						sizes="130px"
						className="object-cover"
					/>
				</div>
				<div className="mt-4 flex flex-col gap-1">
					<span className="font-nunito text-xs leading-4 text-muted-ink">
						{member.position}
					</span>
					<p className="break-words border-b border-ih-green pb-0.5 font-handwritten text-[20px] leading-[25px] text-ink">
						{member.name}
					</p>
				</div>
				<a
					href={member.linkedInUrl}
					target="_blank"
					rel="noopener noreferrer"
					aria-label={`${member.name}'s LinkedIn`}
					className="-mt-1 inline-block w-fit transition-transform hover:scale-110"
				>
					<Image src={linkedinIcon} alt="LinkedIn" className="h-5 w-5" />
				</a>
			</div>
		</div>
	);
}
