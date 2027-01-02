import Container from "@cloudscape-design/components/container";
import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";

import useParticipants from "@/lib/admin/useParticipants";
import { ParticipantRole } from "@/lib/userRecord";

dayjs.extend(utc);
dayjs.extend(timezone);

const EVENT_TIMEZONE = "America/Los_Angeles";
const EVENT_START = dayjs.tz("2027-02-12 00:00:00", EVENT_TIMEZONE);
const EVENT_END = dayjs.tz("2027-02-14 23:59:59", EVENT_TIMEZONE);

function isDuringEvent(date: dayjs.Dayjs) {
	return !date.isBefore(EVENT_START) && !date.isAfter(EVENT_END);
}

function HackerCount() {
	const { participants, loading } = useParticipants();
	const now = dayjs().tz(EVENT_TIMEZONE);

	if (!isDuringEvent(now)) {
		return null;
	}

	const checkedIn = participants
		.filter((participant) => participant.roles.includes(ParticipantRole.Hacker))
		.filter((participant) =>
			participant.checkins.some(([datetime]) =>
				isDuringEvent(dayjs(datetime).tz(EVENT_TIMEZONE)),
			),
		);

	if (loading) {
		return <Container>Checked-in hackers: -</Container>;
	}

	return <Container>Checked-in hackers: {checkedIn.length}</Container>;
}

export default HackerCount;
