import Composer from "./compose/Composer";
import useEmail from "./compose/useEmail";

function EmailWorkspace() {
	const email = useEmail();

	return <Composer email={email} />;
}

export default EmailWorkspace;
