import { Textarea } from "@bigtablet/design-system";

export default function Example() {
	return (
		<div style={{ maxWidth: 480 }}>
			<Textarea label="메모" defaultValue="마감된 주문이라 고칠 수 없습니다" minRows={2} disabled />
		</div>
	);
}
