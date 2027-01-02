import { useCallback, useMemo, useState } from "react";
import clsx from "clsx";

import { MultipleSelectSetContext } from "./MultipleSelectSetContext";
import RequiredAsterisk from "../RequiredAsterisk";
import RequiredBlocker from "../RequiredBlocker";
import styles from "../inputs.module.scss";

interface MultipleSelectSetProps {
	children: React.ReactNode;
	isRequired?: boolean;
	className?: string;
	labelText?: string;
}

export function MultipleSelectSet({
	children,
	isRequired,
	className,
	labelText,
}: MultipleSelectSetProps) {
	const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});

	const reportChecked = useCallback((id: string, checked: boolean) => {
		setCheckedMap((prev) => {
			if (prev[id] === checked) return prev;
			return { ...prev, [id]: checked };
		});
	}, []);

	const contextValue = useMemo(() => ({ reportChecked }), [reportChecked]);

	const anyChecked = Object.values(checkedMap).some(Boolean);

	return (
		<MultipleSelectSetContext.Provider value={contextValue}>
			<div className={clsx(className)}>
				{labelText && (
					<p className={clsx("relative m-0", styles.label)}>
						{labelText} {isRequired && <RequiredAsterisk />}
						{isRequired && !anyChecked && <RequiredBlocker />}
					</p>
				)}
				{children}
			</div>
		</MultipleSelectSetContext.Provider>
	);
}
