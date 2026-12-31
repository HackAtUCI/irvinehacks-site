import { ReactNode } from "react";

import { hasAdminRole } from "@/lib/admin/authorization";
import getUserIdentity from "@/lib/utils/getUserIdentity";
import heroFried from "@/assets/backgrounds/hero-fried.png";

// TODO: include separate portals for Mentors and Volunteers
interface PortalLayoutProps {
	admin: ReactNode;
	applicant: ReactNode;
}

async function PortalLayout({ admin, applicant }: PortalLayoutProps) {
	const { roles } = await getUserIdentity();
	const isAdmin = hasAdminRole(roles);

	if (!isAdmin) {
		return (
			<section className="relative flex min-h-screen w-full flex-col items-center overflow-x-clip bg-[#537fcd]">
				{applicant}
			</section>
		);
	}

	return (
		<section
			className="relative flex min-h-screen w-full flex-col items-center bg-cover bg-center bg-no-repeat"
			style={{ backgroundImage: `url(${heroFried.src})` }}
		>
			<div className="absolute inset-0 backdrop-blur-[4px]" />
			<div className="relative z-10 mt-20 md:mb-10 md:mt-36">
				<h1
					className="font-display text-center text-3xl font-bold text-[var(--color-yellow)] sm:text-5xl md:text-7xl"
					style={{ textShadow: "0px 0px 25px rgba(229, 242, 0, 1)" }}
				>
					Portal
				</h1>
			</div>
			<div className="relative z-10">{admin}</div>
		</section>
	);
}

export default PortalLayout;
