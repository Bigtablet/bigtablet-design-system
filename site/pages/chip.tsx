import type { DocPage } from "../docs";

export const chip: DocPage = {
	slug: "chip",
	category: "라벨 · 아이콘",
	order: 1,
	title: "Chip",
	name: "칩",
	summary: "누르거나 지울 수 있는 작은 라벨입니다. `type` 으로 필터 · 입력 · 고정을 고릅니다.",
	when: [
		["누르면 바로 골라지는 필터", "Chip `selected`", true],
		["누르면 목록이 열리는 필터 (▼)", 'Chip `type="filter"`', true],
		["입력된 값을 지우기", 'Chip `type="input"`', true],
		["읽기만 하는 상태 표시", "Badge", false],
	],
	examples: [{ id: "chip/filter", title: "필터 · 입력" }],
	notes: [
		"칩을 지우면 그 칩에 있던 포커스가 사라집니다 - `onRemove` 에서 다음 칩이나 입력칸으로 포커스를 옮깁니다",
		"`size` 기본값은 `lg`(32px) 입니다 - md 28 · sm 24",
	],
	props: "ChipProps",
	playground: { base: { label: "디자인" }, omit: ["open", "removable"] },
};
