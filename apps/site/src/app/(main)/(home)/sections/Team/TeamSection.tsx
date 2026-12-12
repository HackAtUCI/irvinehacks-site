"use client";

import { useRef, useState } from "react";
import type { CSSProperties, PointerEvent, RefObject } from "react";
import {
	animate,
	motion,
	useMotionValue,
	useReducedMotion,
	useSpring,
	useTransform,
} from "framer-motion";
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
import teamNav from "@/assets/team/team-nav.svg";
import corkboard from "@/assets/team/corkboard-texture.png";
import unionLog from "@/assets/team/union-log.svg";
import unionCorp from "@/assets/team/union-corp.svg";
import unionMark from "@/assets/team/union-mark.svg";
import unionDes from "@/assets/team/union-design.svg";
import unionTech from "@/assets/team/union-tech.svg";
import tornGapSmall from "@/assets/team/torn-gap-small.svg";
import tornGapLarge from "@/assets/team/torn-gap-large.svg";
import tornGapSmallFlipped from "@/assets/team/torn-gap-small-flipped.svg";
import tornGapLargeFlipped from "@/assets/team/torn-gap-large-flipped.svg";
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
import shadowLog from "@/assets/team/stub-shadow-log.svg";
import shadowCorp from "@/assets/team/stub-shadow-corp.svg";
import shadowMark from "@/assets/team/stub-shadow-mark.svg";
import shadowDes from "@/assets/team/stub-shadow-des.svg";
import shadowTech from "@/assets/team/stub-shadow-tech.svg";

type Committee = "Logistics" | "Corporate" | "Marketing" | "Design" | "Tech";

interface TeamMember {
	name: string;
	position: string;
	image: string;
	linkedInUrl: string;
}

// an image on the nav, positioned by its top-left corner (Figma px)
interface NavPiece {
	image: StaticImageData;
	left: number;
	top: number;
	transform?: string;
}

interface TabConfig {
	name: Committee;
	untornStub: NavPiece;
	tornStub: NavPiece;
	shadow: NavPiece;
	// jagged edge left on the flyer after this tab is torn off
	union: NavPiece;
	// small jagged edges between the tabs that are still attached
	tornEdges: NavPiece[];
	untornLabel: { left: number; top: number };
	tornLabel: { left: number; top: number };
	labelRotation: number;
}

// all positions are Figma px, measured from the top-left of the 880px wide cork area
const BOARD_WIDTH = 880;

// the part of the cork area that the nav (flyer + tabs) takes up
const NAV_LEFT = 220;
const NAV_TOP = 6;
const NAV_WIDTH = 438;
const NAV_HEIGHT = 360;

const PAPER = "#f6f5f3";
const INK = "#3c2e2d";
const GREEN = "#068a49";
const CARD_SHADOW = "shadow-[1.76px_3.52px_3.52px_0px_rgba(0,0,0,0.25)]";

// the flyer and everything attached to it is tilted 4deg
const TILT = "rotate(4deg)";

// the small jagged edges, one per gap between tabs (left to right).
// the "flipped" SVGs are mirrored copies, so their shadow still falls down-right
const EDGE_LEFT: NavPiece = {
	image: tornGapSmall,
	left: 222.77,
	top: 159.45,
	transform: TILT,
};
const EDGE_LOG_CORP: NavPiece = {
	image: tornGapSmall,
	left: 304.57,
	top: 165.18,
	transform: TILT,
};
const EDGE_CORP_MARK: NavPiece = {
	image: tornGapLarge,
	left: 385.89,
	top: 170.88,
	transform: TILT,
};
const EDGE_MARK_DES: NavPiece = {
	image: tornGapSmallFlipped,
	left: 470.17,
	top: 176.76,
	transform: TILT,
};
const EDGE_DES_TECH: NavPiece = {
	image: tornGapLargeFlipped,
	left: 553.48,
	top: 182.6,
	transform: TILT,
};
const ALL_EDGES = [
	EDGE_LEFT,
	EDGE_LOG_CORP,
	EDGE_CORP_MARK,
	EDGE_MARK_DES,
	EDGE_DES_TECH,
];

