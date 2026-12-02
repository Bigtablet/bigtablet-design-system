import { Switch } from "@bigtablet/design-system";

export default function Example() {
	return (
		<div style={{ display: "flex", alignItems: "center", gap: 16 }}>
			<Switch size="sm" defaultChecked aria-label="sm" />
			<Switch size="md" defaultChecked aria-label="md" />
			<Switch size="lg" defaultChecked aria-label="lg" />
		</div>
	);
}
