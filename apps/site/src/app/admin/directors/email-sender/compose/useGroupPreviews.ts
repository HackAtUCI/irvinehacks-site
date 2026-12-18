import axios from "axios";

import { useCallback, useEffect, useRef, useState } from "react";

import { GroupItem, GroupPreview, RecipientSpec, groupKey } from "./types";

function groupsIn(spec: RecipientSpec): Map<string, GroupItem> {
	const groups = new Map<string, GroupItem>();
	for (const item of [...spec.to, ...spec.cc, ...spec.bcc]) {
		if (item.type !== "address") groups.set(groupKey(item), item);
	}
	return groups;
}

/**
 * Counts and members for every group in the email. Loading an email looks its
 * groups up again, because who matches may have changed since the last time.
 */
function useGroupPreviews(spec: RecipientSpec, loadId = 0) {
	const [previews, setPreviews] = useState<Record<string, GroupPreview>>({});
	const [failed, setFailed] = useState<ReadonlySet<string>>(new Set());
	// Newest lookup per group, so an older response can't replace a newer one.
	const latest = useRef(new Map<string, number>());
	const lookups = useRef(0);
	const seenLoad = useRef(loadId);

	const startLookup = useCallback((key: string) => {
		lookups.current += 1;
		latest.current.set(key, lookups.current);
		setFailed((prev) => {
			if (!prev.has(key)) return prev;
			const next = new Set(prev);
			next.delete(key);
			return next;
		});
		return lookups.current;
	}, []);

	const request = useCallback(
		(key: string, group: GroupItem) => {
			const id = startLookup(key);
			axios
				.post<GroupPreview>("/api/director/compose/groups/preview", group)
				.then((res) => {
					if (latest.current.get(key) !== id) return;
					setPreviews((prev) => ({ ...prev, [key]: res.data }));
				})
				.catch(() => {
					if (latest.current.get(key) !== id) return;
					setFailed((prev) => new Set(prev).add(key));
				});
		},
		[startLookup],
	);

	useEffect(() => {
		const loaded = seenLoad.current !== loadId;
		seenLoad.current = loadId;
		groupsIn(spec).forEach((group, key) => {
			if (loaded || !latest.current.has(key)) request(key, group);
		});
	}, [spec, loadId, request]);

	/** Store a preview the group builder already fetched. */
	const onPreviewLoaded = useCallback(
		(key: string, preview: GroupPreview) => {
			startLookup(key);
			setPreviews((prev) => ({ ...prev, [key]: preview }));
		},
		[startLookup],
	);

	const failedGroups = Array.from(groupsIn(spec)).filter(([key]) =>
		failed.has(key),
	);

	return {
		previews,
		onPreviewLoaded,
		error: failedGroups.length > 0,
		retry: () => failedGroups.forEach(([key, group]) => request(key, group)),
	};
}

export default useGroupPreviews;
