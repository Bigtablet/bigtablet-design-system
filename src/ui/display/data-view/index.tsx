"use client";

import { Search } from "lucide-react";
import type * as React from "react";
import { useEffect, useId, useRef, useState } from "react";
import { iconSize } from "../../../styles/icon";
import { cn, firstTabbable, type SafeHTMLProps } from "../../../utils";
import { EmptyState } from "../../feedback/empty-state";
import { ErrorState } from "../../feedback/error-state";
import { TextField } from "../../forms/text-field";
import { Button } from "../../general/button";
import { Pagination } from "../../navigation/pagination";
import { useLocaleText } from "../../system/locale-provider";
import { Table, type TableColumn, type TableSort } from "../table";
import "./style.scss";

/**
 * 목록 화면이 데이터를 받는 모양.
 *
 * TanStack Query 등의 결과를 그대로 넣을 수 있게 필드 이름을 맞췄지만, 어떤 라이브러리도
 * import 하지 않는다 - DS 가 특정 데이터 계층에 묶이면 안 된다.
 */
export interface DataViewQuery<T> {
	/** 현재 페이지에 표시할 행 */
	data: T[] | undefined;
	/** 첫 로딩 여부. true 면 Table 의 스켈레톤이 나온다 */
	isLoading?: boolean;
	/** 실패. 지정하면 표 대신 ErrorState 가 나온다 */
	error?: unknown;
	/** 재시도. 지정하면 ErrorState 에 버튼이 붙는다 */
	refetch?: () => void;
}

export interface DataViewToolbar {
	/** 검색 입력 표시 여부 */
	search?: boolean;
	/** 검색어 (제어형) */
	searchValue?: string;
	/** 검색어 변경 콜백 */
	onSearchChange?: (value: string) => void;
	/** 검색 입력 placeholder */
	searchPlaceholder?: string;
	/** 검색 왼쪽에 놓을 필터 컨트롤 (`Dropdown` 등) */
	filters?: React.ReactNode;
}

export interface DataViewSelectionAction {
	/** 버튼 라벨 */
	label: string;
	/** 선택된 key 를 받아 실행 */
	onRun: (keys: string[]) => void;
	/** 위험한 액션(삭제 등) - 빨간 강조 */
	danger?: boolean;
}

export interface DataViewPagination {
	/** 현재 페이지 (1-based) */
	page: number;
	/** 전체 페이지 수 */
	totalPages: number;
	/**
	 * 한 쪽에 몇 행인지. 주면 행 선택 체크박스의 기본 라벨이 쪽마다 1 부터 다시 시작하지 않고
	 * 전체 순번을 쓴다 - 없으면 3쪽의 체크박스도 1쪽과 같은 "1번째 행 선택" 으로 읽힌다.
	 */
	pageSize?: number;
	/** 페이지 변경 콜백 */
	onPageChange: (page: number) => void;
}

export interface DataViewProps<T extends object>
	extends Omit<SafeHTMLProps<React.HTMLAttributes<HTMLDivElement>>, "children"> {
	/** 데이터와 그 상태 */
	query: DataViewQuery<T>;
	/** 표 컬럼 정의 */
	columns: TableColumn<T>[];
	/** 행 고유 key */
	rowKey: (row: T) => string;
	/** 상단 검색·필터 줄 */
	toolbar?: DataViewToolbar;
	/**
	 * 행을 선택했을 때 나타나는 액션. 지정하면 표에 체크박스 컬럼이 붙는다.
	 * 선택 상태는 `DataView` 가 들고 있다.
	 */
	selectionActions?: DataViewSelectionAction[];
	/** 하단 페이지네이션 */
	pagination?: DataViewPagination;
	/** 데이터가 비었을 때. 미지정 시 기본 `EmptyState` */
	empty?: React.ReactNode;
	/** 정렬 상태 (제어형) */
	sort?: TableSort;
	/** 정렬 변경 콜백 */
	onSortChange?: (sort: TableSort | undefined) => void;
	/** 행 클릭 */
	onRowClick?: (row: T, index: number) => void;
	/** 표의 접근성 이름 */
	"aria-label"?: string;
	/** 전체 선택 체크박스의 라벨 (기본값: `Table` 의 기본 라벨) */
	selectAllLabel?: string;
	/**
	 * 행 선택 체크박스의 라벨. 첫 인자는 `pagination.pageSize` 를 반영한 **전체 순번**(0-based),
	 * 둘째는 그 행의 데이터. 기본값은 순번만 읽어 주므로 행을 이름으로 구분하려면 둘째 인자를 쓴다.
	 * @example
	 * ```tsx
	 * selectRowLabel={(_, row) => `${row.name} 선택`}
	 * ```
	 */
	selectRowLabel?: (index: number, row: T) => string;
	/** 선택 액션 줄의 안내 문구 (기본값: (n) => `${n}개 선택됨`) */
	selectionSummary?: (count: number) => string;
	/** 선택 해제 버튼 라벨 */
	clearSelectionLabel?: string;
	/** 실패 상태 제목 */
	errorTitle?: string;
	/** 재시도 버튼 라벨 */
	retryLabel?: string;
}

