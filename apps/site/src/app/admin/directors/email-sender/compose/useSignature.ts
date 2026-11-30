import axios from "axios";
import useSWR from "swr";

const fetcher = async (url: string) =>
	(await axios.get<{ lines: string[] }>(url)).data.lines;

/** The hackathon's sign-off lines, as the server appends them. */
function useSignature(): string[] {
	const { data } = useSWR("/api/director/compose/signature", fetcher);
	return data ?? [];
}

export default useSignature;
