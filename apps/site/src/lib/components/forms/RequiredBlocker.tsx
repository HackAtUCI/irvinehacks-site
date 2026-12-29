import RequiredMessage from "./RequiredMessage";

// An invisible input that is rendered while none of a group's checkboxes are
// checked, which stops the form from submitting. Needs a `relative` parent.
export default function RequiredBlocker() {
	return (
		<>
			<RequiredMessage />
			<input
				className="pointer-events-none absolute bottom-0 left-0 h-px w-px opacity-0"
				aria-label="Select at least one option"
				tabIndex={-1}
				required
			/>
		</>
	);
}
