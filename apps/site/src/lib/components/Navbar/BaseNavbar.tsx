"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PropsWithChildren, useEffect, useState } from "react";
import { Menu, X } from "lucide-react";

import ih27Logo from "@/assets/coming-soon/ih27-logo.svg";
import barcodeNav from "@/assets/coming-soon/barcode-nav.svg";
import navHomeBg from "@/assets/navbar/nav-home-bg.svg";
import navScheduleBg from "@/assets/navbar/nav-schedule-bg.svg";
import navResourcesBg from "@/assets/navbar/nav-resources-bg.svg";
import navResourcesLine from "@/assets/navbar/nav-resources-line.svg";
import navReportIncidentsBg from "@/assets/navbar/nav-report-incidents-bg.svg";
import navStarburst from "@/assets/navbar/nav-starburst.svg";
import StickerText from "@/lib/components/StickerText";

export interface BaseNavbarProps extends PropsWithChildren {
	isLoggedIn?: boolean;
	hasApplication?: boolean;
}

const ticketFocusClass =
	"focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white rounded-sm";

export default function BaseNavbar({
	isLoggedIn = false,
	hasApplication = false,
}: BaseNavbarProps) {
	const pathname = usePathname();
	const [menuOpen, setMenuOpen] = useState(false);

	useEffect(() => {
		if (!menuOpen) return;
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape") setMenuOpen(false);
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [menuOpen]);

	const closeMenu = () => setMenuOpen(false);

	const ctaHref = hasApplication ? "/portal" : "/applications";
	const ctaLabel = hasApplication ? "Portal" : "Apply Now!";
	const authHref = isLoggedIn ? "/logout" : "/login";
	const authLabel = isLoggedIn ? "logout" : "login";

	const tickets = (
		<>
			{/* 1. Home yellow price tag */}
			<Link
				href="/"
				onClick={closeMenu}
				className={`relative inline-flex h-[40px] w-[79px] shrink-0 -rotate-[6.76deg] items-center justify-center drop-shadow-[0px_4px_4px_rgba(0,0,0,0.2)] transition-transform duration-200 hover:scale-105 active:scale-95 ${ticketFocusClass}`}
			>
				<Image
					src={navHomeBg}
					alt=""
					aria-hidden="true"
					className="pointer-events-none h-full w-full select-none object-contain"
				/>
				<span
					className={`pointer-events-none absolute pl-[12px] font-geo text-[18px] leading-none text-[#1e1e1e] ${
						pathname === "/" ? "underline" : ""
					}`}
				>
					home
				</span>
			</Link>

			{/* 2. Schedule green/white oval */}
			<Link
				href="/schedule"
				onClick={closeMenu}
				className={`relative inline-flex h-[56px] w-[94px] shrink-0 items-center justify-center transition-transform duration-200 hover:scale-105 active:scale-95 ${ticketFocusClass}`}
			>
				<Image
					src={navScheduleBg}
					alt=""
					aria-hidden="true"
					className="pointer-events-none h-full w-full select-none object-contain"
				/>
				<span
					className={`pointer-events-none absolute pt-[12px] font-geo text-[18px] leading-none text-black ${
						pathname === "/schedule" ? "underline" : ""
					}`}
				>
					schedule
				</span>
			</Link>

			{/* 3. Resources white notched receipt */}
			<Link
				href="/resources"
				onClick={closeMenu}
				className={`relative inline-flex h-[35px] w-[88px] shrink-0 items-center justify-center drop-shadow-[0px_4px_4px_rgba(0,0,0,0.2)] transition-transform duration-200 hover:scale-105 active:scale-95 ${ticketFocusClass}`}
			>
				<Image
					src={navResourcesBg}
					alt=""
					aria-hidden="true"
					className="pointer-events-none h-full w-full select-none object-contain"
				/>
				<Image
					src={navResourcesLine}
					alt=""
					aria-hidden="true"
					className="pointer-events-none absolute left-0 top-[6.5px] h-[1px] w-full select-none"
				/>
				<Image
					src={navResourcesLine}
					alt=""
					aria-hidden="true"
					className="pointer-events-none absolute left-0 top-[29.5px] h-[1px] w-full select-none"
				/>
				<span
					className={`pointer-events-none absolute font-geo text-[18px] leading-none text-black ${
						pathname === "/resources" ? "underline" : ""
					}`}
				>
					resources
				</span>
			</Link>

			{/* 4. Report incidents serrated cream ticket */}
			<a
				href="/incident"
				onClick={closeMenu}
				className={`relative inline-flex h-[58px] w-[140px] shrink-0 items-center justify-center transition-transform duration-200 hover:scale-105 active:scale-95 ${ticketFocusClass}`}
			>
				<Image
					src={navReportIncidentsBg}
					alt=""
					aria-hidden="true"
					className="pointer-events-none h-full w-full select-none object-contain"
				/>
				<span className="pointer-events-none absolute flex h-[36px] w-[96px] -rotate-[3.51deg] skew-x-[1.76deg] flex-col items-center justify-center rounded-[10px] bg-white text-center font-geo text-[17px] leading-[15px] text-black">
					<span>report</span>
					<span>incidents</span>
				</span>
			</a>

			{/* 5. Login / Logout blue starburst */}
			{isLoggedIn ? (
				<a
					href={authHref}
					onClick={closeMenu}
					className={`relative inline-flex h-[64px] w-[68px] shrink-0 items-center justify-center transition-transform duration-200 hover:scale-105 active:scale-95 ${ticketFocusClass}`}
				>
					<Image
						src={navStarburst}
						alt=""
						aria-hidden="true"
						className="pointer-events-none h-full w-full select-none object-contain"
					/>
					<span className="pointer-events-none absolute pt-[8px] font-geo text-[17px] leading-none text-white">
						{authLabel}
					</span>
				</a>
			) : (
				<Link
					href={authHref}
					onClick={closeMenu}
					className={`relative inline-flex h-[64px] w-[68px] shrink-0 items-center justify-center transition-transform duration-200 hover:scale-105 active:scale-95 ${ticketFocusClass}`}
				>
					<Image
						src={navStarburst}
						alt=""
						aria-hidden="true"
						className="pointer-events-none h-full w-full select-none object-contain"
					/>
					<span
						className={`pointer-events-none absolute pt-[8px] font-geo text-[18px] leading-none text-white ${
							pathname === "/login" ? "underline" : ""
						}`}
					>
						{authLabel}
					</span>
				</Link>
			)}
		</>
	);

	const ctaBadge = (
		<Link
			href={ctaHref}
			onClick={closeMenu}
			className={`inline-flex shrink-0 rotate-[3.4deg] items-center justify-center rounded-[3.35px] bg-ih-green px-4 py-2 font-geo text-[20px] leading-none text-white drop-shadow-[0px_4px_2px_rgba(0,0,0,0.25)] transition-transform duration-200 hover:scale-105 active:scale-95 sm:px-[20px] sm:py-[8px] sm:text-[25px] ${ticketFocusClass}`}
		>
			<span className="whitespace-nowrap">{ctaLabel}</span>
		</Link>
	);

	const barcodeMark = (
		<div className="relative flex h-[48px] w-[54px] shrink-0 items-end sm:h-[56px] sm:w-[62px]">
			<Image
				src={barcodeNav}
				alt="IrvineHacks 2027 barcode"
				className="h-[34px] w-[46px] sm:h-[39px] sm:w-[52px]"
			/>
			<StickerText
				text="2027!"
				strokeWidth={6}
				className="absolute right-0 top-[5px] rotate-[10.1deg] font-inter text-[12px] font-semibold leading-none drop-shadow-[0px_2px_2px_rgba(0,0,0,0.25)] sm:top-[6px] sm:text-[14px]"
			/>
		</div>
	);

	return (
		<header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-start justify-between px-4 pt-4 sm:px-10 sm:pt-8 lg:px-14 lg:pt-10">
			<Link
				href="/"
				aria-label="IrvineHacks 2027 Home"
				className="pointer-events-auto transition-transform duration-200 hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ih-blue"
			>
				<Image
					src={ih27Logo}
					alt="IrvineHacks 2027 Logo"
					className="h-auto w-[68px] sm:w-[88px] lg:w-[100px]"
					priority
				/>
			</Link>

			{/* Desktop pill navbar (1:1 Figma layout) */}
			<nav
				aria-label="Primary navigation"
				className="pointer-events-auto hidden h-[88px] items-center rounded-[12px] border-[5px] border-white bg-coral px-[12px] py-[8px] drop-shadow-[0px_10px_5px_rgba(0,0,0,0.25)] xl:flex"
			>
				<div className="flex items-center gap-[20px]">
					<div className="flex items-center gap-[28px]">{tickets}</div>
					{ctaBadge}
					{barcodeMark}
				</div>
			</nav>

			{/* Compact mobile/tablet navbar (< xl) */}
			<div className="pointer-events-auto relative flex flex-col items-end gap-2 xl:hidden">
				<nav
					aria-label="Primary navigation"
					className="flex h-[68px] items-center gap-3 rounded-[12px] border-[4px] border-white bg-coral px-3 drop-shadow-[0px_10px_5px_rgba(0,0,0,0.25)] sm:h-[78px] sm:gap-4 sm:border-[5px] sm:px-4"
				>
					{ctaBadge}
					<button
						type="button"
						aria-expanded={menuOpen}
						aria-controls="mobile-nav-menu"
						aria-label={
							menuOpen ? "Close navigation menu" : "Open navigation menu"
						}
						onClick={() => setMenuOpen((prev) => !prev)}
						className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-[8px] bg-white/20 text-white transition-colors hover:bg-white/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
					>
						{menuOpen ? <X size={24} /> : <Menu size={24} />}
					</button>
					<div className="hidden sm:block">{barcodeMark}</div>
				</nav>

				{menuOpen && (
					<div
						id="mobile-nav-menu"
						className="flex w-[260px] flex-col items-center gap-4 rounded-[12px] border-[4px] border-white bg-coral p-5 drop-shadow-[0px_10px_8px_rgba(0,0,0,0.28)] sm:w-[300px]"
					>
						{tickets}
					</div>
				)}
			</div>
		</header>
	);
}
