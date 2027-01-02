"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import clsx from "clsx";
import {
	AnimationPlaybackControls,
	MotionConfig,
	animate,
	motion,
	useMotionValue,
	useReducedMotion,
} from "framer-motion";

import Textfield from "@/lib/components/forms/Textfield";
import {
	DraftFieldValue,
	useDraftContext,
} from "@/lib/components/forms/shared/DraftContext";
import SlurpeeOption from "./SlurpeeOption";
import SlurpeePreview from "./SlurpeePreview";
import SlurpeeReceipt from "./SlurpeeReceipt";
import { FINISH_SECONDS } from "./finishTimeline";
import {
	CUP_SIZES,
	FLAVORS,
	STRAW_COUNTS,
	Slurpee,
	StrawCount,
	TOPPINGS,
	Topping,
} from "./options";

export type Variant = "hacker" | "volunteer" | "mentor";
type StepKey = "size" | "flavor" | "toppings" | "straws" | "name";

const STEPS: Record<StepKey, { title: string; subtitle: string }> = {
	size: {
		title: "Pick your Cup Size",
		subtitle: "How many hackathons have you been to?",
	},
	flavor: {
		title: "Choose your Flavors",
		subtitle: "What do you bring to a team?",
	},
	toppings: {
		title: "Add your Toppings",
		subtitle: "What areas are you most interested in?",
	},
	straws: {
		title: "Grab your Straws",
		subtitle: "How many teammates do you have in mind?",
	},
	name: {
		title: "Name your Slurpee!",
		subtitle: "Make it fun. It goes on your cup.",
	},
};

const DEFAULT_STRAWS: StrawCount = 1;

const FRQ_PROMPT =
	"Now that you've built your Slurpee, explain your choices, what they say about you, and/or what you hope to get out of IrvineHacks. Note: You can pick certain part(s) of your Slurpee to describe here; you need not discuss every part, though you are welcome to if you wish!";

type FormField = HTMLInputElement | HTMLTextAreaElement;

const FIELD_NAMES: Record<keyof Slurpee, string> = {
	size: "slurpee_cup_size",
	flavor: "slurpee_flavor",
	toppings: "slurpee_toppings",
	straws: "slurpee_straws",
	name: "slurpee_name",
};

function findOption<T extends string | number>(
	options: { value: T }[],
	saved: DraftFieldValue | undefined,
): T | null {
	return (
		options.find(({ value }) => String(value) === String(saved))?.value ?? null
	);
}

function restoreSlurpee(
	saved: Record<string, DraftFieldValue> | undefined,
	isHacker: boolean,
): Slurpee {
	const toppings = saved?.[FIELD_NAMES.toppings];
	const name = saved?.[FIELD_NAMES.name];
	return {
		size: findOption(CUP_SIZES, saved?.[FIELD_NAMES.size]),
		flavor: findOption(FLAVORS, saved?.[FIELD_NAMES.flavor]),
		toppings: TOPPINGS.map(({ value }) => value).filter(
			(value) => Array.isArray(toppings) && toppings.includes(value),
		),
		straws: isHacker
			? findOption(STRAW_COUNTS, saved?.[FIELD_NAMES.straws])
			: DEFAULT_STRAWS,
		name: typeof name === "string" ? name : "",
	};
}

interface SlurpeeBuilderProps {
	variant: Variant;
}

