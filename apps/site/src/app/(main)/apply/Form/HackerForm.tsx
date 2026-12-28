import BaseForm from "@/lib/components/forms/shared/BaseForm";
import styles from "@/lib/components/forms/shared/BaseForm.module.scss";
import ResumeInformation from "@/lib/components/forms/shared/ResumeInformation";

import ProfileInformation from "./ProfileInformation";
import ExtraQuestions from "@/lib/components/forms/shared/ExtraQuestions";
import BasicInformation from "./HackerBasicInformation";

export default function HackerForm() {
	return (
		<BaseForm applicationType="Hacker" applyPath="/api/user/apply">
			{/*
				RESTORE BEFORE PR
			<div className="w-11/12">
				<p className="text-lg">
					[Note] If you have any questions about IrvineHacks, please email{" "}
					<b>
						<span>irvinehacks2026</span>
						<span>@gmail.com</span>
					</b>
					.
				</p>
			</div>
			<AgeInformation /> */}
			<div className={styles.card}>
				<BasicInformation />
			</div>
			<ExtraQuestions />
			<ProfileInformation
				resume={<ResumeInformation isRequired variant="card" />}
			/>
		</BaseForm>
	);
}
