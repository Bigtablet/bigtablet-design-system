import type { DocPage } from "../docs";

export const skeleton: DocPage = {
	slug: "skeleton",
	category: "로딩",
	order: 1,
	title: "Skeleton",
	name: "스켈레톤",
	summary: "불러오는 동안 내용 자리를 회색 모양으로 잡아 둡니다.",
	when: [
		["모양을 아는 내용을 불러오는 중", "Skeleton", true],
		["모양을 모르거나 아주 짧은 대기", "Spinner", false],
		["표 불러오기", "Table `isLoading`", false],
	],
	examples: [
		{ id: "skeleton/card", title: "카드 자리" },
		{ id: "skeleton/line", title: "값 한 줄 자리" },
	],
	props: "SkeletonProps",
	notes: [
		'스켈레톤은 스크린리더에서 숨겨집니다 - 불러오는 중이라는 말은 영역 밖의 `role="status"` 문구로 알리고, 영역에는 `aria-busy="true"` 를 달아 다 바뀔 때까지 변경 공지를 미룹니다',
		'`variant="avatar"` 는 Avatar 기본처럼 원입니다. 네모 아바타 자리는 `radius="lg"`',
		'글자 한 줄을 기다리는 자리는 `variant="line"` 입니다 - 둘러싼 글자의 줄 높이와 기준선을 그대로 가져, 내용이 와도 아래가 밀리지 않고 옆 라벨도 움직이지 않습니다. `text` 는 12px 막대만 그립니다. SCSS 는 `token.skeleton_line` 믹스인',
	],
};
