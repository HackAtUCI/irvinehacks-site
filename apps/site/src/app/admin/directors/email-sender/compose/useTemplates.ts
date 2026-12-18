import axios from "axios";
import useSWR from "swr";

import { EmailContent, Template } from "./types";

const URL = "/api/director/compose/templates";
const NONE: Template[] = [];

const fetcher = async (url: string) => (await axios.get<Template[]>(url)).data;

const templateUrl = (id: string) => `${URL}/${encodeURIComponent(id)}`;

const hasStatus = (err: unknown, status: number) =>
	axios.isAxiosError(err) && err.response?.status === status;

/** The shared templates. Each change shows at once, then the list refreshes. */
function useTemplates() {
	const { data, error, isValidating, mutate } = useSWR<Template[]>(
		URL,
		fetcher,
	);

	const create = async (name: string, content: EmailContent) => {
		try {
			const res = await axios.post<Template>(URL, { name, ...content });
			void mutate((list) => list && [...list, res.data]);
			return res.data;
		} catch (err) {
			// The name may belong to a template this list doesn't have yet.
			if (hasStatus(err, 409)) void mutate();
			throw err;
		}
	};

	const replace = async (id: string, content: EmailContent) => {
		try {
			const res = await axios.put<Template>(templateUrl(id), content);
			void mutate((list) => list?.map((t) => (t.id === id ? res.data : t)));
			return res.data;
		} catch (err) {
			if (hasStatus(err, 404)) void mutate();
			throw err;
		}
	};

	const remove = async (id: string) => {
		try {
			await axios.delete(templateUrl(id));
		} catch (err) {
			// Another director already deleted it, which is what was asked for.
			if (!hasStatus(err, 404)) throw err;
		}
		void mutate((list) => list?.filter((t) => t.id !== id));
	};

	return {
		templates: data ?? NONE,
		loading: !data && !error,
		error: !data && !!error,
		retrying: isValidating,
		retry: () => void mutate(),
		create,
		replace,
		remove,
	};
}

export default useTemplates;