const COMMITTEE_TABS: TabConfig[] = [
	{
		name: "Logistics",
		untornStub: { image: stubLog, left: 249.33, top: 160.39 },
		tornStub: { image: tornLog, left: 246.43, top: 195.31 },
		shadow: { image: shadowLog, left: 251.63, top: 186.79, transform: TILT },
		union: { image: unionLog, left: 221.78, top: 158.03 },
		tornEdges: [EDGE_CORP_MARK, EDGE_MARK_DES, EDGE_DES_TECH],
		untornLabel: { left: 279.63, top: 250.94 },
		tornLabel: { left: 277.4, top: 261.4 },
		labelRotation: -83.03,
	},
	{
		name: "Corporate",
		untornStub: { image: stubCorp, left: 323.01, top: 165.56 },
		tornStub: { image: tornCorp, left: 320.11, top: 200.47 },
		shadow: { image: shadowCorp, left: 325.48, top: 189.3, transform: TILT },
		union: { image: unionCorp, left: 303.58, top: 163.74 },
		tornEdges: [EDGE_LEFT, EDGE_MARK_DES, EDGE_DES_TECH],
		untornLabel: { left: 358.43, top: 255.66 },
		tornLabel: { left: 359.06, top: 268.64 },
		labelRotation: -80.12,
	},
	{
		name: "Marketing",
		untornStub: { image: stubMark, left: 422.79, top: 172.4 },
		tornStub: { image: tornMark, left: 421.6, top: 212.64 },
		shadow: { image: shadowMark, left: 423.32, top: 195.86, transform: TILT },
		union: { image: unionMark, left: 386.06, top: 169.47 },
		tornEdges: [EDGE_LEFT, EDGE_LOG_CORP, EDGE_DES_TECH],
		untornLabel: { left: 446.75, top: 260.68 },
		tornLabel: { left: 448.94, top: 275.77 },
		labelRotation: -86,
	},
	{
		name: "Design",
		untornStub: { image: stubDes, left: 498.72, top: 177.84 },
		tornStub: { image: tornDes, left: 495.05, top: 223.85 },
		shadow: { image: shadowDes, left: 500.67, top: 214.28, transform: TILT },
		union: { image: unionDes, left: 469.73, top: 175.32 },
		tornEdges: [EDGE_LEFT, EDGE_LOG_CORP, EDGE_CORP_MARK],
		untornLabel: { left: 526.39, top: 271.65 },
		tornLabel: { left: 526.0, top: 289.9 },
		labelRotation: -81.9,
	},
	{
		name: "Tech",
		untornStub: { image: stubTech, left: 590.38, top: 184.12 },
		tornStub: { image: tornTech, left: 586.98, top: 227.33 },
		shadow: { image: shadowTech, left: 593.67, top: 185.65, transform: TILT },
		union: { image: unionTech, left: 552.51, top: 181.18 },
		tornEdges: [EDGE_LEFT, EDGE_LOG_CORP, EDGE_CORP_MARK, EDGE_MARK_DES],
		untornLabel: { left: 614.13, top: 275.4 },
		tornLabel: { left: 615.43, top: 295.47 },
		labelRotation: -86,
	},
];

const FLYER: NavPiece = { image: teamNav, left: 222.62, top: 26.35 };
const PUSHPINS = [
	{ left: 241.22, top: 6.68 },
	{ left: 617.22, top: 31.68 },
];

// stickers + mascot around the board, sized/placed relative to the cork area
const STICKERS = [
	{ image: orange, left: 44.62, top: 70.4, width: 135.96 },
	{ image: pink, left: 27.65, top: 188.87, width: 133 },
	{ image: roundLogo, left: 695, top: 117, width: 153.68 },
];
const PETR = { left: 477.1, top: -315.9, width: 526.8 };

