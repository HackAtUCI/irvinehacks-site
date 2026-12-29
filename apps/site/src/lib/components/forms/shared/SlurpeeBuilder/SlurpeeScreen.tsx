"use client";

import { useRef } from "react";

import ApplicationCard from "@/lib/components/forms/shared/ApplicationCard";
import ApplicationTitle from "@/lib/components/forms/shared/ApplicationTitle";
import ContinueButton from "@/lib/components/forms/shared/ContinueButton";
import SectionHeader from "@/lib/components/forms/shared/SectionHeader";
import SlurpeeBuilder, { Variant } from "./SlurpeeBuilder";

interface SlurpeeScreenProps {
	title: string;
	variant: Variant;
}

// The last screen of an application
export default function SlurpeeScreen({ title, variant }: SlurpeeScreenProps) {
	const submitRef = useRef<HTMLDivElement>(null);

	return (
		<ApplicationCard className="gap-[29px]">
			<ApplicationTitle>{title}</ApplicationTitle>
			<SectionHeader>Build Your Slurpee!</SectionHeader>
			<SlurpeeBuilder
				variant={variant}
				onFinish={() =>
					submitRef.current?.scrollIntoView({
						behavior: "smooth",
						block: "center",
					})
				}
			/>
			<div ref={submitRef} className="w-full">
				<ContinueButton text="Submit" />
			</div>
		</ApplicationCard>
	);
}
