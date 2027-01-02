"use client";

import { useState } from "react";
import Image from "next/image";

import sizingChart from "@/assets/images/tshirt-sizing-chart.png";
import Modal from "@/lib/components/Modal/Modal";

export default function SizingChart() {
	const [isOpen, setIsOpen] = useState(false);

	return (
		<>
			<button
				type="button"
				onClick={() => setIsOpen(true)}
				className="text-[20px] font-semibold uppercase text-form-link hover:underline max-sm:text-[16px]"
			>
				View sizing chart
			</button>
			<Modal
				title="T-Shirt Sizing Chart"
				isOpen={isOpen}
				onClose={() => setIsOpen(false)}
			>
				{/* scrolls sideways on phones, where the numbers would be too small */}
				<Image
					src={sizingChart}
					alt="T-shirt sizes on four people, and the length and width of each size in inches"
					className="mx-auto h-auto max-sm:w-[560px] max-sm:max-w-none"
				/>
			</Modal>
		</>
	);
}
