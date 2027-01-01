"use client";

import { useState } from "react";
import Image from "next/image";
import { redirect } from "next/navigation";
import QRCode from "react-qr-code";
import clsx from "clsx";

import useUserIdentity from "@/lib/utils/useUserIdentity";
import useApplicationData from "@/lib/utils/useApplicationData";
import useWaitlistOpen from "@/lib/utils/useWaitlistOpen";
import { Status } from "@/lib/userRecord";
import SlurpeePreview from "@/lib/components/forms/shared/SlurpeeBuilder/SlurpeePreview";
import {
	CUP_SIZES,
	FLAVORS,
	STRAW_COUNTS,
	Slurpee,
	TOPPINGS,
} from "@/lib/components/forms/shared/SlurpeeBuilder/options";

import portalPaper from "@/assets/portal/portal-paper.svg";
import portalEnvelope from "@/assets/portal/portal-envelope.svg";
import pencilSvg from "@/assets/portal/pencil.svg";
import cashierPeter from "@/assets/portal/cashier-peter.png";
import dividerRed from "@/assets/portal/divider-red.svg";
import stickyLine from "@/assets/portal/sticky-line.svg";
import checkmarkSvg from "@/assets/portal/checkmark.svg";

import LateArrivalForm from "./components/LateArrivalForm";
import RsvpForm from "./components/RsvpForm";
import DeclineAcceptance from "./components/DeclineAcceptance";

const ROLES_ARRAY = ["Mentor", "Hacker", "Volunteer"];

const DECLINEABLE_STATUSES: Status[] = [
	Status.Accepted,
	Status.Signed,
	Status.Confirmed,
];

interface StatusStyle {
	label: string;
	bgClass: string;
}

function getStatusStyle(status: Status): StatusStyle {
	switch (status) {
		case Status.Accepted:
		case Status.Signed:
			return { label: "Accepted", bgClass: "bg-[#75dba1]" };
		case Status.Confirmed:
		case Status.Attending:
			return { label: "Confirmed", bgClass: "bg-[#75dba1]" };
		case Status.Waitlisted:
		case Status.Queued:
			return { label: "Waitlisted", bgClass: "bg-[#a5c4f7]" };
		case Status.Rejected:
			return { label: "Rejected", bgClass: "bg-[#f4959c]" };
		case Status.Voided:
			return { label: "Voided", bgClass: "bg-[#e5e7eb]" };
		case Status.Pending:
		case Status.Reviewed:
		default:
			return { label: "Pending", bgClass: "bg-[#e5e7eb]" };
	}
}

function buildSlurpee(
	data: ReturnType<typeof useApplicationData>,
): Slurpee | null {
	const app = data?.application_data;
	if (!app?.slurpee_cup_size) return null;

	const size =
		CUP_SIZES.find((o) => o.value === app.slurpee_cup_size)?.value ?? "medium";
	const flavor =
		FLAVORS.find((o) => o.value === app.slurpee_flavor)?.value ?? null;
	const toppings = TOPPINGS.map((o) => o.value).filter((t) =>
		app.slurpee_toppings?.includes(t),
	);
	const straws =
		STRAW_COUNTS.find((o) => o.value === app.slurpee_straws)?.value ?? 1;

	return {
		size,
		flavor,
		toppings,
		straws,
		name: app.slurpee_name ?? "",
	};
}

type ActiveModal = "rsvp" | "late" | "decline" | null;