export default function SlurpeeBuilder({ variant }: SlurpeeBuilderProps) {
	const isHacker = variant === "hacker";
	const steps: StepKey[] = isHacker
		? ["size", "flavor", "toppings", "straws", "name"]
		: ["size", "flavor", "toppings", "name"];

	const draftContext = useDraftContext();
	const [step, setStep] = useState(0);
	const [finished, setFinished] = useState(false);
	const finishTime = useMotionValue(FINISH_SECONDS);
	const finishAnimation = useRef<AnimationPlaybackControls | null>(null);
	const reduceMotion = useReducedMotion();
	const previewRef = useRef<HTMLDivElement>(null);
	const [slurpee, setSlurpee] = useState<Slurpee>(() =>
		restoreSlurpee(draftContext?.initialValues, isHacker),
	);

	const stepRefs = useRef<(HTMLDivElement | null)[]>([]);
	const firstToppingRef = useRef<HTMLInputElement>(null);
	const pendingInvalid = useRef<FormField | null>(null);

	useEffect(() => {
		firstToppingRef.current?.setCustomValidity(
			slurpee.toppings.length ? "" : "Please pick at least one topping.",
		);
	}, [slurpee.toppings]);

	useEffect(() => {
		const field = pendingInvalid.current;
		if (!field) return;
		pendingInvalid.current = null;
		field.reportValidity();
	}, [step, finished]);

	useEffect(() => () => finishAnimation.current?.stop(), []);

	const update = (changes: Partial<Slurpee>) => {
		setSlurpee((prev) => ({ ...prev, ...changes }));
		for (const [key, value] of Object.entries(changes)) {
			if (value !== null) {
				draftContext?.setValue(FIELD_NAMES[key as keyof Slurpee], value);
			}
		}
	};

	const toggleTopping = (topping: Topping) =>
		update({
			toppings: slurpee.toppings.includes(topping)
				? slurpee.toppings.filter((t) => t !== topping)
				: [...slurpee.toppings, topping],
		});

	const isCurrentStepValid = () => {
		const fields =
			stepRefs.current[step]?.querySelectorAll<FormField>("input") ?? [];
		return Array.from(fields).every((field) => field.reportValidity());
	};

	const goNext = () => {
		if (!isCurrentStepValid()) return;
		if (step < steps.length - 1) setStep(step + 1);
		else finish();
	};

	const skipAnimation = () => {
		finishAnimation.current?.stop();
		finishAnimation.current = null;
		finishTime.set(FINISH_SECONDS);
	};

	const finish = () => {
		setFinished(true);
		previewRef.current?.scrollIntoView({
			behavior: reduceMotion ? "auto" : "smooth",
			block: "nearest",
		});
		if (reduceMotion) return;
		finishTime.set(0);
		finishAnimation.current = animate(finishTime, FINISH_SECONDS, {
			duration: FINISH_SECONDS,
			ease: "linear",
		});
	};

	const edit = () => {
		skipAnimation();
		setFinished(false);
		setStep(0);
	};

	// When the application is submitted with an unfinished builder, the browser can't
	// show an error on a hidden step, so jump to that step and report it there
	const handleInvalid = (event: FormEvent<HTMLDivElement>) => {
		const field = event.target as FormField;
		const fieldStep = stepRefs.current.findIndex((el) => el?.contains(field));
		if (fieldStep === -1 || pendingInvalid.current) return;
		if (fieldStep === step && !finished) return;
		pendingInvalid.current = field;
		skipAnimation();
		setFinished(false);
		setStep(fieldStep);
	};

	const renderStep = (key: StepKey) => {
		switch (key) {
			case "size":
				return (
					<div className="mt-[32px] grid w-full grid-cols-3 gap-3">
						{CUP_SIZES.map(({ value, letter, label, caption }) => (
							<SlurpeeOption
								key={value}
								type="radio"
								name="slurpee_cup_size"
								value={value}
								checked={slurpee.size === value}
								onChange={() => update({ size: value })}
								required
								className="flex h-[132px] flex-col items-center justify-center rounded-[30px] px-1 pb-[11px] pt-[2px]"
							>
								<span className="text-[40px] font-black leading-tight">
									{letter}
								</span>
								<span className="text-[25px] font-bold leading-tight max-sm:text-[20px]">
									{label}
								</span>
								<span className="text-[14px] [@container(min-width:935px)]:text-[18px]">
									{caption}
								</span>
							</SlurpeeOption>
						))}
					</div>
				);
			case "flavor":
				return (
					<div className="mt-[11px] flex w-full max-w-[350px] flex-col gap-3">
						{FLAVORS.map(({ value, drink, trait, colorClass }) => (
							<SlurpeeOption
								key={value}
								type="radio"
								name="slurpee_flavor"
								value={value}
								checked={slurpee.flavor === value}
								onChange={() => update({ flavor: value })}
								required
								className="flex min-h-[46px] items-center gap-[10px] rounded-full px-[18px] py-[6px] text-left text-[18px]"
							>
								<OptionDot colorClass={colorClass} />
								<span>
									<b>{drink}</b> · {trait}
								</span>
							</SlurpeeOption>
						))}
					</div>
				);
			case "toppings":
				return (
					<div className="mt-[8px] flex w-full max-w-[350px] flex-col gap-3">
						{TOPPINGS.map(({ value, name, trait, colorClass }, i) => (
							<SlurpeeOption
								key={value}
								type="checkbox"
								name="slurpee_toppings"
								value={value}
								checked={slurpee.toppings.includes(value)}
								onChange={() => toggleTopping(value)}
								inputRef={i === 0 ? firstToppingRef : undefined}
								className="flex min-h-[46px] items-center gap-[10px] rounded-full px-[18px] py-[6px] text-left text-[18px]"
							>
								<OptionDot colorClass={colorClass} />
								<span>
									<b>{name}</b> · {trait}
								</span>
							</SlurpeeOption>
						))}
					</div>
				);
			case "straws":
				return (
					<div className="mt-[15px] grid w-full max-w-[312px] grid-cols-2 gap-x-4 gap-y-[13px]">
						{STRAW_COUNTS.map(({ value, caption }) => (
							<SlurpeeOption
								key={value}
								type="radio"
								name="slurpee_straws"
								value={value}
								checked={slurpee.straws === value}
								onChange={() => update({ straws: value })}
								required
								className="flex h-[130px] flex-col items-center justify-center rounded-[30px]"
							>
								<span className="text-[40px] font-black leading-tight">
									{value}
								</span>
								<span className="text-[18px]">{caption}</span>
							</SlurpeeOption>
						))}
					</div>
				);
			case "name":
				return (
					<input
						type="text"
						name="slurpee_name"
						value={slurpee.name}
						onChange={(e) => update({ name: e.target.value })}
						placeholder="e.g. The Best Slurpee in Irvine"
						maxLength={50}
						required
						className="mt-[40px] w-full border-0 border-b-[3px] border-solid border-black bg-transparent px-[6px] pb-[6px] text-[20px] text-black outline-none placeholder:text-black/70 focus-visible:border-action-blue"
					/>
				);
		}
	};

	return (
		<MotionConfig reducedMotion="user">
			<div className="flex w-full flex-col items-center font-nunito text-black [container-type:inline-size]">
				<div
					onInvalidCapture={handleInvalid}
					onClick={finished ? skipAnimation : undefined}
					className="flex w-full max-w-[935px] flex-col items-center gap-8 rounded-[30px] border-2 border-solid border-black bg-cream p-4 sm:p-8 [@container(min-width:750px)]:flex-row [@container(min-width:750px)]:items-end [@container(min-width:750px)]:justify-center [@container(min-width:935px)]:gap-[63px] [@container(min-width:935px)]:pl-[67px]"
				>
					<div
						ref={previewRef}
						className="shrink-0 scroll-mt-32 lg:scroll-mt-[270px] max-sm:h-[362px] [@container(min-width:750px)]:mb-[33px]"
					>
						<SlurpeePreview
							slurpee={slurpee}
							pourTime={finishTime}
							className="origin-top max-sm:scale-[0.7]"
						/>
					</div>

					<div className="grid w-full max-w-[528px] grid-cols-1">
						<motion.div
							initial={false}
							animate={
								finished
									? { opacity: 0, x: 40, transitionEnd: { display: "none" } }
									: { display: "flex", opacity: 1, x: 0 }
							}
							transition={{ duration: 0.25, ease: "easeOut" }}
							className="flex min-h-[591px] w-full flex-col items-center rounded-[30px] [grid-area:1/1] border-2 border-solid border-black bg-white px-4 pb-[38px] pt-[31px] text-center sm:px-[25px]"
						>
							{steps.map((key, i) => (
								<motion.div
									key={key}
									ref={(el) => (stepRefs.current[i] = el)}
									initial={false}
									animate={{
										opacity: i === step ? 1 : 0,
										x: i === step ? 0 : i < step ? -40 : 40,
									}}
									transition={{ duration: 0.25, ease: "easeOut" }}
									className={clsx(
										"w-full flex-col items-center",
										i === step ? "flex" : "hidden",
									)}
								>
									<p className="m-0 text-[20px] font-semibold text-action-blue">
										Step {i + 1} of {steps.length}
									</p>
									<p className="m-0 pt-[27px] text-[36px] font-bold leading-tight max-sm:text-[30px]">
										{STEPS[key].title}
									</p>
									<p className="m-0 text-[20px]">{STEPS[key].subtitle}</p>
									{renderStep(key)}
								</motion.div>
							))}
							{!isHacker && (
								<input
									type="hidden"
									name="slurpee_straws"
									value={DEFAULT_STRAWS}
								/>
							)}

							<div className="mt-auto flex max-w-full gap-4 pt-[28px]">
								{step > 0 && (
									<button
										type="button"
										onClick={() => setStep(step - 1)}
										className="h-[45px] w-[174px] border-2 border-solid border-black bg-white text-[24px] font-bold text-black transition-transform duration-150 hover:scale-105 motion-reduce:transition-none motion-reduce:hover:transform-none max-sm:w-[130px]"
									>
										Back
									</button>
								)}
								<button
									type="button"
									onClick={goNext}
									className="h-[45px] w-[174px] border-2 border-solid border-black bg-slurpee-button text-[24px] font-bold text-black transition-transform duration-150 hover:scale-105 motion-reduce:transition-none motion-reduce:hover:transform-none max-sm:w-[130px]"
								>
									{step === steps.length - 1 ? "Finish" : "Next"}
								</button>
							</div>
						</motion.div>
						{finished && (
							<SlurpeeReceipt
								slurpee={slurpee}
								showStraws={isHacker}
								time={finishTime}
								onEdit={edit}
							/>
						)}
					</div>
				</div>

				{isHacker && (
					<Textfield
						name="frq_slurpee"
						labelText={`${FRQ_PROMPT} (75 words max)`}
						containerClass="mt-8 flex w-full max-w-[935px] flex-col"
						maxWordCount={75}
						isRequired
					/>
				)}
			</div>
		</MotionConfig>
	);
}

function OptionDot({ colorClass }: { colorClass: string }) {
	return (
		<span
			className={clsx(
				"h-[28px] w-[28px] shrink-0 rounded-full border-2 border-solid border-black",
				colorClass,
			)}
		/>
	);
}