// badges are tilted and spaced like the Figma (left, middle, right)
const BADGE_STYLES = [
	{ rotation: -2, className: "md:mt-[7.3px]" },
	{ rotation: 9, className: "md:ml-[39.83px]" },
	{ rotation: -4, className: "md:ml-[53.81px] md:mt-[11.5px]" },
];

// how far (px) a tab can be pulled, and how far you need to drag to tear it
// enough stacked cork textures to cover the board, even when cards stack on mobile
const CORK_TILE_COUNT = 12;

const MAX_PULL = 16;
const TEAR_DISTANCE = 48;
const CLICK_TUG = 10;

// converts Figma px to a % of the nav, so the nav scales with its width
function toNavPercent(value: number, start: number, size: number) {
	return `${((value - start) / size) * 100}%`;
}

function getNavStyle({ image, left, top, transform }: NavPiece): CSSProperties {
	const style: CSSProperties = {
		left: toNavPercent(left, NAV_LEFT, NAV_WIDTH),
		top: toNavPercent(top, NAV_TOP, NAV_HEIGHT),
		width: toNavPercent(image.width, 0, NAV_WIDTH),
		height: toNavPercent(image.height, 0, NAV_HEIGHT),
		maxWidth: "none",
	};

	if (transform) {
		// these SVGs have their drop shadow baked in (2px left, 6px right, 8px below),
		// so rotate around the shape itself rather than the whole image
		const originX = ((image.width - 8) / 2 + 2) / image.width;
		const originY = (image.height - 8) / 2 / image.height;
		style.transform = transform;
		style.transformOrigin = `${originX * 100}% ${originY * 100}%`;
	}

	return style;
}

// scales Figma px with the board's width (the board is a CSS container)
function toBoardUnits(value: number) {
	return `${(value / BOARD_WIDTH) * 100}cqw`;
}

// splits cards into rows of at most 4, as evenly as possible (7 -> 4 + 3, 6 -> 3 + 3)
function splitIntoRows<T>(items: T[], maxPerRow = 4) {
	const rowCount = Math.ceil(items.length / maxPerRow);
	const rows: T[][] = [];
	let start = 0;

	for (let i = 0; i < rowCount; i++) {
		const rowSize = Math.ceil((items.length - start) / (rowCount - i));
		rows.push(items.slice(start, start + rowSize));
		start += rowSize;
	}

	return rows;
}

// creates the "resistance" described in Figma comments: cards drift away from the mouse
function useRepel(maxDistance: number, stiffness: number, damping: number) {
	const reduceMotion = useReducedMotion();
	const targetX = useMotionValue(0);
	const targetY = useMotionValue(0);
	const x = useSpring(targetX, { stiffness, damping });
	const y = useSpring(targetY, { stiffness, damping });

	// the handlers go on a wrapper that doesn't move, so the card's own
	// movement doesn't change where it thinks the mouse is (that caused jitter)
	function onPointerMove(event: PointerEvent<HTMLDivElement>) {
		if (reduceMotion || event.pointerType !== "mouse") return;

		// -1 to 1: how far the pointer is from the center, pointing away from it
		const rect = event.currentTarget.getBoundingClientRect();
		const awayX =
			(rect.left + rect.width / 2 - event.clientX) / (rect.width / 2);
		const awayY =
			(rect.top + rect.height / 2 - event.clientY) / (rect.height / 2);
		const clamp = (value: number) => Math.max(-1, Math.min(1, value));

		targetX.set(clamp(awayX) * maxDistance);
		targetY.set(clamp(awayY) * maxDistance * 0.75);
	}

	function onPointerLeave() {
		// reset when the pointer leaves the element
		targetX.set(0);
		targetY.set(0);
	}

	return { x, y, onPointerMove, onPointerLeave };
}

