import { PropsWithChildren } from "react";

import styles from "./BaseForm.module.scss";

export default function SectionHeader({ children }: PropsWithChildren) {
	return <h2 className={styles.sectionBar}>{children}</h2>;
}
