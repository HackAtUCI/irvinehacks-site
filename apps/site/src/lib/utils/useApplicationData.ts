import axios from "axios";
import useSWR from "swr";

interface PortalApplicationData {
	character_head_index?: number | null;
	character_body_index?: number | null;
	character_feet_index?: number | null;
	character_companion_index?: number | null;
	slurpee_cup_size?: string | null;
	slurpee_flavor?: string | null;
	slurpee_toppings?: string[] | null;
	slurpee_straws?: number | null;
	slurpee_name?: string | null;
}

export interface ApplicationData {
	application_data: PortalApplicationData | null;
}

const fetcher = async (url: string) => {
	const res = await axios.get<ApplicationData>(url);
	return res.data;
};

function useApplicationData() {
	const { data } = useSWR<ApplicationData>("/api/user/application", fetcher);

	return data;
}

export default useApplicationData;
