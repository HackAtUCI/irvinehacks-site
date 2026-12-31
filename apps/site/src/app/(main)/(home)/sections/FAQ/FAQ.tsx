import Image from "next/image";
import { ReactNode } from "react";

import basket from "./assets/basket.svg";
import conveyorDivider from "./assets/conveyor-divider.svg";
import headerPaper from "./assets/header-paper.svg";
import headerRedLine from "./assets/header-red-line.svg";
import headerSlotLine from "./assets/header-slot-line.svg";
import emailTag from "./assets/email-tag.svg";
import AnswerReceipt from "./AnswerReceipt";
import CategoryRegister from "./CategoryRegister";
import ConveyorTrack from "./ConveyorTrack";
import FAQList from "./FAQList";
import FAQProvider from "./FAQProvider";
import {
	FAQ_LAYOUTS,
	FAQLayout,
	LayoutName,
	PlacedItem,
	Unit,
	getFAQIds,
	makeUnit,
} from "./faqLayout";

export type FAQCategory = "general" | "logistics" | "registration" | "other";

export interface FAQ {
	id: string;
	category: FAQCategory;
	question: string;
	/** plain text or JSX (e.g. paragraphs and links) printed on the receipt */
	answer: ReactNode;
}

const CONTACT_EMAIL = "hack@uci.edu";

