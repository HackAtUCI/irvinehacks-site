"use client";

import {
	FormEvent,
	PropsWithChildren,
	ReactNode,
	useCallback,
	useEffect,
	useState,
} from "react";
import axios from "axios";

import hasDeadlinePassed from "@/lib/utils/hasDeadlinePassed";
import useDraftAutosave from "@/lib/utils/useDraftAutosave";

import { DraftContext, DraftFieldValue } from "./DraftContext";
import styles from "./BaseForm.module.scss";

interface DraftResponse {
	draft_application_data: {
		application_type: string;
		fields: Record<string, DraftFieldValue>;
	} | null;
}

// Ensure this array matches FIELDS_SUPPORTING_OTHER in ApplicationData.py
const FIELDS_WITH_OTHER = [
	"pronouns",
	"ethnicity",
	"school",
	"major",
	"tech_experienced_technologies",
	"hardware_experienced_technologies",
	"design_experienced_tools",
	"dietary_restrictions",
	"ih_reference",
	"areas_interested",
	"education_level",
];

interface BaseFormProps {
	applicationType: "Hacker" | "Mentor" | "Volunteer";
	applyPath: string;
	previewOnly?: boolean;
	submittedContent?: ReactNode;
}

export default function BaseForm({
	applicationType,
	applyPath,
	previewOnly = false,
	submittedContent,
	children,
}: PropsWithChildren<BaseFormProps>) {
	const [submitting, setSubmitting] = useState(false);
	const [submitted, setSubmitted] = useState(false);
	const [sessionExpired, setSessionExpired] = useState(false);
	const [fields, setFields] = useState<Record<string, DraftFieldValue>>({});
	const [hasUserEdited, setHasUserEdited] = useState(false);
	const [draftLoaded, setDraftLoaded] = useState(false);

	// Hydrate textareas from any previously saved draft
	useEffect(() => {
		if (previewOnly) {
			setDraftLoaded(true);
			return;
		}

		axios
			.get<DraftResponse>("/api/user/application/draft", {
				params: { application_type: applicationType },
			})
			.then((res) => {
				const draft = res.data.draft_application_data;
				if (draft) {
					setFields(draft.fields);
				}
			})
			.catch((err) => {
				if (axios.isAxiosError(err) && err.response?.status === 401) {
					setSessionExpired(true);
				}
			})
			.finally(() => {
				setDraftLoaded(true);
			});
	}, [applicationType, previewOnly]);

	const handleSessionExpired = useCallback(() => {
		setSessionExpired(true);
	}, []);

	const setValue = useCallback(
		(name: string, value: DraftFieldValue) => {
			setFields((prev) => ({ ...prev, [name]: value }));
			if (!previewOnly) setHasUserEdited(true);
		},
		[previewOnly],
	);

	useDraftAutosave(
		applicationType,
		fields,
		hasUserEdited && !submitting && !submitted,
		handleSessionExpired,
	);

	const showSubmitted = () => {
		setSubmitted(true);
		window.scrollTo({ top: 0, behavior: "instant" });
	};

	const handleSubmit = async (
		event: FormEvent<HTMLFormElement>,
	): Promise<void> => {
		// Disable native post submission
		event.preventDefault();

		if (previewOnly) {
			if (submittedContent) showSubmitted();
			return;
		}

		// On the chance that a user presses submit after the deadline,
		// this check is to prevent the application from submitting
		// and to show the message that applications have closed
		if (hasDeadlinePassed()) {
			window.location.reload();
			return;
		}

		setSubmitting(true);
		setSessionExpired(false);

		const formData = new FormData(event.currentTarget);

		// Use other values when selected
		for (const field of FIELDS_WITH_OTHER) {
			const otherField = `_other_${field}`;
			const otherFieldValue = formData.get(otherField);

			formData.delete(otherField);

			const valuesWithoutOther = formData
				.getAll(field)
				.filter((value) => value !== "other");

			formData.delete(field);

			for (const value of valuesWithoutOther) formData.append(field, value);

			if (otherFieldValue) formData.append(field, otherFieldValue);
		}

		try {
			const res = await axios.post(applyPath, formData);
			if (res.status === 201) {
				console.log("Application submitted");

				if (submittedContent) {
					showSubmitted();
					return;
				}

				// Use window.location instead of router.push in order
				// to force reload the page to allow user identity to
				// update with the new status
				window.location.href = "/portal";
				return;
			}
		} catch (err) {
			console.error(err);
			if (axios.isAxiosError(err)) {
				if (err.response?.status === 401) {
					setSessionExpired(true);
				}
			}
		}

		setSubmitting(false);
	};

	const sessionExpiredMessage = (
		<p className="font-nunito m-0 w-full bg-white p-6 text-red-500">
			Your session has expired. Please{" "}
			<a href="/login" target="_blank" className="text-blue-600 underline">
				log in from a new tab
			</a>{" "}
			to restore your session and then try submitting again.
		</p>
	);

	if (submitted) return <>{submittedContent}</>;

	return (
		<form
			method="post"
			action={applyPath}
			encType="multipart/form-data"
			onSubmit={handleSubmit}
			className={`flex w-full flex-col items-center ${styles.form}`}
		>
			<input
				type="text"
				name="application_type"
				value={applicationType}
				readOnly
				hidden
			/>
			{/* each application renders its own ContinueButton in its last card */}
			<DraftContext.Provider
				value={{ initialValues: fields, setValue, submitting }}
			>
				{draftLoaded ? (
					children
				) : (
					<p className="text-white">Loading your draft...</p>
				)}
			</DraftContext.Provider>
			{sessionExpired && sessionExpiredMessage}
		</form>
	);
}
