import { Button, EmptyState } from "@bigtablet/design-system";
import { Inbox } from "lucide-react";

export default function Example() {
	return (
		<EmptyState
			illustration={<Inbox />}
			title="아직 주문이 없습니다"
			description="첫 주문이 들어오면 여기에 보입니다"
			action={<Button variant="outline">상품 둘러보기</Button>}
		/>
	);
}