function TabLabel({
	name,
	left,
	top,
	rotation,
	isTorn,
}: {
	name: Committee;
	left: string;
	top: string;
	rotation: number;
	isTorn: boolean;
}) {
	return (
		<span
			aria-hidden="true"
			className={`pointer-events-none absolute whitespace-nowrap font-nunito leading-normal ${
				isTorn
					? "font-bold"
					: "font-normal group-hover:font-bold group-focus-within:font-bold"
			}`}
			style={{
				left,
				top,
				color: INK,
				// 20px at full size; the nav is a CSS container so this scales with it
				fontSize: `${(20 / NAV_WIDTH) * 100}cqw`,
				transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
			}}
		>
			{name}
		</span>
	);
}

function CommitteeTab({
	tab,
	isSelected,
	onSelect,
	navRef,
}: {
	tab: TabConfig;
	isSelected: boolean;
	onSelect: (name: Committee) => void;
	navRef: RefObject<HTMLDivElement>;
}) {
	const reduceMotion = useReducedMotion();
	const { untornStub, tornStub } = tab;

	// how far the attached tab is being pulled down
	const pull = useMotionValue(0);
	// slight tug tilt while pulling, pivoting where the tab meets the flyer
	const rotate = useTransform(pull, [0, MAX_PULL], [0, -2.2]);
	const pivotX = untornStub.left + untornStub.image.width / 2;
	const pivotY = untornStub.top + 22;

	// the torn-off tab's drop + sway after tearing
	const tornY = useMotionValue(0);
	const tornRotate = useMotionValue(0);

	const wasDragged = useRef(false);

	// pulling gives a little at first, then resists more and more
	function getPull(dragDistance: number) {
		if (dragDistance <= 0) return 0;
		return MAX_PULL * (1 - Math.exp(-dragDistance / 55));
	}

	// damped enough to settle without overshooting up into the flyer text
	function springBack() {
		animate(pull, 0, { type: "spring", stiffness: 300, damping: 36 });
	}

	async function tearOff() {
		if (isSelected) return;

		if (!reduceMotion) {
			// tug against the paper before it gives way
			await animate(pull, Math.max(pull.get(), CLICK_TUG), {
				duration: 0.25,
				ease: "easeOut",
			});
		}

		// the torn tab starts where the attached tab was, so it looks like it drops off
		const navScale = (navRef.current?.offsetWidth ?? NAV_WIDTH) / NAV_WIDTH;
		tornY.set(
			reduceMotion
				? 0
				: (tab.untornLabel.top - tab.tornLabel.top) * navScale + pull.get(),
		);
		tornRotate.set(0);

		onSelect(tab.name);
		pull.set(0);

		if (!reduceMotion) {
			animate(tornY, 0, {
				type: "spring",
				stiffness: 220,
				damping: 26,
			});
			animate(tornRotate, [0, -1.5, 0.6, 0], {
				duration: 0.6,
				ease: "easeOut",
				times: [0, 0.35, 0.7, 1],
			});
		}
	}

	return (
		<div className="group contents">
			{/* attached tab */}
			<motion.div
				aria-hidden="true"
				className="pointer-events-none absolute inset-0 z-[3]"
				style={{
					y: pull,
					rotate,
					transformOrigin: `${toNavPercent(
						pivotX,
						NAV_LEFT,
						NAV_WIDTH,
					)} ${toNavPercent(pivotY, NAV_TOP, NAV_HEIGHT)}`,
					// attached and torn versions are both always rendered and swap instantly
					visibility: isSelected ? "hidden" : "visible",
				}}
			>
				<Image
					src={tab.shadow.image}
					alt=""
					className="absolute"
					style={getNavStyle(tab.shadow)}
				/>
				<Image
					src={untornStub.image}
					alt=""
					className="absolute"
					style={getNavStyle(untornStub)}
				/>
				<TabLabel
					name={tab.name}
					left={toNavPercent(tab.untornLabel.left, NAV_LEFT, NAV_WIDTH)}
					top={toNavPercent(tab.untornLabel.top, NAV_TOP, NAV_HEIGHT)}
					rotation={tab.labelRotation}
					isTorn={false}
				/>
			</motion.div>

			{/* torn-off tab: drops from where the attached tab was, then sways */}
			<motion.div
				aria-hidden="true"
				className="pointer-events-none absolute z-[3]"
				style={{
					...getNavStyle(tornStub),
					y: tornY,
					rotate: tornRotate,
					transformOrigin: "50% 0%",
					visibility: isSelected ? "visible" : "hidden",
				}}
			>
				<Image
					src={tornStub.image}
					alt=""
					className="absolute inset-0 h-full w-full max-w-none"
				/>
				<TabLabel
					name={tab.name}
					left={toNavPercent(
						tab.tornLabel.left,
						tornStub.left,
						tornStub.image.width,
					)}
					top={toNavPercent(
						tab.tornLabel.top,
						tornStub.top,
						tornStub.image.height,
					)}
					rotation={tab.labelRotation}
					isTorn
				/>
			</motion.div>

			{/* clickable area: the part of the tab hanging below the flyer */}
			<motion.button
				type="button"
				aria-label={`Show ${tab.name} team`}
				aria-pressed={isSelected}
				className={`absolute z-[5] bg-transparent p-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ih-blue ${
					isSelected ? "cursor-default" : "cursor-grab active:cursor-grabbing"
				}`}
				style={
					isSelected
						? {
								left: toNavPercent(tornStub.left + 2, NAV_LEFT, NAV_WIDTH),
								top: toNavPercent(tornStub.top, NAV_TOP, NAV_HEIGHT),
								width: toNavPercent(tornStub.image.width - 8, 0, NAV_WIDTH),
								height: toNavPercent(tornStub.image.height - 8, 0, NAV_HEIGHT),
						  }
						: {
								left: toNavPercent(untornStub.left, NAV_LEFT, NAV_WIDTH),
								top: toNavPercent(untornStub.top + 20, NAV_TOP, NAV_HEIGHT),
								width: toNavPercent(untornStub.image.width, 0, NAV_WIDTH),
								height: toNavPercent(
									untornStub.image.height - 20,
									0,
									NAV_HEIGHT,
								),
								touchAction: "none",
						  }
				}
				onPointerDown={() => {
					wasDragged.current = false;
				}}
				onPointerEnter={(event) => {
					// small tug on hover as a hint that the tab can be pulled
					if (isSelected || reduceMotion || event.pointerType !== "mouse")
						return;
					animate(pull, 3, { type: "spring", stiffness: 300, damping: 36 });
				}}
				onPointerLeave={() => {
					if (!isSelected) springBack();
				}}
				onPanStart={() => {
					wasDragged.current = true;
				}}
				onPan={(_, info) => {
					if (isSelected || reduceMotion) return;
					pull.set(getPull(info.offset.y));
				}}
				onPanEnd={(_, info) => {
					if (isSelected) return;
					if (info.offset.y > TEAR_DISTANCE) tearOff();
					else springBack();
				}}
				onClick={() => {
					// a drag already handled itself in onPanEnd
					if (wasDragged.current) {
						wasDragged.current = false;
						return;
					}
					tearOff();
				}}
			/>
		</div>
	);
}

