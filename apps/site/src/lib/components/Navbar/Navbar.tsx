"use client";

import { Identity } from "@/lib/utils/getUserIdentity";
import BaseNavbar from "./BaseNavbar";

interface NavbarProps {
	identity: Identity;
}

export default function Navbar({ identity }: NavbarProps) {
	const { uid, status } = identity;

	return (
		<BaseNavbar isLoggedIn={uid !== null} hasApplication={status !== null} />
	);
}
