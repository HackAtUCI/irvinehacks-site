"use client";

import { ReactNode, useEffect, useRef } from "react";
import { MotionValue, motion, useTransform } from "framer-motion";
import clsx from "clsx";

import { EDIT, PRINT } from "./finishTimeline";
import { CUP_SIZES, FLAVORS, STRAW_COUNTS, Slurpee, TOPPINGS } from "./options";

const PRINT_STEPS = 9;
const TEETH = 20;

const TORN_EDGE = `polygon(0 0, 100% 0, ${Array.from(
	{ length: TEETH * 2 + 1 },
	(_, i) => `${100 - (i * 50) / TEETH}% calc(100% - ${i % 2 === 0 ? 10 : 0}px)`,
).join(", ")})`;

const BARCODE = [
	3, 1, 1, 2, 1, 3, 2, 1, 4, 1, 1, 2, 3, 1, 2, 4, 1, 1, 3, 2, 1, 2, 1, 4, 2, 1,
	3, 1, 1, 2, 4, 1, 2, 1, 3,
];

function printed(time: number) {
	const progress = (time - PRINT[0]) / (PRINT[1] - PRINT[0]);
	if (progress <= 0) return 0;
	if (progress >= 1) return 1;
	const line = Math.floor(progress * PRINT_STEPS);
	const feed = Math.min((progress * PRINT_STEPS - line) * 1.8, 1);
	return (line + feed) / PRINT_STEPS;
}

function Line({
	label,
	meaning,
	colorClass,
}: {
	label: string;
	meaning: string;
	colorClass?: string;
}) {
	return (
		<div className="flex items-baseline py-[3px] text-[17px] leading-[23px] max-sm:text-[14px]">
			{colorClass && (
				<span
					className={clsx(
						"mr-[9px] mt-[3px] h-[16px] w-[16px] shrink-0 self-start rounded-full border-[1.5px] border-solid border-black",
						colorClass,
					)}
				/>
			)}
			<dt className="shrink-0 font-bold">{label}</dt>
			<span
				aria-hidden
				className="mx-2 min-w-[16px] flex-1 max-sm:mx-1 max-sm:min-w-[4px] border-0 border-b-2 border-dotted border-black/30"
			/>
			<dd className="m-0 text-right">{meaning}</dd>
		</div>
	);
}

function Group({ children }: { children: ReactNode }) {
	return (
		<dl className="m-0 border-0 border-t-2 border-dashed border-black py-[8px]">
			{children}
		</dl>
	);
}

interface SlurpeeReceiptProps {
	slurpee: Slurpee;
	showStraws: boolean;
	time: MotionValue<number>;
	onEdit: () => void;
}

export default function SlurpeeReceipt({
	slurpee,
	showStraws,
	time,
	onEdit,
}: SlurpeeReceiptProps) {
	const ref = useRef<HTMLDivElement>(null);

	const paperY = useTransform(time, (t) => `${(printed(t) - 1) * 100}%`);
	const slotOpacity = useTransform(
		time,
		[PRINT[0] - 0.2, PRINT[0], PRINT[1], PRINT[1] + 0.2],
		[0, 1, 1, 0],
	);
	const editOpacity = useTransform(time, EDIT, [0, 1]);

	useEffect(() => {
		ref.current?.focus({ preventScroll: true });
	}, []);

	const size = CUP_SIZES.find(({ value }) => value === slurpee.size);
	const flavor = FLAVORS.find(({ value }) => value === slurpee.flavor);
	const toppings = TOPPINGS.filter(({ value }) =>
		slurpee.toppings.includes(value),
	);
	const straws = STRAW_COUNTS.find(({ value }) => value === slurpee.straws);

	return (
		<div
			ref={ref}
			role="region"
			aria-label="Your Slurpee order"
			tabIndex={-1}
			className="flex min-h-[591px] w-full flex-col items-center justify-center gap-8 outline-none [grid-area:1/1]"
		>
			<div className="relative w-full max-w-[414px]">
				<motion.div
					aria-hidden
					style={{ opacity: slotOpacity }}
					className="absolute -left-[14px] -right-[14px] -top-[8px] z-10 h-[16px] rounded-full bg-[#3a3d4a] max-sm:-left-[6px] max-sm:-right-[6px]"
				/>
				<div className="overflow-hidden">
					<motion.div style={{ y: paperY }}>
						<div
							className="bg-white px-7 pb-[30px] pt-5 max-sm:px-3"
							style={{ clipPath: TORN_EDGE }}
						>
							<p className="m-0 pb-[10px] text-center font-storefront text-[38px] leading-tight text-action-blue">
								Order up!
							</p>
							<Group>
								{size && <Line label={size.label} meaning={size.caption} />}
								{flavor && (
									<Line
										label={flavor.drink}
										meaning={flavor.trait}
										colorClass={flavor.colorClass}
									/>
								)}
							</Group>
							<Group>
								{toppings.map(({ value, name, trait, colorClass }) => (
									<Line
										key={value}
										label={name}
										meaning={trait}
										colorClass={colorClass}
									/>
								))}
							</Group>
							{showStraws && straws && (
								<Group>
									<Line
										label={`${straws.value} ${
											straws.value === 1 ? "Straw" : "Straws"
										}`}
										meaning={straws.caption}
									/>
								</Group>
							)}
							<div aria-hidden className="flex h-[32px] justify-center pt-1">
								{BARCODE.map((width, i) => (
									<span
										key={i}
										className={i % 2 === 0 ? "bg-black" : undefined}
										style={{ width: width * 2 }}
									/>
								))}
							</div>
						</div>
					</motion.div>
				</div>
			</div>

			<motion.button
				type="button"
				onClick={onEdit}
				style={{ opacity: editOpacity }}
				className="h-[45px] w-[174px] border-2 border-solid border-black bg-white text-[24px] font-bold text-black transition-transform duration-150 hover:scale-105 motion-reduce:transition-none motion-reduce:hover:transform-none"
			>
				Edit
			</motion.button>
		</div>
	);
}
