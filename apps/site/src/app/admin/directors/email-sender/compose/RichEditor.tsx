import {
	CSSProperties,
	KeyboardEvent,
	ReactNode,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import {
	Editor,
	EditorContent,
	Extension,
	Extensions,
	Node,
	useEditor,
} from "@tiptap/react";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { Fragment, Node as PMNode, Slice } from "@tiptap/pm/model";
import StarterKit from "@tiptap/starter-kit";
import {
	Bold,
	ChevronDown,
	Italic,
	Link as LinkIcon,
	List,
	ListOrdered,
} from "lucide-react";
import clsx from "clsx";

import EmojiMenu from "./EmojiMenu";
import EmojiSuggest, { EmojiMatch, EmojiMenuHandlers } from "./EmojiSuggest";
import FieldChip, { FIELD_CHIP_NODE } from "./FieldChip";
import InsertFieldMenu from "./InsertFieldMenu";
import styles from "./composer.module.scss";
import { FieldKey } from "./types";

/** Matches the width of .linkPopover in composer.module.scss. */
const LINK_POPOVER_WIDTH = 480;

interface RichEditorProps {
	value: string;
	onChange: (html: string) => void;
	/** The editor's own version of HTML set from outside. Not an edit. */
	onLoaded?: (html: string) => void;
	toolbarExtra?: ReactNode;
	singleLine?: boolean;
	ariaLabel: string;
	placeholder?: string;
	onFocusEditor?: (editor: Editor) => void;
	getInsertTarget?: () => Editor | null;
}

type MenuState = { mode: "button" | "brace"; style: CSSProperties } | null;

const MENU_WIDTH = 300;
const EMOJI_MENU_WIDTH = 260;

type EmojiMenuState = {
	items: EmojiMatch[];
	active: number;
	style: CSSProperties;
	pick: (item: EmojiMatch) => void;
};

const SingleLineDocument = Node.create({
	name: "doc",
	topNode: true,
	content: "paragraph",
});

const NoEnter = Extension.create({
	name: "noEnter",
	addKeyboardShortcuts() {
		return {
			Enter: () => true,
			"Shift-Enter": () => true,
			"Mod-Enter": () => true,
		};
	},
});

function buildExtensions(
	singleLine: boolean,
	placeholder: string,
	emojiHandlers: { current: EmojiMenuHandlers | null },
): Extensions {
	const emoji = EmojiSuggest.configure({
		getHandlers: () => emojiHandlers.current,
	});
	if (singleLine) {
		return [
			emoji,
			SingleLineDocument,
			StarterKit.configure({
				document: false,
				blockquote: false,
				bulletList: false,
				orderedList: false,
				listItem: false,
				heading: false,
				codeBlock: false,
				horizontalRule: false,
				hardBreak: false,
				code: false,
				bold: false,
				italic: false,
				strike: false,
			}),
			NoEnter,
			FieldChip,
			Placeholder.configure({ placeholder }),
		];
	}
	return [
		emoji,
		StarterKit.configure({
			heading: false,
			codeBlock: false,
			code: false,
			horizontalRule: false,
		}),
		Link.configure({ openOnClick: false, autolink: true }),
		FieldChip,
		Placeholder.configure({ placeholder }),
	];
}

// Google docs <br> fix
function cleanPastedHtml(html: string): string {
	const doc = new DOMParser().parseFromString(html, "text/html");
	doc.querySelectorAll("br").forEach((br) => {
		if (
			!br.parentElement?.closest("p, li, h1, h2, h3, h4, h5, h6, blockquote")
		) {
			br.remove();
		}
	});
	doc.querySelectorAll("p").forEach((p) => {
		if (!p.textContent?.trim() && !p.querySelector("[data-field]")) p.remove();
	});
	return doc.body.innerHTML;
}

function normalizeHref(raw: string): string {
	const href = raw.trim();
	if (/^(https?:|mailto:)/i.test(href)) return href;
	if (/^[^\s@/]+@[^\s@/]+$/.test(href)) return `mailto:${href}`;
	return `https://${href}`;
}

function RichEditor({
	value,
	onChange,
	onLoaded,
	toolbarExtra,
	singleLine = false,
	ariaLabel,
	placeholder = "",
	onFocusEditor,
	getInsertTarget,
}: RichEditorProps) {
	const wrapRef = useRef<HTMLDivElement>(null);
	const insertButtonRef = useRef<HTMLButtonElement>(null);
	const toolbarRef = useRef<HTMLDivElement>(null);
	const linkButtonRef = useRef<HTMLButtonElement>(null);
	const [menu, setMenu] = useState<MenuState>(null);
	const [link, setLink] = useState<{
		href: string;
		top: number;
		left: number;
	} | null>(null);
	const onChangeRef = useRef(onChange);
	onChangeRef.current = onChange;
	const onLoadedRef = useRef(onLoaded);
	onLoadedRef.current = onLoaded;
	const onFocusRef = useRef(onFocusEditor);
	onFocusRef.current = onFocusEditor;
	const lastEmitted = useRef(value);
	const openBraceMenuRef = useRef<() => void>(() => undefined);
	const [emojiMenu, setEmojiMenu] = useState<EmojiMenuState | null>(null);
	const emojiMenuRef = useRef(emojiMenu);
	emojiMenuRef.current = emojiMenu;
	const emojiHandlers = useRef<EmojiMenuHandlers | null>(null);
	const emojiDismissedAt = useRef<number | null>(null);

	const extensions = useMemo(
		() => buildExtensions(singleLine, placeholder, emojiHandlers),
		[singleLine, placeholder],
	);

	const editor = useEditor(
		{
			immediatelyRender: false,
			extensions,
			content: value,
			editorProps: {
				attributes: {
					class: clsx(
						styles.editorContent,
						singleLine ? styles.editorSingle : styles.editorBody,
					),
					role: "textbox",
					"aria-label": ariaLabel,
					"aria-multiline": singleLine ? "false" : "true",
				},
				handleTextInput: (_view, _from, _to, text) => {
					if (text !== "{") return false;
					openBraceMenuRef.current();
					return true;
				},
				transformPastedHTML: cleanPastedHtml,
				transformPasted: (slice, view) => {
					if (!singleLine) return slice;
					const parts: PMNode[] = [];
					slice.content.descendants((node) => {
						if (node.isTextblock) {
							if (parts.length) parts.push(view.state.schema.text(" "));
							return true;
						}
						if (node.isText || node.type.name === FIELD_CHIP_NODE) {
							parts.push(node.mark([]));
						}
						return !node.isInline;
					});
					return new Slice(Fragment.fromArray(parts), 0, 0);
				},
			},
			onUpdate: ({ editor: current }) => {
				const html = current.isEmpty ? "" : current.getHTML();
				lastEmitted.current = html;
				onChangeRef.current(html);
			},
			onFocus: ({ editor: current }) => onFocusRef.current?.(current),
		},
		[extensions],
	);

	useEffect(() => {
		if (!editor || value === lastEmitted.current) return;
		editor.commands.setContent(value, false);
		const html = editor.isEmpty ? "" : editor.getHTML();
		lastEmitted.current = html;
		setLink(null);
		if (html !== value) onLoadedRef.current?.(html);
	}, [editor, value]);

	emojiHandlers.current = {
		update: ({ items, range, clientRect, command }) => {
			const wrap = wrapRef.current;
			const caret = clientRect?.();
			if (
				!wrap ||
				!caret ||
				items.length === 0 ||
				emojiDismissedAt.current === range.from
			) {
				setEmojiMenu(null);
				return;
			}
			const box = wrap.getBoundingClientRect();
			const left = Math.max(
				8,
				Math.min(caret.left - box.left, box.width - EMOJI_MENU_WIDTH - 8),
			);
			setEmojiMenu((current) => ({
				items,
				active: current ? Math.min(current.active, items.length - 1) : 0,
				style: {
					top: caret.bottom - box.top + 6,
					left,
					width: EMOJI_MENU_WIDTH,
				},
				pick: command,
			}));
		},
		keyDown: ({ event, range }) => {
			const current = emojiMenuRef.current;
			if (!current) return false;
			const count = current.items.length;
			const move = (active: number) =>
				setEmojiMenu({ ...current, active: (active + count) % count });
			switch (event.key) {
				case "ArrowDown":
					move(current.active + 1);
					return true;
				case "ArrowUp":
					move(current.active - 1);
					return true;
				case "Enter":
				case "Tab":
					current.pick(current.items[current.active]);
					return true;
				case "Escape":
					emojiDismissedAt.current = range.from;
					setEmojiMenu(null);
					return true;
				default:
					return false;
			}
		},
		exit: () => {
			emojiDismissedAt.current = null;
			setEmojiMenu(null);
		},
	};

	openBraceMenuRef.current = () => {
		const wrap = wrapRef.current;
		if (!editor || !wrap) return;
		const caret = editor.view.coordsAtPos(editor.state.selection.from);
		const box = wrap.getBoundingClientRect();
		const left = Math.max(
			8,
			Math.min(caret.left - box.left, box.width - MENU_WIDTH - 8),
		);
		setMenu({
			mode: "brace",
			style: { top: caret.bottom - box.top + 6, left },
		});
	};

	const openButtonMenu = () => {
		const button = insertButtonRef.current;
		if (!button) return;
		setMenu((current) =>
			current
				? null
				: {
						mode: "button",
						style: {
							top: button.offsetTop + button.offsetHeight + 6,
							right: 16,
						},
				  },
		);
	};

	const insertField = (field: FieldKey) => {
		const target =
			menu?.mode === "brace" ? editor : getInsertTarget?.() ?? editor;
		setMenu(null);
		target
			?.chain()
			.focus()
			.insertContent({ type: FIELD_CHIP_NODE, attrs: { field } })
			.run();
	};

	const dismissMenu = () => {
		const focusWasInMenu =
			document.activeElement?.getAttribute("role") === "listbox";
		if (menu?.mode === "brace" && editor) {
			editor.commands.insertContent("{");
			if (focusWasInMenu) editor.commands.focus();
		} else if (focusWasInMenu) {
			insertButtonRef.current?.focus();
		}
		setMenu(null);
	};

	const openLink = () => {
		if (!editor) return;
		const button = linkButtonRef.current;
		const toolbar = toolbarRef.current;
		// Keep the popover's right edge inside the editor on narrow screens.
		const space = toolbar?.offsetParent?.clientWidth ?? LINK_POPOVER_WIDTH;
		const width = Math.min(LINK_POPOVER_WIDTH, space - 32);
		const maxLeft = Math.max(16, space - width - 16);
		setLink({
			href: editor.getAttributes("link").href ?? "",
			top: toolbar ? toolbar.offsetTop + toolbar.offsetHeight + 3 : 52,
			left: Math.min(button?.offsetLeft ?? 16, maxLeft),
		});
	};

	const applyLink = (raw: string) => {
		setLink(null);
		if (!editor) return;
		if (!raw.trim()) {
			editor.chain().focus().extendMarkRange("link").unsetLink().run();
			return;
		}
		const href = normalizeHref(raw);
		if (editor.state.selection.empty && !editor.isActive("link")) {
			editor
				.chain()
				.focus()
				.insertContent({
					type: "text",
					text: raw.trim(),
					marks: [{ type: "link", attrs: { href } }],
				})
				.run();
			return;
		}
		editor.chain().focus().extendMarkRange("link").setLink({ href }).run();
	};

	const tool = (
		label: string,
		icon: React.ReactNode,
		active: boolean,
		run: () => void,
		ref?: React.Ref<HTMLButtonElement>,
	) => (
		<button
			ref={ref}
			type="button"
			className={clsx(styles.toolButton, active && styles.toolButtonActive)}
			aria-label={label}
			title={label}
			aria-pressed={active}
			disabled={!editor}
			onMouseDown={(event) => event.preventDefault()}
			onClick={run}
		>
			{icon}
		</button>
	);

	return (
		<div
			ref={wrapRef}
			className={singleLine ? styles.editorWrapSingle : styles.editorWrapBody}
		>
			{!singleLine && (
				<div
					ref={toolbarRef}
					className={styles.toolbar}
					role="toolbar"
					aria-label="Formatting"
				>
					{tool(
						"Bold",
						<Bold size={18} aria-hidden />,
						!!editor?.isActive("bold"),
						() => editor?.chain().focus().toggleBold().run(),
					)}
					{tool(
						"Italic",
						<Italic size={18} aria-hidden />,
						!!editor?.isActive("italic"),
						() => editor?.chain().focus().toggleItalic().run(),
					)}
					<span className={styles.toolSep} aria-hidden />
					{tool(
						"Bulleted list",
						<List size={18} aria-hidden />,
						!!editor?.isActive("bulletList"),
						() => editor?.chain().focus().toggleBulletList().run(),
					)}
					{tool(
						"Numbered list",
						<ListOrdered size={18} aria-hidden />,
						!!editor?.isActive("orderedList"),
						() => editor?.chain().focus().toggleOrderedList().run(),
					)}
					{tool(
						"Link",
						<LinkIcon size={18} aria-hidden />,
						!!editor?.isActive("link"),
						openLink,
						linkButtonRef,
					)}
					<div className={styles.toolbarEnd}>
						{toolbarExtra}
						<button
							ref={insertButtonRef}
							type="button"
							className={styles.insertField}
							aria-haspopup="listbox"
							aria-expanded={menu?.mode === "button"}
							data-field-menu-trigger
							disabled={!editor}
							onMouseDown={(event) => event.preventDefault()}
							onClick={openButtonMenu}
						>
							<span className={styles.insertFieldBraces} aria-hidden>
								{"{ }"}
							</span>
							Insert field
							<ChevronDown size={14} aria-hidden />
						</button>
					</div>
				</div>
			)}
			<EditorContent editor={editor} className={styles.editorHost} />
			{menu && (
				<InsertFieldMenu
					style={{ ...menu.style, width: MENU_WIDTH }}
					onSelect={insertField}
					onDismiss={dismissMenu}
				/>
			)}
			{emojiMenu && (
				<EmojiMenu
					style={emojiMenu.style}
					items={emojiMenu.items}
					active={emojiMenu.active}
					onSelect={emojiMenu.pick}
					onHover={(active) =>
						setEmojiMenu((current) => current && { ...current, active })
					}
				/>
			)}
			{link && (
				<LinkPopover
					initial={link.href}
					top={link.top}
					left={link.left}
					onApply={applyLink}
					onCancel={() => {
						setLink(null);
						editor?.commands.focus();
					}}
				/>
			)}
		</div>
	);
}

interface LinkPopoverProps {
	initial: string;
	top: number;
	left: number;
	onApply: (href: string) => void;
	onCancel: () => void;
}

function LinkPopover({
	initial,
	top,
	left,
	onApply,
	onCancel,
}: LinkPopoverProps) {
	const [href, setHref] = useState(initial);
	const inputRef = useRef<HTMLInputElement>(null);

	useEffect(() => {
		inputRef.current?.select();
	}, []);

	const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
		if (event.key === "Enter") {
			event.preventDefault();
			onApply(href);
		} else if (event.key === "Escape") {
			event.preventDefault();
			onCancel();
		}
	};

	return (
		<div className={styles.linkPopover} style={{ top, left }}>
			<input
				ref={inputRef}
				className={styles.input}
				type="text"
				inputMode="url"
				aria-label="Link address"
				placeholder="https://irvinehacks.com"
				value={href}
				onChange={(event) => setHref(event.target.value)}
				onKeyDown={onKeyDown}
			/>
			<button
				type="button"
				className={styles.buttonPrimary}
				onClick={() => onApply(href)}
			>
				{initial ? "Update" : "Add link"}
			</button>
			{initial && (
				<button
					type="button"
					className={styles.buttonGhostDanger}
					onClick={() => onApply("")}
				>
					Remove
				</button>
			)}
			<button
				type="button"
				className={styles.buttonSecondary}
				onClick={onCancel}
			>
				Cancel
			</button>
		</div>
	);
}

export default RichEditor;
