import Image from "next/image";

import stickerRing from "@/assets/role-selector/sticker-ring.svg";
import stickerInner from "@/assets/role-selector/sticker-inner.svg";
import stickerIrvine from "@/assets/role-selector/sticker-irvine.svg";
import stickerHacks from "@/assets/role-selector/sticker-hacks.svg";

export default function IH27OvalSticker({
	className = "",
}: {
	className?: string;
}) {
	return (
		<div
			aria-label="IrvineHacks 2027"
			className={`aspect-[308/197] w-[190px] -rotate-[10.64deg] select-none sm:w-[270px] ${className}`.trim()}
		>
			<Image
				src={stickerRing}
				alt=""
				aria-hidden="true"
				fill
				draggable={false}
				className="pointer-events-none object-contain"
			/>
			<Image
				src={stickerInner}
				alt=""
				aria-hidden="true"
				fill
				draggable={false}
				className="pointer-events-none p-[4.5%] object-contain"
			/>
			<div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pt-[2%]">
				<span
					className="font-storefront text-[18px] leading-none tracking-wider text-ih-green sm:text-[28px]"
					style={{ transform: "rotate(-6deg)" }}
				>
					2027
				</span>
				<Image
					src={stickerIrvine}
					alt=""
					aria-hidden="true"
					draggable={false}
					className="-mt-[2%] h-auto w-[66%] -rotate-[6deg] object-contain"
				/>
				<Image
					src={stickerHacks}
					alt=""
					aria-hidden="true"
					draggable={false}
					className="-mt-[3%] ml-[14%] h-auto w-[34%] rotate-[3deg] object-contain"
				/>
			</div>
		</div>
	);
}
