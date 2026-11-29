import axios from "axios";
import useSWR from "swr";

import type {
	FilterOptions,
	RoleOption,
} from "@/app/admin/directors/email-sender/compose/types";

const rolesFetcher = async (url: string) =>
	(await axios.get<RoleOption[]>(url)).data;
const filtersFetcher = async (url: string) =>
	(await axios.get<FilterOptions>(url)).data;

function useComposeOptions() {
	const roles = useSWR<RoleOption[]>(
		"/api/director/compose/roles",
		rolesFetcher,
	);
	const filters = useSWR<FilterOptions>(
		"/api/director/compose/filters",
		filtersFetcher,
	);

	return {
		roles: roles.data ?? [],
		filters: filters.data ?? { statuses: [], decisions: [] },
		loading: roles.isLoading || filters.isLoading,
		error: roles.error ?? filters.error,
	};
}

export default useComposeOptions;
