import type { DocPage } from "../docs";

export const dataView: DocPage = {
	slug: "data-view",
	category: "데이터",
	order: 1,
	title: "DataView",
	name: "목록 화면",
	summary:
		"목록 화면 한 덩어리입니다. 표 · 검색 · 선택 동작 · 페이지 · 로딩 · 빈 상태 · 오류를 함께 맡습니다.",
	when: [
		["관리 화면의 목록", "DataView", true],
		["표만 필요", "Table", false],
		["한 항목의 상세", "DescriptionList", false],
	],
	examples: [
		{
			id: "data-view/orders",
			title: "주문 목록",
			desc: "`query` 에 `{ data, isLoading, error, refetch }` 를 그대로 넘깁니다. React Query 결과와 모양이 같습니다.",
		},
		{
			id: "data-view/states",
			title: "로딩 · 빈 상태 · 오류",
			desc: "`isLoading` 이면 스켈레톤, `data` 가 비면 `empty`(기본 EmptyState), `error` 가 있으면 ErrorState 가 나옵니다. `refetch` 를 주면 다시 시도 버튼이 붙습니다.",
		},
	],
	props: [
		"DataViewProps",
		"DataViewToolbar",
		"DataViewQuery",
		"DataViewPagination",
		"DataViewSelectionAction",
	],
	notes: [
		"`selectionActions` 를 주면 행 선택과 일괄 동작 바가 생깁니다",
		"검색 · 페이지 나누기는 직접 합니다. `query.data` 에는 지금 쪽의 행만 넘기고, 전체 쪽 수는 `pagination.totalPages` 로 줍니다",
	],
};