export default function TeamSection() {
	const [selectedCommittee, setSelectedCommittee] =
		useState<Committee>("Logistics");
	const navRef = useRef<HTMLDivElement>(null);
	const selectedTab =
		COMMITTEE_TABS.find((tab) => tab.name === selectedCommittee) ??
		COMMITTEE_TABS[0];

	const members: TeamMember[] = teamMembers[selectedCommittee];
	const directors = members.filter((member) =>
		member.position.includes("Director"),
	);
	const organizers = members.filter((member) =>
		member.position.includes("Organizer"),
	);
	const interns = members.filter((member) =>
		member.position.includes("Intern"),
	);
	const cardRows = [...splitIntoRows(organizers), ...splitIntoRows(interns)];

	return (
		<section className="relative w-full overflow-hidden bg-cream">
			<h2 className="sr-only">Meet the Team</h2>

			<div aria-hidden="true" className="w-full">
				<div className="h-[48px] w-full bg-wall-line sm:h-[68px] lg:h-[86px]" />
				<div className="mt-3.5 h-[16px] w-full bg-stripe-blue sm:mt-5 lg:mt-[28px] lg:h-[26px]" />
				<div className="mt-1.5 h-[11px] w-full bg-stripe-green lg:mt-[9px] lg:h-[18px]" />
			</div>

			<div className="mx-auto flex w-full max-w-[972px] flex-col items-center px-4 pb-12 pt-10 sm:px-8 sm:pb-[55.9px] sm:pt-[70px]">
				<div className="mb-16 rounded-[9.212px] bg-[#2b2b2b] px-5 py-3 sm:mb-[41.9px] sm:px-8 sm:py-[18px]">
					<span className="block whitespace-nowrap font-chakra text-[20px] font-bold leading-normal tracking-[4.6px] text-white sm:text-[30px] sm:tracking-[6.9091px]">
						STAFF ONLY
					</span>
				</div>

				{/* bulletin board: content is 880px wide at full size (inside the border) */}
				<div
					className={`relative isolate w-full max-w-[908.16px] border-[10px] border-[#3c2e2d] bg-[#ad9a8c] px-3 pb-8 [container-type:inline-size] md:border-[14.08px] md:px-0 md:pb-[41.9px] lg:min-h-[1488.16px] ${CARD_SHADOW}`}
				>
					{/* the texture isn't seamless, so every other copy is flipped
					    upside down to make each seam meet its own mirror image */}
					<div
						aria-hidden="true"
						className="pointer-events-none absolute inset-0 flex flex-col overflow-hidden"
					>
						{Array.from({ length: CORK_TILE_COUNT }, (_, index) => (
							<Image
								key={index}
								src={corkboard}
								alt=""
								className="h-auto w-full max-w-none shrink-0"
								style={{ transform: index % 2 ? "scaleY(-1)" : undefined }}
							/>
						))}
					</div>

					<Image
						src={petrSoda}
						alt=""
						aria-hidden="true"
						className="pointer-events-none absolute z-30 h-auto max-w-none"
						style={{
							left: toBoardUnits(PETR.left),
							top: toBoardUnits(PETR.top),
							width: toBoardUnits(PETR.width),
						}}
					/>

					{/* stickers are hidden on mobile, where the nav takes the full width */}
					<div
						aria-hidden="true"
						className="pointer-events-none absolute inset-0 z-[5] hidden md:block"
					>
						{STICKERS.map(({ image, left, top, width }) => (
							<Image
								key={image.src}
								src={image}
								alt=""
								className="absolute h-auto max-w-none"
								style={{
									left: toBoardUnits(left),
									top: toBoardUnits(top),
									width: toBoardUnits(width),
								}}
							/>
						))}
					</div>

					<div className="relative z-10">
						<div
							ref={navRef}
							role="group"
							aria-label="Team committees"
							className="relative mx-auto aspect-[438/360] w-full max-w-[438px] [container-type:inline-size] md:mx-0 md:ml-[25%] md:mt-[0.682%] md:w-[49.773%] md:max-w-none"
						>
							<Image
								src={FLYER.image}
								alt=""
								aria-hidden="true"
								className="pointer-events-none absolute z-[1]"
								style={getNavStyle(FLYER)}
							/>

							{/*
							 * jagged edges: every one is always rendered (so nothing has to load on click)
							 * and only shown when it belongs to the selected tab. this way they switch in
							 * the same frame as the tab tears off, with no fade
							 */}
							{COMMITTEE_TABS.map((tab) => (
								<Image
									key={tab.name}
									src={tab.union.image}
									alt=""
									aria-hidden="true"
									className="pointer-events-none absolute z-[2]"
									style={{
										...getNavStyle(tab.union),
										visibility: tab === selectedTab ? "visible" : "hidden",
									}}
								/>
							))}
							{ALL_EDGES.map((edge) => (
								<Image
									key={edge.left}
									src={edge.image}
									alt=""
									aria-hidden="true"
									className="pointer-events-none absolute z-[2]"
									style={{
										...getNavStyle(edge),
										visibility: selectedTab.tornEdges.includes(edge)
											? "visible"
											: "hidden",
									}}
								/>
							))}

							{COMMITTEE_TABS.map((tab) => (
								<CommitteeTab
									key={tab.name}
									tab={tab}
									isSelected={selectedCommittee === tab.name}
									onSelect={setSelectedCommittee}
									navRef={navRef}
								/>
							))}

							{PUSHPINS.map(({ left, top }) => (
								<Image
									key={left}
									src={pushpin}
									alt=""
									aria-hidden="true"
									className="pointer-events-none absolute z-[6]"
									style={{
										left: toNavPercent(left, NAV_LEFT, NAV_WIDTH),
										top: toNavPercent(top, NAV_TOP, NAV_HEIGHT),
										width: toNavPercent(31.16, 0, NAV_WIDTH),
										height: toNavPercent(42.96, 0, NAV_HEIGHT),
										maxWidth: "none",
									}}
								/>
							))}
						</div>

						<div className="relative z-10 mt-2 flex w-full flex-wrap items-start justify-center gap-x-6 gap-y-2 md:-mt-[17.2px] md:flex-nowrap md:gap-0">
							{directors.map((director, index) => (
								<DirectorBadge
									key={director.name}
									member={director}
									badgeStyle={BADGE_STYLES[index % BADGE_STYLES.length]}
								/>
							))}
						</div>

						<div className="mt-8 flex w-full flex-col items-center gap-4 md:mt-[30.6px]">
							{cardRows.map((row) => (
								<div
									key={row.map((member) => member.name).join("|")}
									className="flex flex-wrap justify-center gap-x-6 gap-y-4"
								>
									{row.map((member) => (
										<PolaroidCard key={member.name} member={member} />
									))}
								</div>
							))}
						</div>
					</div>
				</div>
			</div>

			<div aria-hidden="true" className="w-full">
				<div className="h-[16px] w-full bg-stripe-blue lg:h-[26px]" />
				<div className="mt-1.5 h-[11px] w-full bg-stripe-green lg:mt-[9px] lg:h-[18px]" />
				<div className="h-[48px] w-full bg-wall-line sm:h-[68px] lg:h-[86px]" />
			</div>
		</section>
	);
}

