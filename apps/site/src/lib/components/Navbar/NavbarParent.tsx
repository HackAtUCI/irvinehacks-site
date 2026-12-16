import canAccessAdmin from "@/lib/admin/canAccessAdmin";
import getUserIdentity from "@/lib/utils/getUserIdentity";
import Navbar from "./Navbar";

export default async function NavbarParent() {
	const identity = await getUserIdentity();
	const showAdmin = await canAccessAdmin();

	return <Navbar identity={identity} showAdmin={showAdmin} />;
}
