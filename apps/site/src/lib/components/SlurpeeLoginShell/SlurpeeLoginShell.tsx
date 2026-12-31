import Image from "next/image";
import { PropsWithChildren } from "react";

import backgroundShelves from "@/assets/sponsors/background-shelves.png";
import floor from "@/assets/sponsors/floor.png";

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
		<main className="relative flex min-h-screen w-full flex-col overflow-hidden bg-cream pt-24 sm:pt-32">
			{/* Top blue + green wall stripe */}
			<div aria-hidden="true" className="w-full shrink-0">
				<div className="h-[16px] w-full bg-stripe-blue sm:h-[22px]" />
				<div className="mt-1.5 h-[11px] w-full bg-stripe-green sm:mt-2 sm:h-[15px]" />
			</div>

			{/* Convenience store shelves + floor scene (reusing exact SponsorsShelf assets) */}
			<div className="relative flex flex-1 items-center justify-center px-4 pb-16 pt-10 sm:px-8 sm:pb-20 sm:pt-12">
				{/* Full-width faded background shelves */}
				<div
					aria-hidden="true"
					className="pointer-events-none absolute inset-x-0 top-0 bottom-[14%] overflow-hidden"
				>
					<Image
						src={backgroundShelves}
						alt=""
						fill
						sizes="100vw"
						className="object-cover object-top"
						priority
					/>
				</div>

				{/* Convenience store floor */}
				<div
					aria-hidden="true"
					className="pointer-events-none absolute inset-x-0 bottom-0 h-[16%] overflow-hidden"
				>
					<Image
						src={floor}
						alt=""
						fill
						sizes="100vw"
						className="object-cover object-top"
					/>
				</div>

				{/* Slurpee / Soda Fountain Machine */}
				<div className="relative z-10 flex w-full max-w-[600px] flex-col items-center">
					<div className="w-full overflow-hidden rounded-t-[10px] bg-[#8e8e8e] pt-5 shadow-[0_14px_30px_rgba(0,0,0,0.22)]">
						{/* Red dispenser header/form panel */}
						<div className="border-y-[6px] border-white bg-coral px-5 pb-5 pt-6 text-white sm:px-8 sm:pb-6 sm:pt-8">
							<h1 className="m-0 mb-4 text-center font-geo text-[42px] font-normal leading-none tracking-wide text-white sm:mb-5 sm:text-[56px]">
								{title}
							</h1>
							{children}
						</div>

						{/* Nozzles & flavor buttons */}
						<div className="grid grid-cols-7 items-start justify-items-center gap-2 px-4 pb-8 pt-4 sm:gap-3 sm:px-7 sm:pb-10">
							{NOZZLES.map(({ key, buttonClass }) =>
								buttonClass ? (
									<div key={key} className="flex flex-col items-center">
										<div
											className={`h-[40px] w-full min-w-[26px] max-w-[56px] rounded-[7px] border-2 border-black/15 ${buttonClass} shadow-sm sm:h-[54px]`}
										/>
										<div className="h-[15px] w-[12px] rounded-b-full bg-[#4a4a4a] sm:h-[18px] sm:w-[16px]" />
										<div className="h-[58px] w-[5px] bg-[#4a4a4a] sm:h-[78px] sm:w-[7px]" />
										<div className="h-[9px] w-[13px] rounded-full bg-[#4a4a4a] sm:h-[11px] sm:w-[16px]" />
									</div>
								) : (
									<div key={key} className="flex flex-col items-center">
										<div className="h-[48px] w-[26px] rounded-b-[11px] bg-[#4a4a4a] sm:h-[66px] sm:w-[40px]" />
										<div className="h-[56px] w-[5px] bg-[#4a4a4a] sm:h-[74px] sm:w-[7px]" />
										<div className="h-[9px] w-[13px] rounded-full bg-[#4a4a4a] sm:h-[11px] sm:w-[16px]" />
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
						<div className="h-[14px] w-[22px] rounded-b-[6px] bg-black" />
						<div className="h-[14px] w-[22px] rounded-b-[6px] bg-black" />
					</div>
				</div>
			</div>
		</main>
	);
}
