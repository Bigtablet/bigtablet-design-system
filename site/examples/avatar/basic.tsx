import { Avatar } from "@bigtablet/design-system";

export default function Example() {
	return (
		<div style={{ display: "flex", alignItems: "center", gap: 12 }}>
			<Avatar name="홍길동" size="xs" />
			<Avatar name="홍길동" size="sm" />
			<Avatar name="김지원" size="md" />
			<Avatar src="images/avatar-sample.svg" name="이수아" size="lg" />
			<Avatar name="Bigtablet" size="xl" shape="square" />
		</div>
	);
}
