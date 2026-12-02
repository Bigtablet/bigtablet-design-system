import { ImageCropper } from "@bigtablet/design-system";

export default function Example() {
	return (
		<ImageCropper
			// 문서 사이트에 함께 올린 그림 - 외부 사진을 불러오면 오프라인 · 차단 환경에서 빈 칸이 된다
			src="images/cropper-sample.svg"
			circular
			label="프로필 사진 자르기"
			hint="끌거나 방향키로 위치를, 슬라이더로 크기를 맞춥니다"
		/>
	);
}
