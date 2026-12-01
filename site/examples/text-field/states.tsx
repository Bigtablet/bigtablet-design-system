import { TextField } from "@bigtablet/design-system";

export default function Example() {
	return (
		<div style={{ display: "grid", gap: 16, maxWidth: 360 }}>
			<TextField label="이메일" defaultValue="hello@bigtablet.com" disabled />
			<TextField label="가입일" defaultValue="2026. 3. 2." readOnly />
		</div>
	);
}