/**
 * 목록 화면 한 벌 - 검색·필터, 표, 선택 액션, 페이지네이션, 그리고 **네 상태 분기**.
 *
 * `Table` 은 정렬·선택·스켈레톤을 정직하게 처리하지만 목록 "화면" 은 그 위아래가 더 있다.
 * 그 조합이 없어서 화면마다 다시 만들어졌고, 특히 **에러 상태를 빠뜨린 화면**이 생겼다.
 * 여기서는 loading / error / empty / data 가 한 곳에서 갈린다.
 *
 * 새로 그리는 것은 거의 없다 - `Table`·`Pagination`·`EmptyState`·`ErrorState`·`TextField`·
 * `Button` 을 그대로 쓴다.
 *
 * @example
 * ```tsx
 * <DataView
 *   query={usersQuery}
 *   columns={columns}
 *   rowKey={(u) => u.id}
 *   toolbar={{ search: true, searchValue: q, onSearchChange: setQ }}
 *   selectionActions={[{ label: "삭제", danger: true, onRun: removeRows }]}
 *   pagination={{ page, totalPages, onPageChange: setPage }}
 * />
 * ```
 */
// biome-ignore lint/suspicious/noShadowRestrictedNames: 공개 export 이름이라 바꾸면 breaking - 모듈 스코프라 전역 DataView 를 가리지 않는다
export const DataView = <T extends object>({
	query,
	columns,
	rowKey,
	toolbar,
	selectionActions,
	pagination,
	empty,
	sort,
	onSortChange,
	onRowClick,
	"aria-label": ariaLabel,
	selectAllLabel,
	selectRowLabel,
	selectionSummary: selectionSummaryProp,
	clearSelectionLabel: clearSelectionLabelProp,
	errorTitle: errorTitleProp,
	retryLabel: retryLabelProp,
	className,
	...props
}: DataViewProps<T>) => {
	const t = useLocaleText();
	const selectionSummary =
		selectionSummaryProp ?? ((count: number) => t("dataView.selectionSummary", { count }));
	const clearSelectionLabel = clearSelectionLabelProp ?? t("dataView.clearSelection");
	const errorTitle = errorTitleProp ?? t("dataView.errorTitle");
	const retryLabel = retryLabelProp ?? t("dataView.retry");
	const searchLabel = toolbar?.searchPlaceholder ?? t("dataView.search");
	const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
	const selectionBarId = useId();

	const selectable = !!selectionActions?.length;
	const rows = query.data ?? [];

	// 목록이 바뀌면 화면에 없는 선택은 버린다. 안 버리면 검색어를 바꾼 뒤에도 액션 줄이
	// "1개 선택됨" 을 유지하고, 삭제를 누르면 **보이지 않는 행**이 지워진다. 체크된 칸이
	// 하나도 없는 화면에서 벌어지는 일이라 사용자는 무엇이 지워졌는지 알 수 없다.
	//
	// 페이지네이션이 있으면 다른 쪽의 선택은 남긴다. 그때는 화면 밖 선택이 정상이고(서버 페이지네이션에서
	// 여러 쪽에 걸쳐 고르는 것이 Table 이 의도적으로 지원하는 동작이다) 쪽을 넘길 때마다 선택이
	// 사라지면 기능 자체가 없어진다. 같은 쪽에서 사라진 행만 버린다.
	const hasPagination = !!pagination;
	// 쪽 정보가 있으면 행 번호를 전체 순번으로 옮긴다. `pageSize` 없이는 계산할 수 없으므로
	// 그때는 예전처럼 쪽마다 1 부터 시작한다.
	const rowIndexOffset =
		pagination?.pageSize !== undefined
			? Math.max(0, (pagination.page - 1) * pagination.pageSize)
			: 0;
	// 문자열로 비교한다 - rows·rowKey 를 그대로 의존성에 두면 인라인 배열·화살표 때문에
	// 매 렌더 새 정체가 되어 효과가 계속 돈다. 구분자를 끼워 잇는 방식은 key 안에 그 문자가
	// 들어가면 서로 다른 목록이 같은 서명이 되므로 길이까지 보존하는 JSON 으로 만든다.
	// 선택이 없는 표에서는 아예 계산하지 않는다 - 행이 많은 표에서 매 렌더 O(n) 이다.
	const visibleKeySignature = selectable ? JSON.stringify(rows.map(rowKey)) : "";
	// 같은 쪽에 있다가 사라진 행 - 페이지네이션이 있어도 이건 버린다. 지운 행의 선택이 남아 "1개 선택됨" 이
	// 유지되고, 다시 누르면 없는 행으로 액션이 또 불렸다 (#983).
	// 쪽만 먼저 바뀌고 목록은 이전 쪽 그대로인 렌더(react-query · SWR 의 keepPreviousData)에서는 목록을
	// 그 쪽 것으로 기록하지 않는다 - 기록하면 새 쪽 데이터가 올 때 이전 쪽 선택이 통째로 지워진다
	const shownRef = useRef<{ page: number | undefined; signature: string; keys: string[] | null }>({
		page: undefined,
		signature: "",
		keys: null,
	});
	// biome-ignore lint/correctness/useExhaustiveDependencies: rows·rowKey 대신 위 signature 로 내용 변화만 본다
	useEffect(() => {
		// 불러오는 중에는 비어 보이는 목록으로 선택을 지우지 않는다
		if (!selectable || query.isLoading) return;
		const keys = rows.map(rowKey);
		const visible = new Set(keys);
		const prev = shownRef.current;
		const page = pagination?.page;
		const samePage = prev.page === page;
		const stale = !samePage && prev.signature === visibleKeySignature;
		shownRef.current = { page, signature: visibleKeySignature, keys: stale ? null : keys };
		if (hasPagination && !(samePage && prev.keys)) return;
		const removed = hasPagination ? new Set(prev.keys?.filter((k) => !visible.has(k))) : null;
		setSelectedKeys((selected) => {
			const next = selected.filter((key) => (removed ? !removed.has(key) : visible.has(key)));
			return next.length === selected.length ? selected : next;
		});
	}, [visibleKeySignature, selectable, hasPagination, pagination?.page, query.isLoading]);
	// 검색어가 바뀌면 다른 쪽에 남은 선택도 버린다 - 이제 조건 밖인 행이 액션 대상에 남는다 (#983)
	const searchValue = toolbar?.searchValue;
	// biome-ignore lint/correctness/useExhaustiveDependencies: 검색어 변화만 신호로 쓴다
	useEffect(() => {
		setSelectedKeys((selected) => (selected.length === 0 ? selected : []));
	}, [searchValue]);
	// 로딩 중에는 Table 이 스켈레톤을 그리므로 빈 상태로 넘기지 않는다. 셋을 동시에 보면
	// 화면이 "없음 -> 스켈레톤 -> 데이터" 로 두 번 깜빡인다.
	const showEmpty = !query.isLoading && !query.error && rows.length === 0;
	// 검색어로 0건이면 "데이터 없음" 과 구분한다 - 무엇으로 찾았는지 보여 주고 바로 지울 수 있게
	const searchTerm = searchValue?.trim() ?? "";
	const searchEmpty = showEmpty && searchTerm !== "";
	const searchRef = useRef<HTMLInputElement>(null);
	// "다시 시도" 는 오류가 풀리면 사라진다 - 키보드로 눌렀으면 포커스가 body 로 빠지므로 목록 안 첫
	// 칸(없으면 목록 자체)으로 옮긴다. 마우스 · 터치는 그대로 둔다 - 검색칸에 포커스를 주면 모바일에서
	// 가상 키보드가 올라온다 (FilterBar 초기화와 같은 판단)
	const rootRef = useRef<HTMLDivElement>(null);
	const retryPressedRef = useRef(false);
	const hasError = Boolean(query.error);
	useEffect(() => {
		if (hasError || !retryPressedRef.current) return;
		retryPressedRef.current = false;
		const root = rootRef.current;
		const active = document.activeElement;
		if (!root || (active && active !== document.body)) return;
		const target = firstTabbable(root);
		if (target) {
			target.focus();
			return;
		}
		// 누를 것이 없으면 목록 상자가 받는다 - tabIndex 는 이때만 주고 포커스가 떠나면 걷는다.
		// 늘 달아 두면 빈 곳을 클릭할 때마다 상자가 포커스를 받아 다음 Tab 의 출발점이 바뀐다
		root.tabIndex = -1;
		root.addEventListener("blur", () => root.removeAttribute("tabindex"), { once: true });
		root.focus();
	}, [hasError]);
	const clearSearch = () => {
		toolbar?.onSearchChange?.("");
		// 누른 "검색어 지우기" 는 결과가 돌아오면 사라진다 - 포커스를 검색칸으로 옮겨 자리를 지킨다
		searchRef.current?.focus();
	};
	const emptyTitle = searchEmpty
		? t("dataView.searchEmpty", { query: searchTerm })
		: t("dataView.empty");

	return (
		<div ref={rootRef} className={cn("data_view", className)} {...props}>
			{toolbar && (
				<div className="data_view_toolbar">
					{toolbar.search && (
						<div className="data_view_search">
							<TextField
								ref={searchRef}
								fullWidth
								size="sm"
								type="search"
								value={toolbar.searchValue}
								onValueChange={toolbar.onSearchChange}
								placeholder={searchLabel}
								aria-label={searchLabel}
								leadingIcon={<Search size={iconSize.sm} />}
							/>
						</div>
					)}
					{toolbar.filters && <div className="data_view_filters">{toolbar.filters}</div>}
					{toolbar.search && (
						// 처음부터 있는 status - 검색 결과가 0건이 되면 글을 넣어 읽힌다. 입력 중인
						// 스크린리더 사용자는 아래에 빈 상태가 그려진 걸 볼 수 없다
						<span className="data_view_sr_only" role="status">
							{searchEmpty ? emptyTitle : ""}
						</span>
					)}
				</div>
			)}

			{query.error ? (
				// 툴바는 남긴다 - 조건(검색 · 필터)이 원인일 때 그걸 고칠 수 있어야 한다 (#983)
				<ErrorState
					size="sm"
					title={errorTitle}
					action={
						query.refetch ? (
							<Button
								size="sm"
								variant="outline"
								onClick={(e) => {
									retryPressedRef.current = e.detail === 0;
									query.refetch?.();
								}}
							>
								{retryLabel}
							</Button>
						) : undefined
					}
				/>
			) : null}

			{!query.error && selectable && selectedKeys.length > 0 && (
				// `role="status"` - 선택이 바뀔 때마다 스크린리더가 개수를 읽는다. 액션 줄이
				// 시각적으로만 나타나면 키보드 사용자는 무엇이 가능해졌는지 알 수 없다.
				<div id={selectionBarId} className="data_view_selection" role="status">
					<span className="data_view_selection_count">{selectionSummary(selectedKeys.length)}</span>
					<div className="data_view_selection_actions">
						{selectionActions?.map((action) => (
							<Button
								key={action.label}
								size="sm"
								variant="outline"
								danger={action.danger}
								onClick={() => action.onRun(selectedKeys)}
							>
								{action.label}
							</Button>
						))}
						<Button size="sm" variant="text" onClick={() => setSelectedKeys([])}>
							{clearSelectionLabel}
						</Button>
					</div>
				</div>
			)}

			{query.error ? null : showEmpty ? (
				(empty ?? (
					<EmptyState
						title={emptyTitle}
						action={
							searchEmpty && toolbar?.onSearchChange ? (
								<Button size="sm" variant="text" onClick={clearSearch}>
									{t("dataView.clearSearch")}
								</Button>
							) : undefined
						}
					/>
				))
			) : selectable ? (
				// 판별 union 이라 조건부 스프레드로는 좁혀지지 않는다 - 분기를 명시한다.
				<Table
					columns={columns}
					data={rows}
					keyExtractor={rowKey}
					rowIndexOffset={rowIndexOffset}
					isLoading={query.isLoading}
					sort={sort}
					onSortChange={onSortChange}
					onRowClick={onRowClick}
					aria-label={ariaLabel}
					selectable
					selectAllLabel={selectAllLabel}
					selectRowLabel={selectRowLabel}
					rowKey={rowKey}
					selectedKeys={selectedKeys}
					onSelectionChange={setSelectedKeys}
				/>
			) : (
				<Table
					columns={columns}
					data={rows}
					keyExtractor={rowKey}
					rowIndexOffset={rowIndexOffset}
					isLoading={query.isLoading}
					sort={sort}
					onSortChange={onSortChange}
					onRowClick={onRowClick}
					aria-label={ariaLabel}
				/>
			)}

			{!query.error && pagination && pagination.totalPages > 1 && (
				<div className="data_view_pagination">
					<Pagination
						page={pagination.page}
						totalPages={pagination.totalPages}
						onPageChange={pagination.onPageChange}
					/>
				</div>
			)}
		</div>
	);
};
