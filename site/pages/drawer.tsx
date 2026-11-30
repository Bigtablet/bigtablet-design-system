import type { DocPage } from "../docs";

export const drawer: DocPage = {
	slug: "drawer",
	category: "오버레이",
	order: 1,
	title: "Drawer",
	name: "드로어",
	aka: "서랍 패널",
	summary: "옆이나 아래에서 나오는 패널입니다. 뒤 화면을 일부 보여 줍니다.",
	when: [
		["필터 · 상세 보기", "Drawer", true],
		["모바일 하단 시트", 'Drawer `placement="bottom"`', true],
		["가운데 대화 상자", "Modal", false],
	],
	examples: [
		{
			id: "drawer/filters",
			open: true,
			title: "필터 패널",
			desc: "적용한 값은 Drawer 밖에 두고, 열 때 고르는 중인 값을 거기에 맞춥니다 - 적용 없이 닫으면 버려집니다.",
		},
		{
			id: "drawer/bottom",
			title: "하단 시트",
			desc: '`placement="bottom"` - 모바일에서 아래에서 올라옵니다.',
		},
	],
	props: "DrawerProps",
	notes: ["포커스 트랩 · Esc 닫기 · 배경 스크롤 잠금은 Modal 과 같습니다"],
};
