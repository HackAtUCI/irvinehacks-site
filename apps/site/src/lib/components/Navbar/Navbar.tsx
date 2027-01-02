"use client";

import { hasAdminRole, isDirector } from "@/lib/admin/authorization";
import { Identity } from "@/lib/utils/getUserIdentity";
import BaseNavbar from "./BaseNavbar";

interface NavbarProps {
	identity: Identity;
}

export default function Navbar({ identity }: NavbarProps) {
	const { uid, status, roles } = identity;
	const isAdmin = hasAdminRole(roles) || isDirector(roles);

	return (
		<BaseNavbar
			isLoggedIn={uid !== null}
			hasApplication={status !== null}
			isAdmin={isAdmin}
		/>
	);
}
