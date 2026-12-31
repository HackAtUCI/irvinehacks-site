import { Metadata } from "next";

import RoleSelector from "@/lib/components/RoleSelector/RoleSelector";

export const metadata: Metadata = {
	title: "Apply | IrvineHacks 2027",
};

export default function ApplicationsPage() {
	return (
		<main className="flex min-h-screen w-full items-center justify-center bg-form-page px-6 pb-28 pt-36 sm:px-12 sm:pt-44">
			<RoleSelector />
		</main>
	);
}