function DirectorBadge({
	member,
	badgeStyle,
}: {
	member: TeamMember;
	badgeStyle: { rotation: number; className: string };
}) {
	const { x, y, onPointerMove, onPointerLeave } = useRepel(16, 150, 14);
	// tilts a little further in the direction it gets pushed
	const rotate = useTransform(x, (value) => badgeStyle.rotation + value * 0.25);

	return (
		<div
			className={`relative shrink-0 pt-[47px] ${badgeStyle.className}`}
			onPointerMove={onPointerMove}
			onPointerLeave={onPointerLeave}
		>
			<motion.div className="relative w-[185.28px]" style={{ x, y, rotate }}>
				{/* the loophole SVG is exported at -2deg, so rotate it back to straight */}
				<div className="absolute left-1/2 top-[-46.23px] z-10 flex h-[47.74px] w-[70.4px] -translate-x-1/2 items-center justify-center">
					<Image
						src={loophole}
						alt=""
						aria-hidden="true"
						className="pointer-events-none h-auto w-[72.03px] max-w-none rotate-2"
					/>
				</div>

				<div
					className={`flex items-stretch gap-[14.08px] overflow-hidden rounded-[10.56px] pl-[21.12px] ${CARD_SHADOW}`}
					style={{ backgroundColor: PAPER }}
				>
					<div className="flex w-[114px] shrink-0 flex-col items-start justify-center gap-[10.56px] py-[14.08px]">
						<div
							className="relative h-[124px] w-[114px] shrink-0 overflow-hidden rounded-[3.52px] border-[0.88px] bg-white"
							style={{ borderColor: GREEN }}
						>
							<Image
								src={member.image}
								alt={member.name}
								fill
								sizes="114px"
								className="object-cover"
							/>
						</div>
						<div className="flex w-full flex-col gap-[3.52px]">
							<p
								className="mb-0 break-words font-handwritten text-[18px] leading-[23px]"
								style={{ color: INK }}
							>
								{member.name}
							</p>
							<div
								className="h-0 w-full border-t-[0.88px]"
								style={{ borderColor: GREEN }}
							/>
						</div>
						<a
							href={member.linkedInUrl}
							target="_blank"
							rel="noopener noreferrer"
							aria-label={`${member.name}'s LinkedIn`}
							className="inline-block w-fit transition-transform hover:scale-110"
						>
							<Image src={linkedinIcon} alt="" className="h-5 w-5" />
						</a>
					</div>

					<div
						className="relative w-[36.08px] shrink-0"
						style={{ backgroundColor: GREEN }}
					>
						<span className="absolute left-1/2 top-[calc(50%+7px)] -translate-x-1/2 -translate-y-1/2 rotate-90 whitespace-nowrap font-nunito text-[16px] font-semibold leading-normal text-white">
							{member.position}
						</span>
					</div>
				</div>
			</motion.div>
		</div>
	);
}

