import { Checkbox } from "@bigtablet/design-system";

export default function Example() {
	return (
		<div style={{ display: "flex", alignItems: "center", gap: 16 }}>
			<Checkbox size="sm" label="sm" defaultChecked />
			<Checkbox size="md" label="md" defaultChecked />
			<Checkbox size="lg" label="lg" defaultChecked />
		</div>
	);
}
