import { MediaCard } from "@bigtablet/design-system";

export default function Example() {
	return (
		<div style={{ maxWidth: 320 }}>
			<MediaCard
				// 문서 사이트에 함께 올린 그림 - 외부 사진은 오프라인 · 차단 환경에서 빈 칸이 된다
				image={{ src: "images/cropper-sample.svg", alt: "산과 해가 있는 풍경 그림" }}
				eyebrow="사례"
				heading="카페 12곳이 주문 시간을 줄인 방법"
				meta="5분 읽기"
				bordered
				// 글 목록 카드는 누르면 글로 간다 - 카드 전체가 버튼이 되고 키보드로도 연다
				clickable
				onClick={() => window.open("https://example.com/cases/cafe", "_blank", "noopener")}
			/>
		</div>
	);
}
