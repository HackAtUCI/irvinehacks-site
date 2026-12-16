"use client";

import Link from "next/link";

import { Identity } from "@/lib/utils/getUserIdentity";
import BaseNavbar from "./BaseNavbar";

const NAV_LINK_STYLES =
	"whitespace-nowrap font-geo text-[16px] leading-none text-black underline-offset-4 transition-transform duration-200 hover:scale-105 hover:underline focus-visible:underline active:scale-95 sm:text-[20px]";

interface NavbarProps {
	identity: Identity;
	showAdmin: boolean;
}

export default function Navbar({ identity, showAdmin }: NavbarProps) {
	const { uid, status } = identity;

	const isLoggedIn = uid !== null;

	return (
		<BaseNavbar>
			{status !== null && (
				<Link href="/portal" className={NAV_LINK_STYLES}>
					Portal
				</Link>
			)}
			{showAdmin && (
				<Link
					href="/admin/dashboard"
					prefetch={false}
					className={NAV_LINK_STYLES}
				>
					Admin
				</Link>
			)}
			{isLoggedIn ? (
				<a href="/logout" className={NAV_LINK_STYLES}>
					Log Out
				</a>
			) : (
				<Link href="/login" prefetch={false} className={NAV_LINK_STYLES}>
					Log In
				</Link>
			)}
		</BaseNavbar>
	);
}
