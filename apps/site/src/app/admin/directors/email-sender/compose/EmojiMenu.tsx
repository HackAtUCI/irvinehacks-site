import { CSSProperties, useId } from "react";

import styles from "./composer.module.scss";
import { EmojiMatch } from "./EmojiSuggest";

interface EmojiMenuProps {
	style: CSSProperties;
	items: EmojiMatch[];
	active: number;
	onSelect: (item: EmojiMatch) => void;
	onHover: (index: number) => void;
}

function EmojiMenu({
	style,
	items,
	active,
	onSelect,
	onHover,
}: EmojiMenuProps) {
	const id = useId();
	return (
		<div
			className={styles.menu}
			style={style}
			role="listbox"
			aria-label="Emoji"
			aria-activedescendant={`${id}-${active}`}
		>
			{items.map((item, index) => (
				<div
					key={item.shortcode}
					id={`${id}-${index}`}
					role="option"
					aria-selected={index === active}
					className={styles.emojiItem}
					onMouseDown={(event) => event.preventDefault()}
					onMouseEnter={() => onHover(index)}
					onClick={() => onSelect(item)}
				>
					<span className={styles.emojiGlyph} aria-hidden>
						{item.emoji}
					</span>
					<span className={styles.emojiName}>:{item.shortcode}:</span>
				</div>
			))}
			<p className={styles.menuTip}>Enter to insert · Esc to close</p>
		</div>
	);
}

export default EmojiMenu;
