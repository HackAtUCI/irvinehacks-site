import axios from "axios";
import useSWR from "swr";

export interface DecisionCounts {
	accept_count: number | null;
	waitlist_count: number | null;
}

const fetcher = async (url: string) => {
	const res = await axios.get<DecisionCounts>(url);
	return res.data;
};

function useHackerDecisionCounts() {
	const { data, error, isLoading, mutate } = useSWR<DecisionCounts>(
		"/api/admin/get-decision-counts",
		fetcher,
	);

	return { counts: data, loading: isLoading, error, mutate };
}

export default useHackerDecisionCounts;
