import { ReactNode, useId } from "react";
import {
	AnimatePresence,
	MotionValue,
	easeIn,
	easeInOut,
	easeOut,
	motion,
	useMotionValue,
	useTransform,
} from "framer-motion";

import slurpeeLogo from "@/assets/images/slurpee-logo.svg";

import {
	DRAIN,
	FILL,
	FINISH_SECONDS,
	LID_ON,
	NOZZLE,
	SINKING_TOPPINGS_START,
	STRAWS_START,
	STREAM_IN,
	STREAM_OUT,
	useLiftAndDrop,
	useSink,
} from "./finishTimeline";
import { CupSize, Flavor, Slurpee } from "./options";

const VIEW_WIDTH = 360;
const VIEW_HEIGHT = 688;
const MEDIUM_BOTTOM = 598;

const CUP: Record<
	CupSize,
	{ bottom: number; sleeveTop: number; sleeveBottom: number; logoWidth: number }
> = {
	small: { bottom: 536, sleeveTop: 288, sleeveBottom: 396, logoWidth: 138 },
	medium: { bottom: 598, sleeveTop: 318, sleeveBottom: 452, logoWidth: 166 },
	large: { bottom: 660, sleeveTop: 326, sleeveBottom: 472, logoWidth: 180 },
};
const LOGO_RATIO = 130 / 252;

const FLAVOR_TOKEN: Record<Flavor, string> = {
	creativity: "ramune",
	explorer: "yakult",
	problem_solving: "melon",
	communication: "strawberry",
	project_management: "grape",
};

const DOME =
	"M62 226C62 158 100 124 142 118V110Q142 102 146 102A34 8 0 0 0 214 102Q218 102 218 110V118C260 124 298 158 298 226Z";

const STRAWS = [
	{ path: "M182 214L178 50L226 20", color: "#f04b55", stripe: "#ffb9be" },
	{ path: "M191 214L202 80L244 66", color: "#0f8742", stripe: "#8fd3a9" },
	{ path: "M169 214L157 70L113 50", color: "#2581e6", stripe: "#a9d2ff" },
];

const BOBA = [
	...[122, 168, 206, 246].map((x) => ({ x, y: 530 })),
	...[108, 144, 186, 226, 256].map((x) => ({ x, y: 550 })),
	...[116, 148, 180, 212, 244].map((x) => ({ x, y: 572 })),
];
const LARGE_CUP_BOBA = [
	...[104, 146, 190, 232, 262].map((x) => ({ x, y: 508 })),
	...BOBA,
];

const PEARLS = [
	{ x: 112, y: 514 },
	{ x: 146, y: 508 },
	{ x: 188, y: 512 },
	{ x: 226, y: 506 },
	{ x: 250, y: 516 },
];

const JELLY_CUPS = [
	{ x: 124, y: 478, rotate: 14 },
	{ x: 166, y: 482, rotate: -16 },
	{ x: 208, y: 476, rotate: 22 },
	{ x: 244, y: 482, rotate: -10 },
];

const MOCHI = [
	{ x: 101, y: 197 },
	{ x: 142, y: 201 },
];

const GUMMY_BEARS = [
	{ x: 207, y: 196, scale: 0.78, rotate: -10 },
	{ x: 246, y: 188, scale: 1.02, rotate: 10 },
];

const SPRINKLES = [
	{ x: 128, y: 174, rotate: 20, color: "#f04b55" },
	{ x: 152, y: 188, rotate: -40, color: "#2581e6" },
	{ x: 172, y: 160, rotate: 10, color: "#ffc021" },
	{ x: 182, y: 180, rotate: 60, color: "#0f8742" },
	{ x: 208, y: 160, rotate: -20, color: "#f04b55" },
	{ x: 170, y: 202, rotate: 75, color: "#ffc021" },
	{ x: 88, y: 190, rotate: -30, color: "#0f8742" },
	{ x: 188, y: 154, rotate: -50, color: "#2581e6" },
	{ x: 272, y: 196, rotate: 40, color: "#ffc021" },
	{ x: 146, y: 164, rotate: -65, color: "#ff8fb3" },
	{ x: 120, y: 190, rotate: -10, color: "#2581e6" },
	{ x: 234, y: 168, rotate: 35, color: "#ff8fb3" },
];

