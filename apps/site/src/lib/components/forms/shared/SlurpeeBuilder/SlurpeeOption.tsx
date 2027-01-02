import { ChangeEventHandler, ReactNode, Ref } from "react";
import clsx from "clsx";

interface SlurpeeOptionProps {
	type: "radio" | "checkbox";
	name: string;
	value: string | number;
	checked: boolean;
	onChange: ChangeEventHandler<HTMLInputElement>;
	required?: boolean;
	inputRef?: Ref<HTMLInputElement>;
	className?: string;
	children: ReactNode;
}

export default function SlurpeeOption({
	type,
	name,
	value,
	checked,
	onChange,
	required,
	inputRef,
	className,
	children,
}: SlurpeeOptionProps) {
	return (
		<label className="block cursor-pointer">
			<input
				ref={inputRef}
				type={type}
				name={name}
				value={value}
				checked={checked}
				onChange={onChange}
				required={required}
				className="peer sr-only"
			/>
			<div
				className={clsx(
					"border-2 border-solid border-black text-black transition-transform duration-150 hover:-rotate-1 hover:scale-[1.03] motion-reduce:transition-none motion-reduce:hover:transform-none peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-action-blue",
					checked ? "bg-ih-yellow drop-shadow-[2px_2px_0px_black]" : "bg-white",
					className,
				)}
			>
				{children}
			</div>
		</label>
	);
}
