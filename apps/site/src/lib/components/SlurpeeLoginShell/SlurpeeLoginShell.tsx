import Image from "next/image";
import { PropsWithChildren } from "react";

import backgroundShelves from "@/assets/sponsors/background-shelves.png";
import floor from "@/assets/sponsors/floor.png";
import loginDispenser from "@/assets/login/login-dispenser.svg";

interface SlurpeeLoginShellProps extends PropsWithChildren {
	title: string;
}

export default function SlurpeeLoginShell({
	title,
	children,
}: SlurpeeLoginShellProps) {
	return (
		<main className="relative flex min-h-screen w-full flex-col overflow-hidden bg-cream pt-24 sm:pt-28">
			{/* Top blue + green wall stripe */}
			<div aria-hidden="true" className="w-full shrink-0">
				<div className="h-[16px] w-full bg-stripe-blue sm:h-[22px]" />
				<div className="mt-1.5 h-[11px] w-full bg-stripe-green sm:mt-2 sm:h-[15px]" />
			</div>

			{/* Convenience store shelves + floor scene (reusing exact SponsorsShelf assets) */}
			<div className="relative flex flex-1 items-center justify-center px-4 pb-8 pt-8 sm:items-end sm:px-8 sm:pb-6 sm:pt-8">
				{/* Full-width faded background shelves */}
				<div
					aria-hidden="true"
					className="pointer-events-none absolute inset-x-0 bottom-[14%] top-0 overflow-hidden"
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

				{/* Mobile (< sm): clean coral dispenser panel matching Figma colors without cramping inputs */}
				<div className="relative z-10 w-full max-w-[420px] overflow-hidden rounded-t-[10px] bg-[#8e8e8e] pt-4 shadow-[0_14px_30px_rgba(0,0,0,0.22)] sm:hidden">
					<div className="border-y-[6px] border-white bg-coral px-5 py-6 text-white">
						<h1 className="m-0 mb-3 text-center font-geo text-[40px] font-normal leading-none tracking-wide text-white">
							{title}
						</h1>
						{children}
					</div>
					<div className="h-[24px] w-full" />
				</div>

				{/* Tablet/Desktop (sm+): Exact Figma Login Dispenser SVG (905:3737, 649.964 × 789) */}
				<div className="relative z-10 hidden aspect-[650/789] w-full max-w-[650px] sm:block">
					<Image
						src={loginDispenser}
						alt=""
						aria-hidden="true"
						fill
						priority
						draggable={false}
						className="pointer-events-none select-none object-contain"
					/>

					{/* Form content centered strictly inside the dispenser's red panel (between Vector 214 & 215) */}
					<div
						className="absolute flex flex-col justify-center gap-1.5 px-0"
						style={{
							top: "9.2%",
							height: "30.0%",
							left: "2.6%",
							right: "2.6%",
						}}
					>
						<h1 className="m-0 text-center font-geo text-[42px] font-normal leading-none tracking-wide text-white sm:text-[52px]">
							{title}
						</h1>
						{children}
					</div>
				</div>
			</div>
		</main>
	);
}
