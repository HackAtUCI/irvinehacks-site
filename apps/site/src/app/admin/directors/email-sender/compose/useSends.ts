import axios from "axios";
import useSWR from "swr";

import { SendStatus } from "./types";
import { SENDS_URL } from "./useSend";

const NONE: SendStatus[] = [];

const fetcher = async (url: string) =>
	(await axios.get<SendStatus[]>(url)).data;

/** Every email sent from Compose, newest first. */
function useSends() {
	const { data, error, isValidating, mutate } = useSWR<SendStatus[]>(
		SENDS_URL,
		fetcher,
	);
	return {
		sends: data ?? NONE,
		loading: !data && !error,
		error: !data && !!error,
		retrying: isValidating,
		retry: () => void mutate(),
	};
}

export default useSends;
