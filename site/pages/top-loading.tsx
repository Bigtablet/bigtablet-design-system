import type { DocPage } from "../docs";

export const topLoading: DocPage = {
	slug: "top-loading",
	category: "로딩",
	order: 3,
	title: "TopLoading",
	name: "상단 로딩 바",
	summary: "화면 맨 위에 붙는 얇은 진행 줄입니다.",
	when: [
		["페이지 이동 · 큰 저장", "TopLoading", true],
		["영역 하나의 대기", "Spinner · Skeleton", false],
	],
	examples: [{ id: "top-loading/basic", title: "불러오기" }],
	props: "TopLoadingProps",
	notes: [
		"`progress`(0~100)를 주면 그 값만큼, 없으면 끝을 모르는 진행으로 흐릅니다. `isLoading` 이 false 가 되면 끝까지 채운 뒤 흐려지며 사라집니다",
		"불러오기가 겹칠 수 있으면 진행 중인 건수를 세어 0 일 때만 끕니다 - 먼저 끝난 쪽이 줄을 끄지 않게",
	],
};