function PortalModal({
	title,
	onClose,
	children,
}: {
	title: string;
	onClose: () => void;
	children: React.ReactNode;
}) {
	return (
		<div
			className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
			onClick={onClose}
			role="dialog"
			aria-modal="true"
			aria-label={title}
		>
			<div
				className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-[20px] border-4 border-white bg-[#1e293b] p-6 text-white shadow-2xl sm:p-8"
				onClick={(e) => e.stopPropagation()}
			>
				<button
					type="button"
					onClick={onClose}
					aria-label="Close"
					className="absolute right-4 top-3 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white text-xl font-bold text-white hover:bg-white/20"
				>
					×
				</button>
				<h3 className="font-handwritten mb-4 pr-10 text-3xl text-white">
					{title}
				</h3>
				{children}
			</div>
		</div>
	);
}

const PREVIEW_STATUS_MAP: Record<string, Status> = {
	pending: Status.Pending,
	accepted: Status.Accepted,
	signed: Status.Signed,
	confirmed: Status.Confirmed,
	waitlisted: Status.Waitlisted,
	rejected: Status.Rejected,
	voided: Status.Voided,
};

export default function ApplicantPortal({
	previewStatus,
}: {
	previewStatus?: string;
}) {
	const identity = useUserIdentity();
	const applicationData = useApplicationData();
	const { waitlistStatus, isLoading: isWaitlistLoading } = useWaitlistOpen();
	const [activeModal, setActiveModal] = useState<ActiveModal>(null);
	const [waiverHint, setWaiverHint] = useState(false);

	const previewOverride =
		previewStatus && PREVIEW_STATUS_MAP[previewStatus.toLowerCase()]
			? PREVIEW_STATUS_MAP[previewStatus.toLowerCase()]
			: null;

	if (!previewOverride && (!identity || isWaitlistLoading)) {
		return (
			<div className="flex min-h-screen w-full items-center justify-center bg-[#537fcd] pt-24">
				<p className="font-handwritten text-4xl text-white">Loading...</p>
			</div>
		);
	}

	const status = previewOverride ?? (identity?.status as Status | null);

	if (status === null) {
		redirect("/applications");
	}

	const roleToDisplay = previewOverride
		? "Hacker"
		: identity?.roles.find((role) => ROLES_ARRAY.includes(role));
	const statusStyle = getStatusStyle(status);

	const showQRCode =
		status === Status.Accepted ||
		status === Status.Signed ||
		status === Status.Confirmed ||
		status === Status.Attending ||
		status === Status.Waitlisted ||
		status === Status.Queued;

	const isAcceptedOrSigned =
		status === Status.Accepted || status === Status.Signed;
	const hasSignedWaiver =
		status === Status.Signed ||
		status === Status.Confirmed ||
		status === Status.Attending;
	const isConfirmed =
		status === Status.Confirmed || status === Status.Attending;
	const isWaitlisted =
		status === Status.Waitlisted || status === Status.Queued;
	const isRejected = status === Status.Rejected;
	const isVoided = status === Status.Voided;
	const isPending = status === Status.Pending || status === Status.Reviewed;

	const waitlistStarted = waitlistStatus?.is_started ?? false;
	const canDeclineAcceptance =
		(roleToDisplay === "Hacker" || roleToDisplay === "Mentor") &&
		DECLINEABLE_STATUSES.includes(status);

	const savedSlurpee = buildSlurpee(applicationData);

	return (
		<div className="relative flex w-full flex-col items-center overflow-x-clip px-4 pb-20 pt-24 sm:pt-32 lg:pb-32 lg:pt-36">
			{/* Main envelope + pencil composition */}
			<div className="relative flex w-full max-w-[1160px] items-start justify-center lg:justify-start lg:pl-[9%]">
				{/* Tilted Envelope + Paper */}
				<div className="relative w-full max-w-[680px] rotate-[2.67deg] pb-12 sm:pb-16">
					{/* White paper peeking out top (only top band visible above envelope, matching Figma) */}
					<div className="relative mx-auto -mb-[52px] h-[120px] w-[88.5%] overflow-hidden sm:-mb-[64px] sm:h-[168px] md:-mb-[72px] md:h-[188px]">
						<Image
							src={portalPaper}
							alt=""
							aria-hidden
							priority
							className="block h-auto w-full"
						/>
						<div className="pointer-events-none absolute inset-x-0 top-[10%] flex flex-col items-center sm:top-[12%]">
							<h1 className="font-handwritten m-0 text-[48px] leading-none text-black underline decoration-2 underline-offset-4 sm:text-[72px] md:text-[88px]">
								Portal
							</h1>
						</div>
					</div>

					{/* Yellow Envelope Body — SVG stretches behind normal-flow content so it never overflows */}
					<div className="relative w-full">
						<Image
							src={portalEnvelope}
							alt=""
							aria-hidden
							priority
							className="pointer-events-none absolute inset-0 block h-full w-full drop-shadow-[0_14px_24px_rgba(0,0,0,0.2)]"
						/>

						{/* Content laid out in normal flow inside the envelope */}
						<div className="relative z-10 flex min-h-[520px] flex-col px-[6%] pb-[10%] pt-[13%] sm:min-h-[820px] sm:px-[7%] sm:pb-[8%] sm:pt-[11%]">
							{/* Upper Graphic Row: QR Code (or Slurpee) + Cashier Peter */}
							<div className="flex min-h-[210px] items-center justify-between gap-2 pb-2 sm:min-h-[300px] sm:gap-4 sm:pb-3 md:min-h-[330px]">
								{showQRCode ? (
									<div className="flex flex-1 flex-col items-center -rotate-[6.37deg]">
										<div className="rounded-[16px] bg-white p-2.5 shadow-sm sm:rounded-[20px] sm:p-3.5">
											<QRCode
												id="qr-code-svg"
												value={identity?.uid ?? "preview-hacker-uid"}
												size={170}
												className="h-[108px] w-[108px] sm:h-[168px] sm:w-[168px]"
											/>
										</div>
										<p className="font-handwritten m-0 mt-1.5 text-center text-[13px] leading-tight text-black sm:mt-2 sm:text-[18px]">
											Use QR code to check-in with staff
										</p>
									</div>
								) : (
									<div className="flex flex-1 items-center justify-center -rotate-[2.67deg]">
										<div className="flex h-[200px] w-[125px] items-center justify-center sm:h-[285px] sm:w-[180px]">
											<div className="origin-center scale-[0.38] sm:scale-[0.58]">
												<SlurpeePreview
													slurpee={
														savedSlurpee ?? {
															size: "medium",
															flavor: "creativity",
															toppings: ["software"],
															straws: 1,
															name: "Your Slurpee",
														}
													}
												/>
											</div>
										</div>
									</div>
								)}

								<div className="flex flex-1 items-center justify-center">
									<Image
										src={cashierPeter}
										alt="Cashier Peter at the register"
										priority
										className="h-auto w-[130px] select-none sm:w-[235px] md:w-[270px]"
									/>
								</div>
							</div>

							{/* Divider 1 */}
							<Image
								src={dividerRed}
								alt=""
								aria-hidden
								className="my-2 block h-auto w-full sm:my-3"
							/>

							{/* Status Row */}
							<div className="flex items-center gap-2.5 py-1 sm:gap-4 sm:py-2">
								<span className="font-handwritten text-[24px] leading-none text-black sm:text-[36px] md:text-[40px]">
									Status:
								</span>
								<span
									className={clsx(
										"font-handwritten inline-flex items-center justify-center rounded-[12px] border-[2.5px] border-black px-3 py-1 text-[22px] leading-none text-black sm:rounded-[15px] sm:border-[3px] sm:px-5 sm:py-2 sm:text-[36px] md:text-[40px]",
										statusStyle.bgClass,
									)}
								>
									{statusStyle.label}
								</span>
							</div>

							{/* Divider 2 */}
							<Image
								src={dividerRed}
								alt=""
								aria-hidden
								className="my-2 block h-auto w-full sm:my-3"
							/>

							{/* Tasks / Status Message Section */}
							<div className="flex flex-1 flex-col pt-1 sm:pt-2">
								<p className="font-handwritten m-0 text-[24px] leading-none text-black sm:text-[36px] md:text-[40px]">
									Tasks:
								</p>

								{isPending && (
									<div className="font-handwritten mt-2 space-y-3 text-[16px] leading-snug text-black sm:mt-4 sm:space-y-4 sm:text-[26px] md:text-[30px]">
										<p className="m-0">
											Hack at UCI has successfully received your application for
											IrvineHacks 2027.
										</p>
										<p className="m-0">
											Please wait while our team reviews your application, and
											check back on this portal soon to view your decision.
										</p>
									</div>
								)}

								{(isAcceptedOrSigned || isConfirmed) && (
									<div className="mt-2 flex items-start justify-between gap-2 sm:mt-4 sm:gap-4">
										<div className="flex flex-col gap-3 sm:gap-4">
											{/* Sign Waiver */}
											<div className="flex items-center gap-2.5 sm:gap-3">
												<div className="relative flex h-[30px] w-[30px] shrink-0 items-center justify-center border-[3px] border-black bg-white sm:h-[46px] sm:w-[46px] sm:border-[5px]">
													{hasSignedWaiver && (
														<Image
															src={checkmarkSvg}
															alt="Completed"
															className="pointer-events-none absolute -top-2 left-0 h-auto w-[34px] max-w-none sm:-top-3 sm:w-[54px]"
														/>
													)}
												</div>
												{hasSignedWaiver ? (
													<span className="font-handwritten text-[20px] leading-none text-black underline decoration-2 underline-offset-4 sm:text-[34px] md:text-[38px]">
														Sign Waiver
													</span>
												) : (
													<a
														href="/api/user/waiver"
														target="_blank"
														rel="noopener noreferrer"
														className="font-handwritten text-[20px] leading-none text-black underline decoration-2 underline-offset-4 hover:opacity-75 sm:text-[34px] md:text-[38px]"
													>
														Sign Waiver
													</a>
												)}
											</div>

											{/* Sign RSVP Form */}
											<div className="flex items-center gap-2.5 sm:gap-3">
												<div className="relative flex h-[30px] w-[30px] shrink-0 items-center justify-center border-[3px] border-black bg-white sm:h-[46px] sm:w-[46px] sm:border-[5px]">
													{isConfirmed && (
														<Image
															src={checkmarkSvg}
															alt="Completed"
															className="pointer-events-none absolute -top-2 left-0 h-auto w-[34px] max-w-none sm:-top-3 sm:w-[54px]"
														/>
													)}
												</div>
												{isConfirmed ? (
													<span className="font-handwritten text-[20px] leading-none text-black underline decoration-2 underline-offset-4 sm:text-[34px] md:text-[38px]">
														Sign RSVP Form
													</span>
												) : (
													<button
														type="button"
														onClick={() => {
															if (hasSignedWaiver) {
																setWaiverHint(false);
																setActiveModal("rsvp");
															} else {
																setWaiverHint(true);
															}
														}}
														className="font-handwritten cursor-pointer border-0 bg-transparent p-0 text-left text-[20px] leading-none text-black underline decoration-2 underline-offset-4 hover:opacity-75 sm:text-[34px] md:text-[38px]"
													>
														Sign RSVP Form
													</button>
												)}
											</div>

											{waiverHint && !hasSignedWaiver && (
												<p className="font-handwritten m-0 text-[13px] text-[#b91c1c] sm:text-[18px]">
													Please sign the waiver first, then refresh to RSVP.
												</p>
											)}
										</div>

										{/* Confirmed action buttons */}
										{isConfirmed && (
											<div className="flex flex-col items-end gap-2.5 sm:gap-4">
												<button
													type="button"
													onClick={() => setActiveModal("late")}
													className="font-handwritten cursor-pointer rotate-[11deg] rounded-[12px] border-[2.5px] border-black bg-white px-3 py-2 text-[16px] leading-none text-black shadow-sm transition-transform hover:scale-105 sm:rounded-[15px] sm:border-[3px] sm:px-5 sm:py-4 sm:text-[28px] md:text-[32px]"
												>
													Arriving Late?
												</button>
												{canDeclineAcceptance && (
													<button
														type="button"
														onClick={() => setActiveModal("decline")}
														className="font-handwritten cursor-pointer -rotate-[7deg] rounded-[12px] border-[2.5px] border-black bg-white px-3 py-2 text-[16px] leading-none text-black shadow-sm transition-transform hover:scale-105 sm:rounded-[15px] sm:border-[3px] sm:px-5 sm:py-4 sm:text-[28px] md:text-[32px]"
													>
														Not attending?
													</button>
												)}
											</div>
										)}
									</div>
								)}

								{isWaitlisted && (
									<div className="font-handwritten mt-2 space-y-3 text-[16px] leading-snug text-black sm:mt-4 sm:space-y-4 sm:text-[26px] md:text-[30px]">
										{waitlistStarted ? (
											<>
												<p className="m-0">
													The waitlist is now open! Spots are filled on a first
													come, first served basis.
												</p>
												<p className="m-0">
													Please check your email for waitlist instructions and
													in person check in details.
												</p>
											</>
										) : (
											<p className="m-0">
												We will open up spots from our waitlist on Friday,
												February 5 at 12:00 p.m. PST on a first come first serve
												basis. Please check back on the portal to RSVP and fill
												out then. Thank you for your patience!
											</p>
										)}
									</div>
								)}

								{isRejected && (
									<div className="font-handwritten mt-2 space-y-3 text-[16px] leading-snug text-black sm:mt-4 sm:space-y-4 sm:text-[26px] md:text-[28px]">
										<p className="m-0">
											Hack at UCI has officially reviewed all applications for
											IrvineHacks 2027. Unfortunately, we have decided to move
											forward with other applicants.
										</p>
										<p className="m-0">
											Thank you for applying to IrvineHacks 2027! Please follow
											our Instagram (@hackatuci) to stay updated on our next
											hackathons!
										</p>
									</div>
								)}

								{isVoided && (
									<div className="font-handwritten mt-2 space-y-3 text-[16px] leading-snug text-black sm:mt-4 sm:space-y-4 sm:text-[26px] md:text-[28px]">
										<p className="m-0">
											Thank you for applying to IrvineHacks 2027. Your
											application has been voided and is no longer being
											considered for this year&apos;s event.
										</p>
									</div>
								)}

								{/* Divider 3 */}
								<Image
									src={dividerRed}
									alt=""
									aria-hidden
									className="mt-auto block h-auto w-full pt-2 sm:pt-3"
								/>

								{isConfirmed && (
									<p className="font-handwritten m-0 mt-1 text-center text-[32px] leading-tight text-black sm:mt-2 sm:text-[52px] md:text-[62px]">
										You&apos;re all set!
									</p>
								)}
							</div>
						</div>
					</div>

					{/* Sticky note for Accepted / Signed */}
					{isAcceptedOrSigned && (
						<div className="relative z-20 mx-auto -mt-12 w-[210px] -rotate-[6.66deg] bg-[#ffe7a7] px-4 pb-5 pt-6 shadow-md sm:-mt-20 sm:w-[270px] sm:px-6 sm:pb-6 sm:pt-7">
							<div
								aria-hidden
								className="absolute -top-2.5 right-6 h-[18px] w-[62px] bg-white/85 shadow-sm sm:h-[22px] sm:w-[70px]"
							/>
							<p className="font-handwritten m-0 text-center text-[18px] leading-tight text-black sm:text-[22px]">
								Important!!!
							</p>
							<Image
								src={stickyLine}
								alt=""
								aria-hidden
								className="mx-auto mb-2 block h-auto w-[105px] sm:w-[130px]"
							/>
							<p className="font-handwritten m-0 text-[15px] leading-snug text-black sm:text-[20px]">
								Your spot is not confirmed until you complete both the RSVP and
								waiver. Please complete both requirements by the deadline to
								secure your spot. Unconfirmed spots will be released to the
								waitlist.
							</p>
						</div>
					)}
				</div>

				{/* Tilted Pencil on right (desktop) */}
				<div
					aria-hidden
					className="pointer-events-none hidden select-none lg:block lg:w-[270px] xl:w-[320px] lg:-ml-16 xl:-ml-20 lg:mt-40"
				>
					<div className="-scale-y-100 rotate-[168.64deg]">
						<Image
							src={pencilSvg}
							alt=""
							priority
							className="block h-auto w-full"
						/>
					</div>
				</div>
			</div>

			{/* Modals for interactive forms */}
			{activeModal === "rsvp" && (
				<PortalModal
					title="Confirm Your Attendance"
					onClose={() => setActiveModal(null)}
				>
					<RsvpForm
						buttonText="I will be attending IrvineHacks 2027"
						showWarning={false}
					/>
				</PortalModal>
			)}

			{activeModal === "late" && (
				<PortalModal
					title="Arriving Late?"
					onClose={() => setActiveModal(null)}
				>
					<LateArrivalForm />
				</PortalModal>
			)}

			{activeModal === "decline" && (
				<PortalModal
					title="Not attending?"
					onClose={() => setActiveModal(null)}
				>
					<DeclineAcceptance />
				</PortalModal>
			)}
		</div>
	);
}
