import Container from "@cloudscape-design/components/container";
import Header from "@cloudscape-design/components/header";
import ColumnLayout from "@cloudscape-design/components/column-layout";

import {
	CUP_SIZES,
	CupSize,
	FLAVORS,
	Flavor,
	TOPPINGS,
	Topping,
} from "@/lib/components/forms/shared/SlurpeeBuilder/options";

interface SlurpeeDisplayProps {
	cupSize: CupSize;
	flavor: Flavor;
	toppings: Topping[];
	straws: number;
	name: string;
}

export default function SlurpeeDisplay({
	cupSize,
	flavor,
	toppings,
	straws,
	name,
}: SlurpeeDisplayProps) {
	const size = CUP_SIZES.find(({ value }) => value === cupSize);
	const drink = FLAVORS.find(({ value }) => value === flavor);
	const toppingLabels = TOPPINGS.filter(({ value }) =>
		toppings.includes(value),
	).map(({ name, trait }) => `${name} (${trait})`);

	return (
		<Container header={<Header variant="h2">Slurpee</Header>}>
			<ColumnLayout columns={4} variant="text-grid">
				<div>
					<h4>Name</h4>
					<p>{name}</p>
				</div>
				<div>
					<h4>Cup Size</h4>
					<p>{size ? `${size.label} (${size.caption})` : cupSize}</p>
				</div>
				<div>
					<h4>Flavor</h4>
					<p>{drink ? `${drink.drink} (${drink.trait})` : flavor}</p>
				</div>
				<div>
					<h4>Straws</h4>
					<p>{straws}</p>
				</div>
			</ColumnLayout>
			<h4>Toppings</h4>
			<p>{toppingLabels.join(", ")}</p>
		</Container>
	);
}