const WAVE_LENGTH = 54;
const WAVE = `M-${WAVE_LENGTH} 240${"q13.5-12 27 0t27 0".repeat(
	9,
)}V250H-${WAVE_LENGTH}Z`;

const DROP_IN = {
	initial: { opacity: 0, y: -24 },
	animate: { opacity: 1, y: 0 },
	exit: { opacity: 0, y: -12 },
	transition: { type: "spring", stiffness: 400, damping: 22 },
};

function Topping({ show, children }: { show: boolean; children: ReactNode }) {
	return (
		<AnimatePresence>
			{show && <motion.g {...DROP_IN}>{children}</motion.g>}
		</AnimatePresence>
	);
}

function Settle({ y, children }: { y: number; children: ReactNode }) {
	return (
		<motion.g initial={false} animate={{ y }} transition={DROP_IN.transition}>
			{children}
		</motion.g>
	);
}

function Straw({
	index,
	time,
	children,
}: {
	index: number;
	time: MotionValue<number>;
	children: ReactNode;
}) {
	const style = useLiftAndDrop(time, STRAWS_START + index * 0.09, 0.16);
	return <motion.g style={style}>{children}</motion.g>;
}

function usePour(time: MotionValue<number>, bottom: number) {
	const top = bottom - VIEW_HEIGHT;
	const empty = bottom - 236;
	const spout = top + 52;
	const floor = bottom - 14;

	return {
		lid: useLiftAndDrop(time, LID_ON[0], LID_ON[1] - LID_ON[0]),
		boba: useSink(time, SINKING_TOPPINGS_START),
		pearls: useSink(time, SINKING_TOPPINGS_START + 0.1),
		jelly: useSink(time, SINKING_TOPPINGS_START + 0.2),
		liquidY: useTransform(time, [...DRAIN, ...FILL], [0, empty, empty, 0], {
			ease: [easeInOut, easeInOut, easeOut],
		}),
		waveX: useTransform(time, (t) => -((t * 150) % WAVE_LENGTH)),
		nozzleY: useTransform(time, NOZZLE, [-60, 0, 0, -60]),
		stream: useTransform(
			[
				useTransform(time, STREAM_OUT, [spout, floor], { ease: easeIn }),
				useTransform(time, STREAM_IN, [spout, floor], { ease: easeIn }),
			],
			([from, to]) => `M180 ${from}V${to}`,
		),
		streamOpacity: useTransform(time, (t) =>
			t > STREAM_IN[0] && t < STREAM_OUT[1] ? 1 : 0,
		),
	};
}

function WhippedCream() {
	return (
		<>
			<g fill="var(--color-slurpee-cream)">
				<path d="M70 232C56 196 92 180 116 186C148 172 214 172 244 186C270 180 304 198 290 232Z" />
				<path d="M104 196C92 168 122 156 142 160C166 150 200 150 220 160C242 156 268 170 256 196C214 210 146 210 104 196Z" />
				<path d="M136 166C128 146 150 138 166 138C172 128 184 124 196 120C196 130 208 132 216 140C234 142 236 158 224 168C196 178 160 176 136 166Z" />
			</g>
			<g fill="#ebddc3">
				<path d="M104 196C146 210 214 210 256 196C262 186 260 176 256 170C250 186 190 198 104 196Z" />
				<path d="M136 166C160 176 196 178 224 168C230 160 230 154 226 148C216 162 180 170 136 166Z" />
				<path d="M200 232C250 228 280 214 288 200C296 210 296 222 290 232Z" />
			</g>
		</>
	);
}

function GummyBear() {
	return (
		<>
			<g fill="var(--color-slurpee-gummy)">
				<circle cx="-9" cy="-29" r="6" />
				<circle cx="9" cy="-29" r="6" />
				<circle cy="-19" r="13.5" />
				<ellipse cy="4" rx="14" ry="17" />
				<circle cx="-12" r="6" />
				<circle cx="12" r="6" />
				<circle cx="-9" cy="15" r="7.5" />
				<circle cx="9" cy="15" r="7.5" />
			</g>
			<path
				d="M4 21C12 14 15 4 12-6C20-4 20 4 15 8C18 14 17 21 11 22Z"
				fill="#c92f5f"
			/>
			<g fill="var(--color-slurpee-boba)">
				<circle cx="-4.5" cy="-19" r="2" />
				<circle cx="5" cy="-19" r="2" />
			</g>
		</>
	);
}

