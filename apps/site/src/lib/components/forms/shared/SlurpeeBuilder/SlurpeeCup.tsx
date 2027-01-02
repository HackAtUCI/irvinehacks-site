import { ReactNode, useId } from "react";
import { AnimatePresence, motion } from "framer-motion";

import slurpeeLogo from "@/assets/images/slurpee-logo.svg";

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

const JELLY_CUBES = [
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
			<path d="M-9-25L-5-29" stroke="white" strokeWidth="3.4" />
		</>
	);
}

interface SlurpeeCupProps {
	slurpee: Slurpee;
	className?: string;
}

export default function SlurpeeCup({ slurpee, className }: SlurpeeCupProps) {
	const id = useId();
	const size = slurpee.size ?? "medium";
	const { bottom, sleeveTop, sleeveBottom, logoWidth } = CUP[size];
	const has = (topping: Slurpee["toppings"][number]) =>
		slurpee.toppings.includes(topping);

	const flavor = slurpee.flavor && FLAVOR_TOKEN[slurpee.flavor];
	const color = `var(--color-slurpee-${flavor})`;
	const shade = `var(--color-slurpee-${flavor}-shade)`;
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
				<ellipse cx="180" cy="102" rx="34" ry="8" fill="#8796ab" />
				<AnimatePresence>
					{STRAWS.slice(0, slurpee.straws ?? 0).map(
						({ path, color, stripe }) => (
							<motion.g
								key={color}
								{...DROP_IN}
								strokeWidth="17"
								strokeLinejoin="round"
							>
								<path d={path} stroke={color} />
								<path
									d={path}
									stroke={stripe}
									strokeDasharray="6 15"
									strokeDashoffset="-9"
								/>
							</motion.g>
						),
					)}
				</AnimatePresence>

				<path d={DOME} fill="#c6d3e0" opacity="0.62" />
				<g clipPath={`url(#${id}-dome)`}>
					{flavor && !has("industry") && (
						<>
							<path
								d="M66 232C58 192 96 164 128 162C142 136 216 136 232 162C264 164 302 192 294 232Z"
								className="transition-[fill] duration-300"
								style={{ fill: color }}
							/>
							<path
								d="M232 162C264 164 302 192 294 232H250C276 210 264 180 232 162Z"
								className="transition-[fill] duration-300"
								style={{ fill: shade }}
							/>
							<path
								d="M84 200C96 182 116 174 134 174M150 158C158 152 168 150 178 150"
								stroke={tint}
								strokeWidth="9"
								strokeLinecap="round"
							/>
						</>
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
								<path d="M-12 1L-6-4" stroke="white" strokeWidth="3.4" />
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
				<path
					d="M98 176L122 142M110 188L128 162"
					stroke="white"
					strokeWidth="8"
				/>
				<path
					d="M298 226C298 158 260 124 218 118V110Q218 102 214 102Q212 107 200 108.6Q204 114 204 122C246 132 274 168 272 226Z"
					fill="#7c8ca6"
					opacity="0.26"
				/>

				<path d={cup} fill="#dce5ec" />
				<g clipPath={`url(#${id}-inside)`}>
					{flavor ? (
						<>
							<rect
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
							<path
								d={`M310 240V${bottom}H96C190 ${bottom - 8} 262 ${
									bottom - 98
								} 270 240Z`}
								className="transition-[fill] duration-300"
								style={{ fill: shade }}
							/>
						</>
					) : (
						<rect width={VIEW_WIDTH} height={bottom} fill="#eef3f6" />
					)}
					<g transform={`translate(0 ${bottom - MEDIUM_BOTTOM})`}>
						<Topping show={has("software")}>
							{(size === "large" ? LARGE_CUP_BOBA : BOBA).map(({ x, y }) => (
								<g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
									<circle r="15" fill="var(--color-slurpee-boba)" />
									<path
										d="M5 14A15 15 0 0 0 12-9A20 20 0 0 1-4 14.5A15 15 0 0 0 5 14Z"
										fill="#22110f"
									/>
									<path d="M-8-3L-3-9" stroke="white" strokeWidth="3.6" />
								</g>
							))}
						</Topping>
						<Settle y={pearlsY}>
							<Topping show={has("ai_data")}>
								{PEARLS.map(({ x, y }) => (
									<g key={x} transform={`translate(${x} ${y})`}>
										<circle r="11" fill="var(--color-slurpee-pearls)" />
										<path
											d="M3 10.6A11 11 0 0 0 9-6A15 15 0 0 1-4 10Z"
											fill="#de6233"
										/>
										<path d="M-6-2L-2-7" stroke="white" strokeWidth="3" />
									</g>
								))}
							</Topping>
						</Settle>
						<Settle y={jellyY}>
							<Topping show={has("infrastructure")}>
								{JELLY_CUBES.map(({ x, y, rotate }) => (
									<g
										key={x}
										transform={`translate(${x} ${y}) rotate(${rotate})`}
									>
										<rect
											x="-13"
											y="-13"
											width="26"
											height="26"
											rx="4"
											fill="var(--color-slurpee-jelly)"
										/>
										<path
											d="M6-13H9A4 4 0 0 1 13-9V9A4 4 0 0 1 9 13H-9A4 4 0 0 1-13 9V6H2A4 4 0 0 0 6 2Z"
											fill="#9676e0"
										/>
										<path d="M-8-2L-2-8" stroke="white" strokeWidth="3.6" />
									</g>
								))}
							</Topping>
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
				<path
					d={`M310 ${sleeveTop}V${sleeveBottom}H250C262 ${
						sleeveBottom - 42
					} 268 ${sleeveTop + 46} 269 ${sleeveTop}Z`}
					fill="#3a4258"
					opacity="0.13"
					clipPath={`url(#${id}-cup)`}
				/>
				<path
					d={`M79 260L82 ${sleeveTop - 8}M92 262L94 ${sleeveTop - 18}`}
					stroke="white"
					strokeWidth="7"
				/>

				<rect x="36" y="214" width="288" height="28" rx="14" fill="#26ae60" />
				<path
					d="M276 214H310A14 14 0 0 1 310 242H270Q276 230 276 214Z"
					fill="#0f8742"
				/>
				<path
					d="M58 224H116"
					stroke="white"
					strokeWidth="5"
					strokeLinecap="round"
					opacity="0.55"
				/>
			</g>
		</svg>
	);
}
