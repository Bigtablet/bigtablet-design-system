import { Avatar, Button, Stack } from "@bigtablet/design-system";

export default function Example() {
	return (
		<Stack direction="horizontal" align="center" justify="between" gap={12}>
			<Stack direction="horizontal" align="center" gap={8}>
				<Avatar name="홍길동" size="sm" />
				<span>홍길동</span>
			</Stack>
			<Button size="sm" variant="outline">
				초대
			</Button>
		</Stack>
	);
}