function PolaroidCard({ member }: { member: TeamMember }) {
	// polaroids have more resistance: smaller reach and a stiffer spring
	const { x, y, onPointerMove, onPointerLeave } = useRepel(7, 260, 24);
	const rotate = useTransform(x, (value) => value * 0.15);

	return (
		<div
			className="relative w-[142px] shrink-0 pt-[13.82px]"
			onPointerMove={onPointerMove}
			onPointerLeave={onPointerLeave}
		>
			<motion.div className="relative" style={{ x, y, rotate }}>
				<div
					aria-hidden="true"
					className="absolute left-[40.64px] top-[-13.82px] z-10 h-5 w-[60px] rounded-[3.52px] bg-[rgba(255,204,64,0.9)]"
				/>
				<div
					className={`flex flex-col gap-3 p-[14px] ${CARD_SHADOW}`}
					style={{ backgroundColor: PAPER }}
				>
					<div className="relative h-[114px] w-[114px] shrink-0 overflow-hidden rounded-[1.76px] bg-white">
						<Image
							src={member.image}
							alt={member.name}
							fill
							sizes="114px"
							className="object-cover"
						/>
					</div>
					<div className="flex w-[114px] flex-col gap-1">
						<span
							className="font-nunito text-[12px] leading-normal"
							style={{ color: INK }}
						>
							{member.position}
						</span>
						<p
							className="mb-0 break-words font-handwritten text-[18px] leading-[23px]"
							style={{ color: INK }}
						>
							{member.name}
						</p>
						<div
							className="h-0 w-full border-t-[0.88px]"
							style={{ borderColor: GREEN }}
						/>
						<div className="flex pt-1">
							<a
								href={member.linkedInUrl}
								target="_blank"
								rel="noopener noreferrer"
								aria-label={`${member.name}'s LinkedIn`}
								className="inline-block w-fit transition-transform hover:scale-110"
							>
								<Image src={linkedinIcon} alt="" className="h-5 w-5" />
							</a>
						</div>
					</div>
				</div>
			</motion.div>
		</div>
	);
}