interface SlurpeeCupProps {
	slurpee: Slurpee;
	pourTime?: MotionValue<number>;
	className?: string;
}

export default function SlurpeeCup({
	slurpee,
	pourTime,
	className,
}: SlurpeeCupProps) {
	const id = useId();
	const settled = useMotionValue(FINISH_SECONDS);
	const size = slurpee.size ?? "medium";
	const { bottom, sleeveTop, sleeveBottom, logoWidth } = CUP[size];
	const time = pourTime ?? settled;
	const pour = usePour(time, bottom);
	const has = (topping: Slurpee["toppings"][number]) =>
		slurpee.toppings.includes(topping);

	const flavor = slurpee.flavor && FLAVOR_TOKEN[slurpee.flavor];
	const color = `var(--color-slurpee-${flavor})`;
	const tint = `var(--color-slurpee-${flavor}-tint)`;

	const cup = `M54 232L86 ${
		bottom - 24
	}Q89 ${bottom} 113 ${bottom}H247Q271 ${bottom} 274 ${bottom - 24}L306 232Z`;
	const inside = `M64 250L94 ${bottom - 28}Q96 ${bottom - 10} 113 ${
		bottom - 10
	}H247Q264 ${bottom - 10} 266 ${bottom - 28}L296 250Z`;

	const extraRow = size === "large" && has("software") ? -22 : 0;
	const pearlsY = has("software") ? extraRow : 56;
	const jellyY = pearlsY + (has("ai_data") ? 0 : 24);

	const logoHeight = logoWidth * LOGO_RATIO;

	return (
		<svg
			viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
			fill="none"
			aria-hidden
			className={className}
		>
			<defs>
				<clipPath id={`${id}-cup`}>
					<path d={cup} />
				</clipPath>
				<clipPath id={`${id}-inside`}>
					<path d={inside} />
				</clipPath>
				<clipPath id={`${id}-dome`}>
					<path d={DOME} />
				</clipPath>
			</defs>

			<g transform={`translate(0 ${VIEW_HEIGHT - bottom})`}>
				<motion.g style={{ y: pour.nozzleY }}>
					<path
						d={`M152 ${bottom - VIEW_HEIGHT}h56v30l-12 24h-32l-12-24z`}
						fill="#8796ab"
					/>
				</motion.g>
				<motion.g style={pour.lid}>
					<ellipse cx="180" cy="102" rx="34" ry="8" fill="#8796ab" />
				</motion.g>
				{STRAWS.map(({ path, color, stripe }, i) => (
					<Straw key={color} index={i} time={time}>
						<AnimatePresence>
							{i < (slurpee.straws ?? 0) && (
								<motion.g {...DROP_IN} strokeWidth="17" strokeLinejoin="round">
									<path d={path} stroke={color} />
									<path
										d={path}
										stroke={stripe}
										strokeDasharray="6 15"
										strokeDashoffset="-9"
									/>
								</motion.g>
							)}
						</AnimatePresence>
					</Straw>
				))}

				<motion.g style={pour.lid}>
					<path d={DOME} fill="#c6d3e0" opacity="0.62" />
					<g clipPath={`url(#${id}-dome)`}>
						{flavor && !has("industry") && (
							<path
								d="M66 232C58 192 96 164 128 162C142 136 216 136 232 162C264 164 302 192 294 232Z"
								className="transition-[fill] duration-300"
								style={{ fill: color }}
							/>
						)}
						<Topping show={has("industry")}>
							<WhippedCream />
						</Topping>
						<Topping show={has("design")}>
							{SPRINKLES.map(({ x, y, rotate, color }) => (
								<rect
									key={`${x}-${y}`}
									x={x}
									y={y}
									width="14"
									height="6"
									rx="3"
									fill={color}
									transform={`rotate(${rotate} ${x} ${y})`}
								/>
							))}
						</Topping>
						<Topping show={has("hardware")}>
							{MOCHI.map(({ x, y }) => (
								<g key={x} transform={`translate(${x} ${y})`}>
									<path
										d="M-21 14C-28-16 28-16 21 14Z"
										fill="var(--color-slurpee-mochi)"
									/>
									<path
										d="M2 14C14 9 18 2 16-5C24 0 24 8 21 14Z"
										fill="#f0b79b"
									/>
								</g>
							))}
						</Topping>
						<Topping show={has("fun")}>
							{GUMMY_BEARS.map(({ x, y, scale, rotate }) => (
								<g
									key={x}
									transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}
								>
									<GummyBear />
								</g>
							))}
						</Topping>
					</g>
				</motion.g>

				<path d={cup} fill="#dce5ec" />
				<g clipPath={`url(#${id}-inside)`}>
					<rect width={VIEW_WIDTH} height={bottom} fill="#eef3f6" />
				</g>
				<motion.path
					d={pour.stream}
					style={{ opacity: pour.streamOpacity }}
					stroke={color}
					strokeWidth="18"
					strokeLinecap="round"
				/>
				<g clipPath={`url(#${id}-inside)`}>
					{flavor && (
						<motion.g style={{ y: pour.liquidY }}>
							<motion.path d={WAVE} style={{ x: pour.waveX, fill: tint }} />
							<rect
								y="246"
								width={VIEW_WIDTH}
								height={bottom}
								className="transition-[fill] duration-300"
								style={{ fill: color }}
							/>
							<path
								d="M50 246H310V268Q290 284 266 272T214 274T160 274T106 274T50 268Z"
								className="transition-[fill] duration-300"
								style={{ fill: tint }}
							/>
						</motion.g>
					)}
					<g transform={`translate(0 ${bottom - MEDIUM_BOTTOM})`}>
						<motion.g style={pour.boba}>
							<Topping show={has("software")}>
								{(size === "large" ? LARGE_CUP_BOBA : BOBA).map(({ x, y }) => (
									<g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
										<circle r="15" fill="var(--color-slurpee-boba)" />
										<path
											d="M5 14A15 15 0 0 0 12-9A20 20 0 0 1-4 14.5A15 15 0 0 0 5 14Z"
											fill="#22110f"
										/>
										<circle cx="-5" cy="-6" r="3.2" fill="white" />
									</g>
								))}
							</Topping>
						</motion.g>
						<Settle y={pearlsY}>
							<motion.g style={pour.pearls}>
								<Topping show={has("ai_data")}>
									{PEARLS.map(({ x, y }) => (
										<g key={x} transform={`translate(${x} ${y})`}>
											<circle r="11" fill="var(--color-slurpee-pearls)" />
											<path
												d="M3 10.6A11 11 0 0 0 9-6A15 15 0 0 1-4 10Z"
												fill="#de6233"
											/>
										</g>
									))}
								</Topping>
							</motion.g>
						</Settle>
						<Settle y={jellyY}>
							<motion.g style={pour.jelly}>
								<Topping show={has("infrastructure")}>
									{JELLY_CUPS.map(({ x, y, rotate }) => (
										<g
											key={x}
											transform={`translate(${x} ${y}) rotate(${rotate})`}
										>
											<path
												d="M-10-13H10L15 13H-15Z"
												fill="var(--color-slurpee-jelly)"
												stroke="var(--color-slurpee-jelly)"
												strokeWidth="4"
												strokeLinejoin="round"
											/>
											<path
												d="M-10-15H10A2 2 0 0 1 12-13L13-7Q9-2 5-6T-4-6T-13-7L-12-13A2 2 0 0 1-10-15Z"
												fill="#52289f"
											/>
										</g>
									))}
								</Topping>
							</motion.g>
						</Settle>
					</g>
				</g>

				<g clipPath={`url(#${id}-cup)`}>
					<rect
						y={sleeveTop}
						width={VIEW_WIDTH}
						height={sleeveBottom - sleeveTop}
						fill="#f9f8f6"
					/>
					<rect y={sleeveTop} width={VIEW_WIDTH} height="13" fill="#f04b55" />
					<rect
						y={sleeveBottom - 13}
						width={VIEW_WIDTH}
						height="13"
						fill="#0f8742"
					/>
				</g>
				<image
					href={slurpeeLogo.src}
					x={(VIEW_WIDTH - logoWidth) / 2}
					y={(sleeveTop + sleeveBottom - logoHeight) / 2}
					width={logoWidth}
					height={logoHeight}
				/>

				<motion.g style={pour.lid}>
					<rect x="36" y="214" width="288" height="28" rx="14" fill="#26ae60" />
				</motion.g>
			</g>
		</svg>
	);
}
