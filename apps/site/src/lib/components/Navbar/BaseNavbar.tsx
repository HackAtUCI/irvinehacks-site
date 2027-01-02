"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PropsWithChildren, useEffect, useState } from "react";
import clsx from "clsx";
import { Menu, X } from "lucide-react";

import ih27Logo from "@/assets/coming-soon/ih27-logo.svg";
import barcodeNav from "@/assets/coming-soon/barcode-nav.svg";
import navHome from "@/assets/navbar/nav-home.svg";
// TODO: Re-enable Schedule, Resources, and Report Incidents icons when their links are restored.
// import navSchedule from "@/assets/navbar/nav-schedule.svg";
// import navResources from "@/assets/navbar/nav-resources.svg";
// import navReportIncidents from "@/assets/navbar/nav-report-incidents.svg";
import navLogin from "@/assets/navbar/nav-login.svg";
import navApplyNow from "@/assets/navbar/nav-apply-now.svg";
import navStarburst from "@/assets/navbar/nav-starburst.svg";
import navGreenOval from "@/assets/navbar/nav-green-oval.svg";
import StickerText from "@/lib/components/StickerText";

export interface BaseNavbarProps extends PropsWithChildren {
	isLoggedIn?: boolean;
	hasApplication?: boolean;
	isAdmin?: boolean;
}

// The navbar scrolls away on these so it does not cover the questions
const APPLICATION_PATHS = ["/apply", "/mentor", "/volunteer"];

const ticketFocusClass =
	"focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white rounded-sm";

