"use client";

import { ChangeEvent, useState } from "react";

import OutputFeedBack from "./ResumeOutputFeedback";
import RequiredAsterisk from "@/lib/components/forms/RequiredAsterisk";
import styles from "@/lib/components/forms/inputs.module.scss";

class InvalidFile extends Error {
	constructor(message: string) {
		super(message);
		this.name = "InvalidFile";
	}
}

interface ResumeInformationProps {
	isRequired?: boolean;
	hidden?: boolean;
	labelText?: string;
	buttonText?: string;
}

export default function ResumeInformation({
	isRequired,
	hidden,
	labelText,
	buttonText,
}: ResumeInformationProps) {
	const [resumePath, setResumePath] = useState<string>("");
	const [errorMessage, setErrorMessage] = useState<string>("");

	const handleFileUpload = (event: ChangeEvent<HTMLInputElement>) => {
		event.preventDefault();

		setErrorMessage("");
		setResumePath("");

		const file = event.target.files ? event.target.files[0] : null;
		try {
			handleFile(file);
		} catch {
			event.target.value = "";
		}
	};

	const handleFile = (file: File | null) => {
		if (!file) throw new TypeError();

		const extension = file.name.split(".").pop();
		if (extension !== "pdf") {
			setErrorMessage("Invalid file format");
			throw new InvalidFile("Invalid file format");
		}

		if (file.size > 500000) {
			setErrorMessage("Invalid file size (file size exceeds 0.5 MB)");
			throw new InvalidFile("Invalid file size");
		}
		setResumePath(file.name);
	};

	return (
		<div
			className={`${hidden ? "hidden" : ""} relative flex flex-col items-start`}
		>
			<h3 className={`${styles.label} mb-[18px]`}>
				Upload your resume: {isRequired && <RequiredAsterisk />}
			</h3>
			<label
				htmlFor="resume_upload"
				className={`${styles.selectBox} flex items-center justify-center`}
			>
				Select a file
			</label>
			<input
				className="absolute opacity-0"
				name="resume"
				id="resume_upload"
				type="file"
				accept="application/pdf"
				onChange={handleFileUpload}
				required={isRequired}
			/>
			<OutputFeedBack errorMessage={errorMessage} resumePath={resumePath} />
		</div>
	);
}
