"use client";

import { CSSProperties } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Image, { StaticImageData } from "next/image";
import clsx from "clsx";

import { Slurpee } from "./options";
import {
	CUP,
	FLAVOR_FILL,
	STRAW_OVERHANG,
	STRAW_SIZE,
	TOPPING_LAYERS,
	WHIPPED_CREAM,
	WHIPPED_CREAM_INSET,
	cupRim,
	getStraws,
} from "./layers";

const DEFAULT_NAME = "Your Slurpee";

const DROP_IN = {
	initial: { opacity: 0, y: -24 },
	animate: { opacity: 1, y: 0 },
	exit: { opacity: 0, y: -12 },
	transition: { type: "spring", stiffness: 400, damping: 22 },
};

function MaskedFill({
	src,
	className,
}: {
	src: StaticImageData;
	className: string;
}) {
	const mask = `url(${src.src})`;
	return (
		<div
			className={clsx(
				"absolute inset-0 transition-colors duration-300",
				className,
			)}
			style={{
				maskImage: mask,
				WebkitMaskImage: mask,
				maskSize: "100% 100%",
				WebkitMaskSize: "100% 100%",
				maskRepeat: "no-repeat",
				WebkitMaskRepeat: "no-repeat",
			}}
		/>
	);
}

function Layer({
	src,
	style,
	className,
}: {
	src: StaticImageData;
	style?: CSSProperties;
	className?: string;
}) {
	return (
		<div className={clsx("absolute", className)} style={style}>
			<Image src={src} alt="" className="absolute inset-0 h-full w-full" />
		</div>
	);
}

interface SlurpeePreviewProps {
	slurpee: Slurpee;
	className?: string;
}

export default function SlurpeePreview({
	slurpee,
	className,
}: SlurpeePreviewProps) {
	const size = slurpee.size ?? "medium";
	const cup = CUP[size];
	const fill = FLAVOR_FILL[slurpee.flavor ?? "none"];
	const straws = getStraws(size, slurpee.straws ?? 0);
	const largest = CUP.large;

	return (
		<div className={clsx("flex w-[245px] flex-col items-center", className)}>
			<div
				aria-hidden
				className="relative"
				style={{
					width: largest.width,
					height: largest.height + STRAW_OVERHANG,
				}}
			>
				<motion.div
					key={size}
					initial={{ scale: 0.92, x: "-50%" }}
					animate={{ scale: 1, x: "-50%" }}
					transition={{ type: "spring", stiffness: 300, damping: 15 }}
					className="absolute bottom-0 left-1/2 origin-bottom"
					style={{ width: cup.width, height: cup.height }}
				>
					<div
						className="absolute left-0"
						style={{
							top: -STRAW_OVERHANG,
							width: cup.width,
							height: cup.height + STRAW_OVERHANG,
						}}
					>
						<AnimatePresence>
							{straws.map(({ color, src, rotate, box }) => (
								<motion.div
									key={color}
									{...DROP_IN}
									className="absolute flex items-center justify-center"
									style={box}
								>
									<div
										className="relative flex-none"
										style={{ ...STRAW_SIZE, rotate: `${rotate}deg` }}
									>
										<Image
											src={src}
											alt=""
											className="absolute inset-0 h-full w-full"
										/>
									</div>
								</motion.div>
							))}
						</AnimatePresence>
					</div>

					<div className="absolute inset-[25.31%_6.18%_0_5.62%]">
						<MaskedFill src={cup.body} className={fill} />
					</div>
					<Layer
						src={cup.band}
						className="inset-[53.13%_10.26%_32.81%_10.01%]"
					/>
					<Layer
						src={cup.stripeGreen}
						className="inset-[65.63%_12.09%_32.81%_11.98%]"
					/>
					<Layer src={cup.base} style={{ inset: cup.baseInset }} />
					<Layer
						src={cup.stripeRed}
						className="inset-[53.13%_10.26%_45.31%_10.01%]"
					/>
					<p
						className="absolute m-0 flex items-center justify-center whitespace-nowrap font-storefront leading-none text-action-blue"
						style={{ inset: cup.labelInset, fontSize: cup.labelSize }}
					>
						IrvineHacks
					</p>
					<div className="absolute inset-[0_3.93%_73.9%_3.37%] rotate-180">
						<MaskedFill src={cup.lid} className={fill} />
						<Image
							src={cup.lidOutline}
							alt=""
							className="absolute inset-0 h-full w-full"
						/>
					</div>
					<Layer src={cupRim} className="inset-[25.31%_0_71.25%_0]" />

					<div className="absolute inset-0 overflow-hidden">
						<AnimatePresence>
							{slurpee.toppings.includes("industry") && (
								<motion.div
									key="industry"
									{...DROP_IN}
									className="absolute inset-0"
								>
									<Layer
										src={WHIPPED_CREAM[size]}
										className="rotate-180"
										style={{ inset: WHIPPED_CREAM_INSET }}
									/>
								</motion.div>
							)}
							{TOPPING_LAYERS.filter(({ topping }) =>
								slurpee.toppings.includes(topping),
							).map(({ topping, src, box }) => (
								<motion.div
									key={topping}
									{...DROP_IN}
									className="absolute inset-0"
								>
									<Layer src={src[size]} style={box[size]} />
								</motion.div>
							))}
						</AnimatePresence>
					</div>
				</motion.div>
			</div>

			<div className="mt-[6px] h-[15px] w-[245px] rounded-[20px] bg-slurpee-shelf" />
			<div className="mt-[21px] flex h-[50px] w-[237px] items-center justify-center border-[3px] border-dashed border-black bg-white px-3">
				<p className="m-0 truncate font-nunito text-[18px] font-bold text-black">
					{slurpee.name.trim() || DEFAULT_NAME}
				</p>
			</div>
		</div>
	);
}
