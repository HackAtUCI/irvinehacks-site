import RequiredAsterisk from "./RequiredAsterisk";
import styles from "./inputs.module.scss";

interface ControlledMultipleSelectProps {
	name: string;
	labelText: string;
	values: Array<{ value: string; text: string }>;
	controlledObject: Record<string, boolean>;
	setControlledObject: (controlledObject: Record<string, boolean>) => void;
	containerClass?: string;
	inputType: "radio" | "checkbox";
	horizontal?: boolean;
	isRequired?: boolean;
}

export default function ControlledMultipleSelect({
	name,
	labelText,
	inputType,
	values,
	controlledObject,
	setControlledObject,
	containerClass,
	horizontal,
	isRequired,
}: ControlledMultipleSelectProps) {
	return (
		<div className={containerClass}>
			<p className={`m-0 mb-[18px] ${styles.label}`}>
				{labelText} {isRequired && <RequiredAsterisk />}
			</p>
			<div
				className={`flex ${
					horizontal ? "flex-wrap gap-[17px]" : "flex-col gap-[10px]"
				}`}
			>
				{values.map((item, i) => (
					<div key={i} className="flex gap-[5px] items-center">
						<input
							id={`${name}-${i}`}
							type={inputType}
							className={styles.choice}
							key={`option-${i}`}
							name={name}
							value={item.value}
							checked={Boolean(controlledObject[item.value])}
							onChange={() =>
								setControlledObject({
									...controlledObject,
									[item.value]: !controlledObject[item.value],
								})
							}
						/>
						<label
							className={`cursor-pointer ${styles.choiceText}`}
							htmlFor={`${name}-${i}`}
						>
							{item.text}
						</label>
					</div>
				))}
			</div>
		</div>
	);
}
