import SlurpeePreview from "@/lib/components/forms/shared/SlurpeeBuilder/SlurpeePreview";
import SlurpeeScreen from "@/lib/components/forms/shared/SlurpeeBuilder/SlurpeeScreen";
import { Slurpee } from "@/lib/components/forms/shared/SlurpeeBuilder/options";

const sizes = ["small", "medium", "large"] as const;
const base = { flavor: "explorer", toppings: ["software"] } as const;

export default function Page({ searchParams }: { searchParams: { all?: string } }) {
	if (searchParams.all)
		return (
			<div className="fixed inset-0 z-[9999] grid grid-cols-4 gap-4 overflow-auto bg-cream p-4">
				{sizes.flatMap((size, i) =>
					[0, 1, 2, 3].map((n) => (
						<SlurpeePreview
							key={size + n}
							slurpee={{ ...base, toppings: i === 1 ? ["industry", "design", "fun"] : ["software"], size, straws: n, name: `${size} ${n}` } as unknown as Slurpee}
						/>
					)),
				)}
			</div>
		);
	return (
		<div className="bg-form-page flex min-h-screen flex-col items-center">
			<div className="mx-auto w-[calc(100%-2rem)] max-w-[1224px] py-32 lg:w-[calc(100%-10rem)] lg:[zoom:0.8]">
				<SlurpeeScreen title="Hacker Application" variant="hacker" />
			</div>
		</div>
	);
}
