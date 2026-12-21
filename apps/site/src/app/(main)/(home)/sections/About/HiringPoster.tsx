"use client";

import { MouseEvent, useRef } from "react";
import Image from "next/image";
import Link from "next/link";

import TapedPaper from "@/lib/components/TapedPaper/TapedPaper";

import hiringBasket from "@/assets/about/hiring-basket.png";
import ih27RoundSticker from "@/assets/about/ih27-round-sticker.png";

/** Max tilt (deg) applied when the cursor is at the poster's edge */
const MAX_TILT = 6;

export default function HiringPoster() {
	const tiltRef = useRef<HTMLDivElement>(null);
	const frameRef = useRef<number | null>(null);

	const setTilt = (x: number, y: number) => {
		const el = tiltRef.current;
		if (!el) return;
		el.style.setProperty("--tilt-x", `${x}deg`);
		el.style.setProperty("--tilt-y", `${y}deg`);
	};

	const handleMouseMove = (e: MouseEvent<HTMLAnchorElement>) => {
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

		const rect = e.currentTarget.getBoundingClientRect();
		// -0.5 … 0.5 relative to the poster's center
		const px = (e.clientX - rect.left) / rect.width - 0.5;
		const py = (e.clientY - rect.top) / rect.height - 0.5;

		if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
		frameRef.current = requestAnimationFrame(() => {
			setTilt(-py * 2 * MAX_TILT, px * 2 * MAX_TILT);
			frameRef.current = null;
		});
	};

	const handleMouseLeave = () => {
		if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
		frameRef.current = null;
		setTilt(0, 0);
	};

	return (
		<Link
			href="/applications"
			aria-label="We're Hiring! Apply to IrvineHacks 2027 as a hacker, volunteer, or judge"
			onMouseMove={handleMouseMove}
			onMouseLeave={handleMouseLeave}
			className="group block w-full max-w-[400px] rounded-sm [perspective:1000px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-ih-blue"
		>
			<div
				ref={tiltRef}
				className="transition-transform duration-200 ease-out [transform:rotateX(var(--tilt-x,0deg))_rotateY(var(--tilt-y,0deg))_scale(1)] group-hover:[transform:rotateX(var(--tilt-x,0deg))_rotateY(var(--tilt-y,0deg))_scale(1.04)] motion-reduce:transition-none motion-reduce:group-hover:[transform:none]"
			>
				<TapedPaper
					variant="poster"
					className="-rotate-3 px-5 pb-[22px] pt-[30px] drop-shadow-[0px_14px_15px_rgba(60,40,10,0.18)] sm:px-7"
				>
					{/* Header */}
					<h2 className="m-0 flex items-start font-storefront text-[36px] font-normal leading-[42px] text-stripe-green sm:text-[42px]">
						We&apos;re Hiring
						<span
							aria-hidden="true"
							className="-mt-1 ml-0.5 inline-block rotate-[11.4deg] text-[44px] leading-[52px] text-coral sm:text-[52px]"
						>
							!
						</span>
					</h2>

					{/* Subtext */}
					<p className="m-0 mt-[9px] font-nunito text-[15px] font-semibold leading-[22.95px] text-stripe-green sm:text-[17px]">
						Looking for motivated, self-starting hackers,{" "}
						<span className="sm:block">volunteers, &amp; judges!</span>
					</p>

					{/* Illustration: basket of goodies + IrvineHacks 2027 sticker */}
					<div
						aria-hidden="true"
						className="relative mt-[14px] aspect-[344/270] w-full"
					>
						{/* Sticker first so the basket draws on top of it, as in Figma */}
						<Image
							src={ih27RoundSticker}
							alt=""
							sizes="(min-width: 640px) 143px, 36vw"
							className="pointer-events-none absolute -top-[4.8%] left-[58.5%] h-auto w-[41.6%] max-w-none"
						/>
						<Image
							src={hiringBasket}
							alt=""
							sizes="(min-width: 640px) 275px, 70vw"
							className="pointer-events-none absolute -left-[4.65%] -top-[2.94%] h-auto w-[79.9%] max-w-none"
						/>
					</div>

					{/* Footer */}
					<div className="mt-4 flex items-end justify-between gap-3">
						<span className="whitespace-nowrap rounded-[2px] bg-ih-yellow px-3 py-[5px] font-nunito text-[13px] font-bold leading-normal text-white sm:text-[15px]">
							February 12 – 14th
						</span>
						<p className="m-0 text-right font-nunito text-[11px] font-normal leading-[15.6px] text-stripe-green sm:text-[12px]">
							Produced &amp; Packaged in
							<br />
							Irvine, California
						</p>
					</div>
				</TapedPaper>
			</div>
		</Link>
	);
}