export default function BaseNavbar({
	isLoggedIn = false,
	hasApplication = false,
	isAdmin = false,
}: BaseNavbarProps) {
	const [menuOpen, setMenuOpen] = useState(false);
	const isApplication = APPLICATION_PATHS.includes(usePathname());

	useEffect(() => {
		if (!menuOpen) return;
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape") setMenuOpen(false);
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [menuOpen]);

	const closeMenu = () => setMenuOpen(false);

	const tickets = (
		<>
			{/* 1. Home yellow price tag */}
			<Link
				href="/"
				onClick={closeMenu}
				aria-label="Home"
				className={`inline-flex w-[89px] shrink-0 items-center justify-center transition-transform duration-200 hover:scale-105 active:scale-95 ${ticketFocusClass}`}
			>
				<Image
					src={navHome}
					alt="home"
					className="pointer-events-none h-auto w-full select-none object-contain"
				/>
			</Link>

			{/* TODO: Re-enable Schedule in navbar once schedule is released. */}
			{/* 2. Schedule green/white oval */}
			{/* <Link
				href="/schedule"
				onClick={closeMenu}
				aria-label="Schedule"
				className={`inline-flex w-[99px] shrink-0 items-center justify-center transition-transform duration-200 hover:scale-105 active:scale-95 ${ticketFocusClass}`}
			>
				<Image
					src={navSchedule}
					alt="schedule"
					className="pointer-events-none h-auto w-full select-none object-contain"
				/>
			</Link> */}

			{/* TODO: Re-enable Resources in navbar once the resources page is ready. */}
			{/* 3. Resources white notched receipt */}
			{/* <Link
				href="/resources"
				onClick={closeMenu}
				aria-label="Resources"
				className={`inline-flex w-[96px] shrink-0 items-center justify-center transition-transform duration-200 hover:scale-105 active:scale-95 ${ticketFocusClass}`}
			>
				<Image
					src={navResources}
					alt="resources"
					className="pointer-events-none h-auto w-full select-none object-contain"
				/>
			</Link> */}

			{/* TODO: Keep Report Incidents hidden until the hackathon starts. */}
			{/* 4. Report incidents serrated cream ticket */}
			{/* <a
				href="/incident"
				onClick={closeMenu}
				aria-label="Report incidents"
				className={`inline-flex w-[146px] shrink-0 items-center justify-center transition-transform duration-200 hover:scale-105 active:scale-95 ${ticketFocusClass}`}
			>
				<Image
					src={navReportIncidents}
					alt="report incidents"
					className="pointer-events-none h-auto w-full select-none object-contain"
				/>
			</a> */}

			{/* 5. Login / Logout blue starburst */}
			{isLoggedIn ? (
				<a
					href="/logout"
					onClick={closeMenu}
					aria-label="Logout"
					className={`relative inline-flex h-[70px] w-[74px] shrink-0 items-center justify-center transition-transform duration-200 hover:scale-105 active:scale-95 ${ticketFocusClass}`}
				>
					<Image
						src={navStarburst}
						alt=""
						aria-hidden="true"
						className="pointer-events-none h-full w-full select-none object-contain"
					/>
					<span className="pointer-events-none absolute top-[38%] font-geo text-[16px] leading-none text-white">
						logout
					</span>
				</a>
			) : (
				<Link
					href="/login"
					onClick={closeMenu}
					aria-label="Login"
					className={`inline-flex w-[74px] shrink-0 items-center justify-center transition-transform duration-200 hover:scale-105 active:scale-95 ${ticketFocusClass}`}
				>
					<Image
						src={navLogin}
						alt="login"
						className="pointer-events-none h-auto w-full select-none object-contain"
					/>
				</Link>
			)}

			{/* 6. Admin green/white oval (only for Organizer / Director roles) */}
			{isAdmin && (
				<Link
					href="/admin/dashboard"
					onClick={closeMenu}
					aria-label="Admin"
					className={`relative inline-flex w-[99px] shrink-0 items-center justify-center transition-transform duration-200 hover:scale-105 active:scale-95 ${ticketFocusClass}`}
				>
					<Image
						src={navGreenOval}
						alt=""
						aria-hidden="true"
						className="pointer-events-none h-auto w-full select-none object-contain"
					/>
					<span className="pointer-events-none absolute top-[46%] font-geo text-[17px] leading-none text-black">
						admin
					</span>
				</Link>
			)}
		</>
	);

	const ctaBadge = hasApplication ? (
		<Link
			href="/portal"
			onClick={closeMenu}
			className={`inline-flex shrink-0 rotate-[3.4deg] items-center justify-center rounded-[3.35px] bg-ih-green px-5 py-2 font-geo text-[24px] leading-none text-white drop-shadow-[0px_4px_2px_rgba(0,0,0,0.25)] transition-transform duration-200 hover:scale-105 active:scale-95 ${ticketFocusClass}`}
		>
			<span className="whitespace-nowrap">Portal</span>
		</Link>
	) : (
		<Link
			href="/applications"
			onClick={closeMenu}
			aria-label="Apply Now!"
			className={`inline-flex w-[144px] shrink-0 items-center justify-center transition-transform duration-200 hover:scale-105 active:scale-95 sm:w-[164px] ${ticketFocusClass}`}
		>
			<Image
				src={navApplyNow}
				alt="Apply Now!"
				className="pointer-events-none h-auto w-full select-none object-contain"
			/>
		</Link>
	);

	const barcodeMark = (
		<div className="relative mb-[2px] flex h-[46px] w-[54px] shrink-0 items-end sm:h-[50px] sm:w-[62px]">
			<Image
				src={barcodeNav}
				alt="IrvineHacks 2027 barcode"
				className="h-[34px] w-[46px] sm:h-[39px] sm:w-[52px]"
			/>
			<StickerText
				text="2027!"
				strokeWidth={6}
				className="absolute right-0 top-[2px] rotate-[10.1deg] font-inter text-[12px] font-semibold leading-none drop-shadow-[0px_2px_2px_rgba(0,0,0,0.25)] sm:top-[2px] sm:text-[14px]"
			/>
		</div>
	);

	return (
		<header
			className={clsx(
				"pointer-events-none inset-x-0 top-0 z-50 flex items-start justify-between px-4 pt-4 sm:px-10 sm:pt-7 lg:px-12 lg:pt-6 2xl:px-14 2xl:pt-10",
				isApplication ? "absolute" : "fixed",
			)}
		>
			<Link
				href="/"
				aria-label="IrvineHacks 2027 Home"
				className="pointer-events-auto transition-transform duration-200 hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ih-blue"
			>
				<Image
					src={ih27Logo}
					alt="IrvineHacks 2027 Logo"
					className="h-auto w-[64px] sm:w-[78px] lg:w-[82px] 2xl:w-[100px]"
					priority
				/>
			</Link>

			{/* Desktop pill navbar (slightly scaled down on laptops, full Figma size on 2xl+) */}
			<nav
				aria-label="Primary navigation"
				className="pointer-events-auto hidden h-[88px] items-center rounded-[12px] border-[5px] border-white bg-coral px-[12px] drop-shadow-[0px_10px_5px_rgba(0,0,0,0.25)] xl:flex xl:origin-top-right xl:scale-[0.82] 2xl:scale-100"
			>
				<div className="flex items-center gap-[16px]">
					<div className="flex items-center gap-[22px]">{tickets}</div>
					{ctaBadge}
					{barcodeMark}
				</div>
			</nav>

			{/* Compact mobile/tablet navbar (< xl): hamburger button + right slide-in drawer */}
			<div className="pointer-events-auto xl:hidden">
				<button
					type="button"
					aria-expanded={menuOpen}
					aria-controls="mobile-nav-menu"
					aria-label={
						menuOpen ? "Close navigation menu" : "Open navigation menu"
					}
					onClick={() => setMenuOpen((prev) => !prev)}
					className="inline-flex h-[52px] w-[52px] items-center justify-center rounded-[12px] border-[4px] border-white bg-coral text-white drop-shadow-[0px_6px_6px_rgba(0,0,0,0.25)] transition-transform duration-200 hover:scale-105 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
				>
					{menuOpen ? <X size={26} /> : <Menu size={26} />}
				</button>

				{menuOpen && (
					<>
						{/* Backdrop */}
						<div
							aria-hidden="true"
							onClick={closeMenu}
							className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px]"
						/>

						{/* Slide-in right drawer */}
						<aside
							id="mobile-nav-menu"
							aria-label="Mobile navigation"
							className="fixed inset-y-0 right-0 z-50 flex w-[210px] max-w-[75vw] flex-col items-center gap-6 overflow-y-auto border-l-[5px] border-white bg-coral px-4 py-6 drop-shadow-[-8px_0_18px_rgba(0,0,0,0.3)] sm:w-[230px]"
						>
							<div className="flex w-full items-center justify-end">
								<button
									type="button"
									aria-label="Close navigation menu"
									onClick={closeMenu}
									className="inline-flex h-[42px] w-[42px] items-center justify-center rounded-[8px] bg-white/20 text-white transition-colors hover:bg-white/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
								>
									<X size={24} />
								</button>
							</div>

							<div className="flex w-full flex-col items-center gap-5 pt-2">
								{tickets}
								{ctaBadge}
							</div>
						</aside>
					</>
				)}
			</div>
		</header>
	);
}
