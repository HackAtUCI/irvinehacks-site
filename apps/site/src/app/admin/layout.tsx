import { PropsWithChildren } from "react";

import { redirect } from "next/navigation";
import { Metadata } from "next/types";

import "@cloudscape-design/global-styles/index.css";

import canAccessAdmin from "@/lib/admin/canAccessAdmin";
import getUserIdentity from "@/lib/utils/getUserIdentity";

import AdminLayout from "./layout/AdminLayout";

export const metadata: Metadata = {
	title: "Admin | IrvineHacks 2026",
};

export default async function Layout({ children }: PropsWithChildren) {
	const { uid } = await getUserIdentity();

	if (uid === null) {
		redirect("/login");
	}
	if (!(await canAccessAdmin())) {
		redirect("/unauthorized");
	}

	return <AdminLayout>{children}</AdminLayout>;
}
