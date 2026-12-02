import { Switch } from "@bigtablet/design-system";

export default function Example() {
	return (
		<div style={{ display: "flex", alignItems: "center", gap: 24 }}>
			<Switch defaultChecked disabled aria-label="켜진 채 잠김" />
			<Switch disabled aria-label="꺼진 채 잠김" />
		</div>
	);
}
