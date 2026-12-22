import { cache } from "react";

import { ACTIVE_ADMIN_HACKATHON } from "@/lib/admin/activeHackathon";
import { hasAdminRole } from "@/lib/admin/authorization";
import api from "@/lib/utils/api";
import getUserIdentity, { Identity } from "@/lib/utils/getUserIdentity";

async function canAccessAdmin(): Promise<boolean> {
	const { uid, roles } = await getUserIdentity();

	if (uid === null) {
		return false;
	}
	if (hasAdminRole(roles)) {
		return true;
	}

	// Roles are stored per hackathon, and the `hackathon` cookie may be missing or
	// stale, so also check the active hackathon.
	try {
		const identity = await api.get<Identity>("/user/me", {
			headers: { "X-Hackathon-Name": ACTIVE_ADMIN_HACKATHON },
		});
		return hasAdminRole(identity.data.roles);
	} catch (err) {
		console.error("[canAccessAdmin]", err instanceof Error ? err.message : err);
		return false;
	}
}

export default cache(canAccessAdmin);
