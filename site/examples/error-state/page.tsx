import { Button, ErrorState } from "@bigtablet/design-system";

// 화면 전체 - 페이지를 통째로 못 그릴 때 (error boundary 대체 화면)
export default function Example() {
	return (
		<ErrorState
			title="페이지를 불러오지 못했습니다"
			description="네트워크 연결을 확인한 뒤 다시 시도해 주세요"
			action={<Button>다시 시도</Button>}
		/>
	);
}
