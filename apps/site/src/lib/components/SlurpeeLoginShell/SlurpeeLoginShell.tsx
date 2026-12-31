import Image from "next/image";
import { PropsWithChildren } from "react";

import ramune from "@/assets/coming-soon/ramune.svg";
import sodaCan from "@/assets/coming-soon/soda-can.svg";
import chipsGreen from "@/app/(main)/(home)/sections/FAQ/assets/chips-green.svg";
import chipsYellow from "@/app/(main)/(home)/sections/FAQ/assets/chips-yellow.svg";

interface SlurpeeLoginShellProps extends PropsWithChildren {
	title: string;
}

const NOZZLES = [
	{ key: "green", buttonClass: "bg-ih-green" },
	{ key: "black", buttonClass: "bg-[#232323]" },
	{ key: "red", buttonClass: "bg-coral" },
	{ key: "spout", buttonClass: null },
	{ key: "blue", buttonClass: "bg-ih-blue" },
	{ key: "yellow", buttonClass: "bg-ih-yellow" },
	{ key: "pink", buttonClass: "bg-judge-pink" },
];

export default function SlurpeeLoginShell({
	title,
	children,
}: SlurpeeLoginShellProps) {
	return (
		<main className="relative flex min-h-screen w-full flex-col overflow-hidden bg-cream pt-28 sm:pt-36">
			{/* Top blue + green wall stripe */}
			<div aria-hidden="true" className="w-full shrink-0">
				<div className="h-[18px] w-full bg-stripe-blue sm:h-[24px]" />
				<div className="mt-1.5 h-[12px] w-full bg-stripe-green sm:mt-2 sm:h-[16px]" />
			</div>

			{/* Main shelf scene */}
			<div className="relative flex flex-1 items-center justify-center px-4 pb-16 pt-12 sm:px-8 sm:pb-24 sm:pt-16">
				{/* Background convenience store shelves */}
				<div
					aria-hidden="true"
					className="pointer-events-none absolute inset-0 overflow-hidden opacity-45"
				>
					<div className="flex h-full flex-col justify-between py-6">
						{/* Row 1: sodas + ramune */}
						<div className="border-b-[14px] border-[#9e9488] pb-1">
							<div className="flex items-end justify-around gap-4 px-4">
								{Array.from({ length: 12 }).map((_, i) => (
									<Image
										key={`r1-${i}`}
										src={i % 3 === 0 ? ramune : sodaCan}
										alt=""
										className={
											i % 3 === 0
												? "h-[84px] w-auto object-contain sm:h-[108px]"
												: "h-[60px] w-auto object-contain sm:h-[76px]"
										}
									/>
								))}
							</div>
						</div>
						{/* Row 2: green chips */}
						<div className="border-b-[14px] border-[#9e9488] pb-1">
							<div className="flex items-end justify-around gap-4 px-4">
								{Array.from({ length: 10 }).map((_, i) => (
									<Image
										key={`r2-${i}`}
										src={chipsGreen}
										alt=""
										className="h-[78px] w-auto object-contain sm:h-[104px]"
									/>
								))}
							</div>
						</div>
						{/* Row 3: yellow chips */}
						<div className="border-b-[14px] border-[#9e9488] pb-1">
							<div className="flex items-end justify-around gap-4 px-4">
								{Array.from({ length: 10 }).map((_, i) => (
									<Image
										key={`r3-${i}`}
										src={chipsYellow}
										alt=""
										className="h-[78px] w-auto object-contain sm:h-[104px]"
									/>
								))}
							</div>
						</div>
						{/* Row 4: ramune + sodas */}
						<div className="border-b-[14px] border-[#9e9488] pb-1">
							<div className="flex items-end justify-around gap-4 px-4">
								{Array.from({ length: 12 }).map((_, i) => (
									<Image
										key={`r4-${i}`}
										src={i % 2 === 0 ? ramune : sodaCan}
										alt=""
										className={
											i % 2 === 0
												? "h-[84px] w-auto object-contain sm:h-[108px]"
												: "h-[60px] w-auto object-contain sm:h-[76px]"
										}
									/>
								))}
							</div>
						</div>
					</div>
				</div>

				{/* Slurpee / Soda Fountain Machine */}
				<div className="relative z-10 flex w-full max-w-[660px] flex-col items-center">
					<div className="w-full overflow-hidden rounded-t-[16px] bg-[#8e8e8e] pt-6 shadow-[0_18px_36px_rgba(0,0,0,0.22)]">
						{/* Red dispenser header/form panel */}
						<div className="border-y-[7px] border-white bg-coral px-5 py-8 text-white sm:px-10 sm:py-10">
							<h1 className="m-0 mb-5 text-center font-geo text-[44px] font-normal leading-none tracking-wide text-white sm:mb-6 sm:text-[62px]">
								{title}
							</h1>
							{children}
						</div>

						{/* Nozzles & flavor buttons */}
						<div className="grid grid-cols-7 items-start justify-items-center gap-2 px-4 pb-10 pt-5 sm:gap-4 sm:px-8 sm:pb-14">
							{NOZZLES.map(({ key, buttonClass }) =>
								buttonClass ? (
									<div key={key} className="flex flex-col items-center">
										<div
											className={`h-[44px] w-full min-w-[28px] max-w-[62px] rounded-[8px] border-2 border-black/20 ${buttonClass} shadow-sm sm:h-[62px]`}
										/>
										<div className="h-[18px] w-[14px] rounded-b-full bg-[#4a4a4a] sm:h-[22px] sm:w-[18px]" />
										<div className="h-[72px] w-[6px] bg-[#4a4a4a] sm:h-[96px] sm:w-[8px]" />
										<div className="h-[10px] w-[14px] rounded-full bg-[#4a4a4a] sm:h-[12px] sm:w-[18px]" />
									</div>
								) : (
									<div key={key} className="flex flex-col items-center">
										<div className="h-[54px] w-[28px] rounded-b-[12px] bg-[#4a4a4a] sm:h-[76px] sm:w-[44px]" />
										<div className="h-[68px] w-[6px] bg-[#4a4a4a] sm:h-[88px] sm:w-[8px]" />
										<div className="h-[10px] w-[14px] rounded-full bg-[#4a4a4a] sm:h-[12px] sm:w-[18px]" />
									</div>
								),
							)}
						</div>
					</div>

					{/* Machine feet */}
					<div
						aria-hidden="true"
						className="flex w-[92%] justify-between px-4"
					>
						<div className="h-[16px] w-[24px] rounded-b-[6px] bg-black" />
						<div className="h-[16px] w-[24px] rounded-b-[6px] bg-black" />
					</div>
				</div>
			</div>
		</main>
	);
}
