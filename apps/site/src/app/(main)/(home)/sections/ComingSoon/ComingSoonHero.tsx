"use client";

import { useRef } from "react";
import Image from "next/image";
import {
	motion,
	useReducedMotion,
	useScroll,
	useTransform,
} from "framer-motion";

import heroBase from "@/assets/coming-soon/hero-base.svg";
import heroLeftDoor from "@/assets/coming-soon/hero-left-door.svg";
import heroRightDoor from "@/assets/coming-soon/hero-right-door.svg";

// Exact doorway geometry inside hero-base.svg's 1440×1080 viewBox:
// x: 509.477..975.928 (width 466.451), y: 577.966..976.731 (height 398.765)
const DOORWAY_STYLE = {
	left: "35.380347%",
	top: "53.51537%",
	width: "32.392431%",
	height: "36.922685%",
} as const;

export default function ComingSoonHero() {
	const containerRef = useRef<HTMLElement>(null);
	const prefersReducedMotion = useReducedMotion();

	const { scrollYProgress } = useScroll({
		target: containerRef,
		offset: ["start start", "end start"],
	});

	const stageScale = useTransform(scrollYProgress, [0, 0.72], [1, 2.75]);
	const leftDoorX = useTransform(scrollYProgress, [0.04, 0.56], ["0%", "-98%"]);
	const rightDoorX = useTransform(scrollYProgress, [0.04, 0.56], ["0%", "98%"]);
	const heroOpacity = useTransform(scrollYProgress, [0.48, 0.76], [1, 0]);

	if (prefersReducedMotion) {
		return (
			<section className="relative flex h-screen w-full items-start justify-center overflow-hidden bg-cream">
				<div className="relative h-[max(100vh,75vw)] w-[max(100%,133.3333vh)] shrink-0">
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
						<Image
							src={heroLeftDoor}
							alt=""
							aria-hidden="true"
							priority
							className="absolute left-0 top-0 h-full w-1/2 object-fill"
						/>
						<Image
							src={heroRightDoor}
							alt=""
							aria-hidden="true"
							priority
							className="absolute left-1/2 top-0 h-full w-1/2 object-fill"
						/>
					</div>
				</div>
			</section>
		);
	}

	return (
		<section
			ref={containerRef}
			aria-label="IrvineHacks 2027 storefront"
			className="pointer-events-none relative z-10 h-[185vh] w-full"
		>
			<div className="sticky top-0 h-screen w-full overflow-hidden">
				<motion.div
					style={{ opacity: heroOpacity }}
					className="flex h-full w-full items-start justify-center bg-cream will-change-[opacity]"
				>
					<motion.div
						style={{
							scale: stageScale,
							transformOrigin: "51.5766% 71.9767%",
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
							<motion.div
								style={{ x: leftDoorX }}
								className="absolute left-0 top-0 h-full w-1/2 will-change-transform"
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
								className="absolute left-1/2 top-0 h-full w-1/2 will-change-transform"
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
			</div>
		</section>
	);
}