const FAQS: FAQ[] = [
	// General (About the Event)
	{
		id: "what-is-a-hackathon",
		category: "general",
		question: "What is a hackathon?",
		answer:
			"A hackathon is a weekend-long invention sprint where like-minded individuals with different backgrounds and skills team up to build something from scratch. The only limit is your creativity — we’ll provide the rest.",
	},
	{
		id: "who-can-attend",
		category: "general",
		question: "Who can attend?",
		answer: (
			<>
				<p className="m-0">
					Any college, university, or high school student who is 18 or older by
					Friday, February 12, 2027, and lives in the United States.
				</p>
				<p className="mt-3 mb-0">
					All attendees are responsible for arranging their own transportation
					to UC Irvine and their own overnight accommodations for the duration
					of the event. The hacking venue will not be open overnight. In
					addition, we are unable to provide visa sponsorship or invitation
					letters (e.g., for O-1 visas) for judges, mentors, volunteers, or
					hackers.
				</p>
			</>
		),
	},
	{
		id: "how-much-does-it-cost",
		category: "general",
		question: "How much does it cost?",
		answer:
			"Nothing. IrvineHacks is free for all accepted hackers, including meals during the event.",
	},
	{
		id: "in-person-and-schedule",
		category: "general",
		question: "Is IrvineHacks in person? What’s the schedule?",
		answer:
			"IrvineHacks 2027 is an in-person event held at the UC Irvine Student Center, running Friday evening, February 12, through Sunday afternoon, February 14, 2027. The venue closes overnight, so plan accordingly. To be eligible for prizes, one team member must check in on all three days.",
	},

	// Registration (Applications and Teams — 8 questions, auto-paginates 6 + 2)
	{
		id: "when-applications-close",
		category: "registration",
		question: "When do applications close?",
		answer:
			"Applications close at 11:59 PM Pacific Time on January 29, 2027.",
	},
	{
		id: "when-decisions-released",
		category: "registration",
		question: "When will application decisions be released?",
		answer:
			"Acceptances will be released at the beginning of February, so keep an eye on your email inbox and check your spam folder regularly!",
	},
	{
		id: "accepted-but-cant-attend",
		category: "registration",
		question: "What if I’m accepted but can’t attend?",
		answer:
			"Please cancel your RSVP on the portal as soon as possible, so we can offer your spot to someone on the waitlist.",
	},
	{
		id: "apply-team-or-individual",
		category: "registration",
		question: "Do I apply as a team or as an individual?",
		answer:
			"You will apply as an individual. We review every application personally and accept people on an individual basis. Being on a team doesn’t affect your decision.",
	},
	{
		id: "how-teams-work",
		category: "registration",
		question: "How do teams work?",
		answer:
			"Teams can have 1 to 4 hackers. If you don’t have a team, we’ll help you find one before the event through a team formation session during the week of IrvineHacks. We’ll also host a second team formation event on Friday evening, right before the opening ceremony. It’s optional to attend, but we encourage you to come if you’d like to find a team!",
	},
	{
		id: "finalize-teams",
		category: "registration",
		question: "How do we finalize our teams?",
		answer: "Create a Devpost submission together with your team.",
	},
	{
		id: "never-coded",
		category: "registration",
		question: "What if I’ve never coded or been to a hackathon?",
		answer:
			"You’re welcome here! We don’t expect any prior experience. We’ll provide beginner workshops and mentors throughout the weekend to help new hackers get started on projects and learn new technologies.",
	},
	{
		id: "hardware-track",
		category: "registration",
		question: "Is there a hardware track?",
		answer: "Yes, more details will be released soon!",
	},

	// Logistics
	{
		id: "what-to-bring",
		category: "logistics",
		question: "What should I bring?",
		answer: (
			<ul className="m-0 list-disc pl-5">
				<li>A laptop or other device, plus its charger</li>
				<li>A refillable water bottle</li>
				<li>Earphones and any peripherals you like</li>
				<li>Scratch paper for whiteboarding</li>
				<li>A positive attitude and a willingness to try something new</li>
			</ul>
		),
	},
	{
		id: "transportation-or-lodging",
		category: "logistics",
		question: "Do you provide transportation or lodging?",
		answer:
			"No. All attendees, including UCI students, arrange their own transportation to UC Irvine and their own place to stay between event days. The venue closes overnight.",
	},
	{
		id: "where-to-park",
		category: "logistics",
		question: "Where do I park?",
		// TODO: Link "this" to the SCPS parking permit info URL from the FAQ doc.
		answer:
			"The closest parking is available at the Student Center Parking Structure (SCPS). Note: you will need a parking permit; check UCI Transportation for more information.",
	},
	{
		id: "will-food-be-provided",
		category: "logistics",
		question: "Will food be provided?",
		answer: (
			<>
				<p className="m-0">
					Yes! We’ll serve these meals, plus snacks and drinks throughout, at no
					cost, for hackers, judges, mentors, and volunteers:
				</p>
				<ul className="mt-2 mb-3 list-disc pl-5">
					<li>Friday: dinner</li>
					<li>Saturday: breakfast, lunch, and dinner</li>
					<li>Sunday: breakfast</li>
				</ul>
				<p className="m-0">
					Be sure to list any dietary restrictions on your application so we can
					accommodate.
				</p>
			</>
		),
	},

	// Other (Judging, Conduct, and Support)
	{
		id: "visa-or-invitation-letters",
		category: "other",
		question: "Are you able to provide visa or invitation letters?",
		answer:
			"We aren’t able to provide visa sponsorship or invitation letters for hackers, judges, mentors, or volunteers.",
	},
	{
		id: "another-question",
		category: "other",
		question: "I have another question!",
		answer: (
			<>
				Email us at{" "}
				<a
					href={`mailto:${CONTACT_EMAIL}`}
					className="underline hover:text-ih-blue"
				>
					{CONTACT_EMAIL}
				</a>
				. We look forward to hearing from you!
			</>
		),
	},
];

/* ------------------------------------------------------------------------ */
/* Static pieces of the checkout scene (server rendered)                     */
/* ------------------------------------------------------------------------ */

interface ConveyorBeltProps {
	belt: FAQLayout["belt"];
	u: Unit;
}

