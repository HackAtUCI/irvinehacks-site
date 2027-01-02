"use client";

import { MotionValue, motion } from "framer-motion";
import clsx from "clsx";

import SlurpeeCup from "./SlurpeeCup";
import { Slurpee } from "./options";

const DEFAULT_NAME = "Your Slurpee";

interface SlurpeePreviewProps {
	slurpee: Slurpee;
	pourTime?: MotionValue<number>;
	className?: string;
}

export default function SlurpeePreview({
	slurpee,
	pourTime,
	className,
}: SlurpeePreviewProps) {
	return (
		<div className={clsx("flex w-[245px] flex-col items-center", className)}>
			<motion.div
				key={slurpee.size ?? "medium"}
				initial={{ scale: 0.92 }}
				animate={{ scale: 1 }}
				transition={{ type: "spring", stiffness: 300, damping: 15 }}
				className="h-[425px] origin-bottom"
			>
				<SlurpeeCup
					slurpee={slurpee}
					pourTime={pourTime}
					className="h-full w-auto"
				/>
			</motion.div>

			<div className="mt-[6px] h-[15px] w-[245px] rounded-[20px] bg-slurpee-shelf" />
			<div className="mt-[21px] flex h-[50px] w-[237px] items-center justify-center border-[3px] border-dashed border-black bg-white px-3">
				<p className="m-0 truncate font-nunito text-[18px] font-bold text-black">
					{slurpee.name.trim() || DEFAULT_NAME}
				</p>
			</div>
		</div>
	);
}
