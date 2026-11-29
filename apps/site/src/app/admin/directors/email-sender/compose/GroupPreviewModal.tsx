import Box from "@cloudscape-design/components/box";
import Modal from "@cloudscape-design/components/modal";
import Table from "@cloudscape-design/components/table";

import { GroupPreview } from "./types";

interface GroupPreviewModalProps {
	preview: GroupPreview | null;
	onDismiss: () => void;
}

function GroupPreviewModal({ preview, onDismiss }: GroupPreviewModalProps) {
	return (
		<Modal
			visible={preview !== null}
			onDismiss={onDismiss}
			header={preview ? `${preview.label} · ${preview.count}` : "Group"}
			size="large"
		>
			<Table
				variant="embedded"
				items={preview?.people ?? []}
				columnDefinitions={[
					{ id: "name", header: "Name", cell: (p) => p.name || "-" },
					{ id: "email", header: "Email", cell: (p) => p.email },
				]}
				empty={<Box textAlign="center">No recipients</Box>}
			/>
		</Modal>
	);
}

export default GroupPreviewModal;