/** Full-bleed checkout belt (Figma: "Conveyer Belt", 1920px wide). */
function ConveyorBelt({ belt, u }: ConveyorBeltProps) {
	return (
		<div
			aria-hidden="true"
			className="pointer-events-none absolute left-1/2 w-screen -translate-x-1/2 bg-[#c6c4c0]"
			style={{ top: u(belt.top), height: u(belt.height) }}
		>
			<div
				className="absolute inset-x-0 top-0 bg-[#898989]"
				style={{
					height: u(belt.rail),
					boxShadow: `0 ${u(3)} ${u(4)} rgba(49, 49, 49, 0.25)`,
				}}
			/>
			<div
				className="absolute inset-x-0 bottom-0 bg-[#898989]"
				style={{
					height: u(belt.rail),
					boxShadow: `0 -${u(3)} ${u(4)} rgba(49, 49, 49, 0.25)`,
				}}
			/>
		</div>
	);
}

interface PlacedImageProps {
	item: PlacedItem;
	u: Unit;
	className?: string;
	style?: React.CSSProperties;
}

/** An illustration positioned by its center point in design units. */
function PlacedImage({ item, u, className = "", style }: PlacedImageProps) {
	const { src, cx, cy, width, height, rotate, flipY } = item;
	return (
		<Image
			src={src}
			alt=""
			aria-hidden="true"
			draggable={false}
			className={`pointer-events-none absolute max-w-none select-none ${className}`}
			style={{
				left: u(cx - width / 2),
				top: u(cy - height / 2),
				width: u(width),
				height: u(height),
				transform: `rotate(${rotate}deg)${flipY ? " scaleY(-1)" : ""}`,
				...style,
			}}
		/>
	);
}

interface FAQHeaderProps {
	header: FAQLayout["header"];
	u: Unit;
	headingId: string;
}

/** Receipt paper sticking out of the register with the "FAQ's" heading. */
function FAQHeader({ header, u, headingId }: FAQHeaderProps) {
	const { paper, paperClipY, title, redLine, slotLine } = header;

	return (
		<>
			{/* paper is clipped where it disappears into the register's slot */}
			<div
				aria-hidden="true"
				className="pointer-events-none absolute z-10 overflow-hidden"
				style={{
					left: u(paper.left),
					top: u(paper.top),
					width: u(paper.width),
					height: u(paperClipY - paper.top),
				}}
			>
				<Image
					src={headerPaper}
					alt=""
					draggable={false}
					className="absolute left-0 top-0 max-w-none -scale-y-100"
					style={{ width: u(paper.width), height: u(paper.height) }}
				/>
			</div>

			<h2
				id={headingId}
				className="absolute z-10 m-0 -translate-x-1/2 whitespace-nowrap font-londrina font-normal leading-normal text-ih-green [text-shadow:0px_2px_4px_rgba(0,0,0,0.25)]"
				style={{
					left: u(title.cx),
					top: u(title.top),
					fontSize: u(title.fontSize),
					letterSpacing: u(title.tracking),
				}}
			>
				FAQ&rsquo;s
			</h2>

			<Image
				src={headerRedLine}
				alt=""
				aria-hidden="true"
				draggable={false}
				className="pointer-events-none absolute z-10 max-w-none"
				style={{
					left: u(redLine.cx - redLine.width / 2),
					top: u(redLine.cy - redLine.height / 2),
					width: u(redLine.width),
					height: u(redLine.height),
					transform: `rotate(${redLine.rotate}deg)`,
				}}
			/>

			<Image
				src={headerSlotLine}
				alt=""
				aria-hidden="true"
				draggable={false}
				className="pointer-events-none absolute z-10 max-w-none"
				style={{
					left: u(slotLine.left),
					top: u(slotLine.top),
					width: u(slotLine.width),
					height: u(slotLine.height),
				}}
			/>
		</>
	);
}

interface EmailTagProps {
	placement: FAQLayout["header"]["tag"];
	u: Unit;
}

