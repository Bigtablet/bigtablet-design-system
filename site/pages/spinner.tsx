import type { DocPage } from "../docs";

export const spinner: DocPage = {
	slug: "spinner",
	category: "로딩",
	order: 0,
	title: "Spinner",
	name: "스피너",
	summary: "돌아가는 로딩 표시입니다.",
	when: [
		["버튼 · 작은 영역의 짧은 대기", "Spinner", true],
		["모양을 아는 내용", "Skeleton", false],
	],
	examples: [{ id: "spinner/basic", title: "크기" }],
	props: "SpinnerProps",
	notes: [
		"무엇을 기다리는지 `ariaLabel`(또는 HTML `aria-label`)로 알려 줍니다",
		"옆 아이콘과 크기를 맞출 때는 `iconSize` 토큰을 줍니다 - 기본 24 는 Icon 기본과 같습니다",
		'스피너마다 `role="status"` 라 한 화면에 여러 개면 스크린리더가 여러 번 읽습니다 - 한 영역에는 하나만 둡니다',
	],
};
