import { Extension } from "@tiptap/react";
import { PluginKey } from "@tiptap/pm/state";
import Suggestion, {
	SuggestionKeyDownProps,
	SuggestionProps,
} from "@tiptap/suggestion";

export type EmojiMatch = { emoji: string; shortcode: string };

export interface EmojiMenuHandlers {
	update: (props: SuggestionProps<EmojiMatch, EmojiMatch>) => void;
	keyDown: (props: SuggestionKeyDownProps) => boolean;
	exit: () => void;
}

const MIN_QUERY = 2;
const MAX_RESULTS = 8;

type Entry = { emoji: string; shortcodes: string[]; tags: string[] };
let entries: Promise<Entry[]> | null = null;

function loadEntries(): Promise<Entry[]> {
	entries ??= import("@tiptap/extension-emoji").then(({ gitHubEmojis }) =>
		gitHubEmojis.flatMap(({ emoji, shortcodes, tags }) =>
			emoji ? [{ emoji, shortcodes, tags }] : [],
		),
	);
	return entries;
}

export async function findEmojis(query: string): Promise<EmojiMatch[]> {
	const q = query.toLowerCase();
	if (q.length < MIN_QUERY) return [];
	const list = await loadEntries();
	const starts: EmojiMatch[] = [];
	const contains: EmojiMatch[] = [];
	for (const { emoji, shortcodes, tags } of list) {
		const code = shortcodes.find((s) => s.startsWith(q));
		if (code) {
			starts.push({ emoji, shortcode: code });
		} else if (contains.length < MAX_RESULTS) {
			const match =
				shortcodes.find((s) => s.includes(q)) ??
				(tags.some((t) => t.startsWith(q)) ? shortcodes[0] : undefined);
			if (match) contains.push({ emoji, shortcode: match });
		}
	}
	starts.sort((a, b) => a.shortcode.length - b.shortcode.length);
	return [...starts, ...contains].slice(0, MAX_RESULTS);
}

const EmojiSuggest = Extension.create<{
	// A function, because TipTap copies plain objects in options.
	getHandlers: () => EmojiMenuHandlers | null;
}>({
	name: "emojiSuggest",
	priority: 1000,

	addOptions() {
		return { getHandlers: () => null };
	},

	addProseMirrorPlugins() {
		const { getHandlers } = this.options;
		return [
			Suggestion<EmojiMatch, EmojiMatch>({
				editor: this.editor,
				pluginKey: new PluginKey("emojiSuggest"),
				char: ":",
				items: ({ query }) => findEmojis(query),
				command: ({ editor, range, props }) => {
					editor.chain().focus().insertContentAt(range, props.emoji).run();
				},
				render: () => ({
					onStart: (props) => getHandlers()?.update(props),
					onUpdate: (props) => getHandlers()?.update(props),
					onKeyDown: (props) => getHandlers()?.keyDown(props) ?? false,
					onExit: () => getHandlers()?.exit(),
				}),
			}),
		];
	},
});

export default EmojiSuggest;