/** Pink price-tag sticker on the register (Figma: "tag" 1432:946). */
function EmailTag({ placement, u }: EmailTagProps) {
	const { cx, cy, scale: s } = placement;
	// Figma export is 124×127 (112px circle centered at 59.57, 59.57 with drop shadow)
	const w = 124 * s;
	const h = 127 * s;
	const size = 112 * s;

	return (
		<a
			href={`mailto:${CONTACT_EMAIL}`}
			aria-label={`Email ${CONTACT_EMAIL} with additional questions`}
			className="group absolute z-20 block rounded-full transition-transform duration-200 ease-out hover:scale-[1.06] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ih-blue active:scale-[0.97]"
			style={{
				left: u(cx - size / 2),
				top: u(cy - size / 2),
				width: u(size),
				height: u(size),
			}}
		>
			<Image
				src={emailTag}
				alt=""
				draggable={false}
				className="pointer-events-none absolute max-w-none"
				style={{
					left: u(-3.57 * s),
					top: u(-3.57 * s),
					width: u(w),
					height: u(h),
				}}
			/>
		</a>
	);
}

/* ------------------------------------------------------------------------ */
/* Scene                                                                     */
/* ------------------------------------------------------------------------ */

/**
 * The checkout scene drawn in Figma units (see faqLayout.ts). The desktop
 * scene matches the Figma frames 1:1; the mobile one re-arranges the same
 * pieces for portrait screens.
 */
function FAQScene({ layoutName }: { layoutName: LayoutName }) {
	const layout = FAQ_LAYOUTS[layoutName];
	const u = makeUnit(layout.base);
	const ids = getFAQIds(layoutName);
	const { basket: basketPlacement, divider } = layout;

	return (
		<div
			role="region"
			aria-labelledby={ids.heading}
			className="relative mx-auto w-full [container-type:inline-size]"
			style={{ maxWidth: layout.maxWidth }}
		>
			<div className="relative" style={{ height: u(layout.stageHeight) }}>
				<ConveyorBelt belt={layout.belt} u={u} />

				<CategoryRegister layoutName={layoutName} />
				<FAQHeader header={layout.header} u={u} headingId={ids.heading} />
				<EmailTag placement={layout.header.tag} u={u} />

				<ConveyorTrack
					layoutName={layoutName}
					checkout={
						<>
							<AnswerReceipt layoutName={layoutName} />
							{layout.sideItems.map((item, i) => (
								<PlacedImage key={i} item={item} u={u} />
							))}
						</>
					}
				>
					<Image
						src={basket}
						alt=""
						aria-hidden="true"
						draggable={false}
						className="pointer-events-none absolute max-w-none select-none"
						style={{
							left: u(basketPlacement.cx - basketPlacement.width / 2),
							top: u(basketPlacement.cy - basketPlacement.height / 2),
							width: u(basketPlacement.width),
							height: u(basketPlacement.height),
							// the mobile basket is turned 90deg around its center
							transform: `rotate(${basketPlacement.rotate}deg)`,
						}}
					/>
					{layout.groceries.map((item, i) => (
						<PlacedImage key={i} item={item} u={u} />
					))}

					<FAQList layoutName={layoutName} />

					{/* checkout divider */}
					<Image
						src={conveyorDivider}
						alt=""
						aria-hidden="true"
						draggable={false}
						className="pointer-events-none absolute max-w-none select-none"
						style={{
							left: u(divider.cx - divider.width / 2),
							top: u(divider.cy - divider.height / 2),
							width: u(divider.width),
							height: u(divider.height),
						}}
					/>
				</ConveyorTrack>
			</div>
		</div>
	);
}

const FAQ = () => {
	return (
		<FAQProvider faqs={FAQS}>
			<section
				id="faq"
				aria-label="Frequently asked questions"
				className="relative w-full overflow-hidden bg-cream"
			>
				{/* the illustration is re-composed for portrait screens */}
				<div className="lg:hidden">
					<FAQScene layoutName="mobile" />
				</div>
				<div className="hidden lg:block">
					<FAQScene layoutName="desktop" />
				</div>
			</section>
		</FAQProvider>
	);
};

export default FAQ;
