import { iconSize, Spinner } from "@bigtablet/design-system";

// 옆 아이콘 · 글자와 맞출 때는 iconSize 토큰으로 - 무엇을 기다리는지 aria-label 로 알려 줍니다
export default function Example() {
	return (
		<div style={{ display: "flex", alignItems: "center", gap: 16 }}>
			<Spinner size={iconSize.sm} aria-label="저장하는 중" />
			<Spinner size={iconSize.lg} aria-label="목록을 불러오는 중" />
			<Spinner size={iconSize.xl} aria-label="주문을 불러오는 중" />
		</div>
	);
}
