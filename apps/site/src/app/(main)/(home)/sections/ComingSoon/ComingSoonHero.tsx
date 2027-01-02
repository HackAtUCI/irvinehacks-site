"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import {
	animate,
	motion,
	useMotionValue,
	useMotionValueEvent,
	useReducedMotion,
	useScroll,
	useTransform,
} from "framer-motion";

import heroBase from "@/assets/coming-soon/hero-base.svg";
import heroLeftDoor from "@/assets/coming-soon/hero-left-door.svg";
import heroRightDoor from "@/assets/coming-soon/hero-right-door.svg";

// Exact doorway geometry inside hero-base.svg's 1440×1088 viewBox:
// x: 484.477..950.928 (width 466.451), y: 585.966..984.731 (height 398.765)
// Nudged top up slightly so the doors sit completely flush with no gap
const DOORWAY_STYLE = {
	left: "33.644236%",
	top: "53.67%",
	width: "32.392431%",
	height: "36.84%",
} as const;

const DOOR_BOTTOM_RATIO = 0.9051;
const TARGET_BOTTOM_RATIO = 0.94;

export default function ComingSoonHero() {
	const containerRef = useRef<HTMLElement>(null);
	const stageRef = useRef<HTMLDivElement>(null);
	const prefersReducedMotion = useReducedMotion();
	const [panDistance, setPanDistance] = useState(0);
	const [hasEnteredStore, setHasEnteredStore] = useState(false);
	const isCompletingRef = useRef(false);
	const prevAboutTopRef = useRef<number | null>(null);

	useLayoutEffect(() => {
		if (!hasEnteredStore || prevAboutTopRef.current === null) return;
		const nextSibling = containerRef.current
			?.nextElementSibling as HTMLElement | null;
		const nextAboutTop =
			nextSibling?.getBoundingClientRect().top ?? prevAboutTopRef.current;
		const delta = nextAboutTop - prevAboutTopRef.current;
		prevAboutTopRef.current = null;
		if (Math.abs(delta) > 0.5) {
			window.scrollBy({ top: delta, behavior: "instant" });
		}
	}, [hasEnteredStore]);

	useLayoutEffect(() => {
		const stage = stageRef.current;
		if (!stage) return;

		const updatePan = () => {
			const stageHeight = stage.getBoundingClientRect().height;
			const viewportHeight = window.innerHeight;
			const doorBottomPx = stageHeight * DOOR_BOTTOM_RATIO;
			const targetVisibleBottom = viewportHeight * TARGET_BOTTOM_RATIO;
			setPanDistance(Math.max(0, doorBottomPx - targetVisibleBottom));
		};

		updatePan();
		window.addEventListener("resize", updatePan);
		return () => window.removeEventListener("resize", updatePan);
	}, []);

	// "end end" maps 0 -> 1 cleanly across the entire sticky pinned range
	const { scrollYProgress } = useScroll({
		target: containerRef,
		offset: ["start start", "end end"],
	});

	// Phase 1 (0 → 0.36): pan down until bottom of the two doors fits in view
	const stageY = useTransform(scrollYProgress, [0, 0.36], [0, -panDistance]);
	// Phase 2 (0.34 → 0.88): open doors while zooming straight into the doorway
	const leftDoorX = useTransform(
		scrollYProgress,
		[0.34, 0.76],
		["0%", "-102%"],
	);
	const rightDoorX = useTransform(
		scrollYProgress,
		[0.34, 0.76],
		["0%", "102%"],
	);
	const stageScale = useTransform(scrollYProgress, [0.36, 0.88], [1, 2.75]);
	// Warm doorway light bloom as the doors part
	const doorGlowOpacity = useTransform(
		scrollYProgress,
		[0.36, 0.58, 0.78],
		[0, 0.85, 1],
	);
	// Phase 3: scroll-scrubbed white flash on first entry only.
	// Once scrolled past the storefront (>= 0.82), smoothly finish fading out from
	// current opacity at a relaxed pace and lock to static art (no replay until reload).
	const scrubbedFlash = useTransform(
		scrollYProgress,
		[0.64, 0.74, 0.8, 0.92],
		[0, 1, 1, 0],
	);
	const flashOpacity = useMotionValue(0);
	const heroOpacity = useTransform(scrollYProgress, [0.76, 0.8], [1, 0]);

	useMotionValueEvent(scrollYProgress, "change", (latest) => {
		if (hasEnteredStore || isCompletingRef.current) return;

		if (latest >= 0.82) {
			isCompletingRef.current = true;
			animate(flashOpacity, 0, {
				duration: 0.55,
				ease: "easeOut",
				onComplete: () => {
					const nextSibling = containerRef.current
						?.nextElementSibling as HTMLElement | null;
					prevAboutTopRef.current =
						nextSibling?.getBoundingClientRect().top ?? null;
					setHasEnteredStore(true);
				},
			});
		} else {
			flashOpacity.set(scrubbedFlash.get());
		}
	});

	if (prefersReducedMotion || hasEnteredStore) {
		return (
			<section
				ref={containerRef}
				aria-label="IrvineHacks 2027 storefront"
				className={`relative flex w-full items-start justify-center bg-cream ${
					hasEnteredStore
						? "h-[max(100vh,75.5556vw)]"
						: "h-screen overflow-hidden"
				}`}
			>
				<div className="relative h-[max(100vh,75.5556vw)] w-[max(100%,132.3529vh)] shrink-0">
					<Image
						src={heroBase}
						alt="IrvineHacks 2027 storefront"
						fill
						priority
						className="select-none object-fill"
					/>
					<div
						className="pointer-events-none absolute overflow-hidden"
						style={DOORWAY_STYLE}
					>
						<div className="absolute -bottom-[2px] -left-[2px] -top-[2px] w-[calc(50%+4px)]">
							<Image
								src={heroLeftDoor}
								alt=""
								aria-hidden="true"
								fill
								priority
								className="select-none object-fill"
							/>
						</div>
						<div className="absolute -bottom-[2px] -top-[2px] left-[calc(50%-2px)] w-[calc(50%+4px)]">
							<Image
								src={heroRightDoor}
								alt=""
								aria-hidden="true"
								fill
								priority
								className="select-none object-fill"
							/>
						</div>
					</div>
				</div>
			</section>
		);
	}

	return (
		<section
			ref={containerRef}
			aria-label="IrvineHacks 2027 storefront"
			className="pointer-events-none relative z-10 -mb-[133vh] h-[250vh] w-full"
		>
			<div className="sticky top-0 h-screen w-full overflow-hidden">
				<motion.div
					style={{ opacity: heroOpacity }}
					className="flex h-full w-full items-start justify-center bg-cream will-change-[opacity]"
				>
					<motion.div
						ref={stageRef}
						style={{
							y: stageY,
							scale: stageScale,
							transformOrigin: "49.8405% 72.1828%",
						}}
						className="relative h-[max(100vh,75vw)] w-[max(100%,133.3333vh)] shrink-0 will-change-transform"
					>
						<Image
							src={heroBase}
							alt="IrvineHacks 2027 storefront"
							fill
							priority
							className="pointer-events-none select-none object-fill"
						/>

						{/* Sliding doors clipped to the storefront doorway opening */}
						<div
							aria-hidden="true"
							className="pointer-events-none absolute overflow-hidden"
							style={DOORWAY_STYLE}
						>
							{/* Warm radial bloom pouring out as the doors slide open */}
							<motion.div
								style={{
									opacity: doorGlowOpacity,
									background:
										"radial-gradient(ellipse at center, #ffffff 0%, rgba(255,253,240,0.92) 48%, rgba(255,248,220,0.25) 82%, transparent 100%)",
								}}
								className="pointer-events-none absolute inset-0 will-change-[opacity]"
							/>
							<motion.div
								style={{ x: leftDoorX }}
								className="absolute -bottom-[2px] -left-[2px] -top-[2px] w-[calc(50%+4px)] will-change-transform"
							>
								<Image
									src={heroLeftDoor}
									alt=""
									fill
									priority
									className="select-none object-fill"
								/>
							</motion.div>
							<motion.div
								style={{ x: rightDoorX }}
								className="absolute -bottom-[2px] -top-[2px] left-[calc(50%-2px)] w-[calc(50%+4px)] will-change-transform"
							>
								<Image
									src={heroRightDoor}
									alt=""
									fill
									priority
									className="select-none object-fill"
								/>
							</motion.div>
						</div>
					</motion.div>
				</motion.div>

				{/* Anime white flash overlay peaking right on the doorway reveal */}
				<motion.div
					aria-hidden="true"
					style={{ opacity: flashOpacity }}
					className="pointer-events-none absolute inset-0 bg-white will-change-[opacity]"
				/>
			</div>
		</section>
	);
}
