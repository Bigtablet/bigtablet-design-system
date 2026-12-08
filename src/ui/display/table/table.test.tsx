import { fireEvent, render, screen } from "@testing-library/react";
import { createPortal } from "react-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Table, type TableColumn } from "./index";

interface Row {
	id: number;
	name: string;
	score: number;
}

const rows: Row[] = [
	{ id: 1, name: "Alpha", score: 90 },
	{ id: 2, name: "Beta", score: 80 },
];

const columns: TableColumn<Row>[] = [
	{ key: "name", header: "Name" },
	{ key: "score", header: "Score" },
];

describe("Table", () => {
	it("renders headers and rows", () => {
		render(<Table columns={columns} data={rows} keyExtractor={(r) => r.id} />);
		expect(screen.getByText("Name")).toBeInTheDocument();
		expect(screen.getByText("Score")).toBeInTheDocument();
		expect(screen.getByText("Alpha")).toBeInTheDocument();
		expect(screen.getByText("Beta")).toBeInTheDocument();
	});

	it("shows empty message when no data and not loading", () => {
		render(<Table columns={columns} data={[]} keyExtractor={(r: Row) => r.id} />);
		expect(screen.getByText("데이터가 없습니다")).toBeInTheDocument();
	});

	it("shows custom empty message", () => {
		render(
			<Table
				columns={columns}
				data={[]}
				keyExtractor={(r: Row) => r.id}
				emptyMessage="결과 없음"
			/>,
		);
		expect(screen.getByText("결과 없음")).toBeInTheDocument();
	});

	it("renders skeleton rows when isLoading=true", () => {
		const { container } = render(
			<Table
				columns={columns}
				data={[]}
				keyExtractor={(r: Row) => r.id}
				isLoading
				skeletonRows={3}
			/>,
		);
		expect(container.querySelectorAll(".table_row_skeleton")).toHaveLength(3);
		// empty message should NOT show during loading
		expect(screen.queryByText("데이터가 없습니다")).not.toBeInTheDocument();
	});

	it("renders custom cell content via render fn", () => {
		const cols: TableColumn<Row>[] = [
			{ key: "name", header: "Name" },
			{ key: "score", header: "Score", render: (r) => `${r.score}점` },
		];
		render(<Table columns={cols} data={rows} keyExtractor={(r) => r.id} />);
		expect(screen.getByText("90점")).toBeInTheDocument();
		expect(screen.getByText("80점")).toBeInTheDocument();
	});

	it("renders dash for null/undefined/empty values", () => {
		const data = [
			{ id: 1, name: "", score: 0 },
			{ id: 2, name: null, score: undefined },
		] as unknown as Row[];
		const { container } = render(
			<Table columns={columns} data={data} keyExtractor={(r) => r.id} />,
		);
		const tds = Array.from(container.querySelectorAll("td"), (td) => td.textContent);
		// "" · null · undefined → "-", 0 은 값이므로 "0"
		expect(tds).toEqual(["-", "0", "-", "-"]);
	});

	it("calls onRowClick with item and index", () => {
		const onRowClick = vi.fn();
		render(
			<Table columns={columns} data={rows} keyExtractor={(r) => r.id} onRowClick={onRowClick} />,
		);
		fireEvent.click(screen.getByText("Alpha"));
		expect(onRowClick).toHaveBeenCalledWith(rows[0], 0);
	});

	it("applies size class", () => {
		const { container } = render(
			<Table columns={columns} data={rows} keyExtractor={(r) => r.id} size="lg" />,
		);
		expect(container.firstChild).toHaveClass("table_size_lg");
	});

	it("applies stickyHeader class", () => {
		const { container } = render(
			<Table columns={columns} data={rows} keyExtractor={(r) => r.id} stickyHeader />,
		);
		expect(container.firstChild).toHaveClass("table_sticky_header");
	});

	it("keeps the wrapper border by default and drops it with bordered={false}", () => {
		const { container, rerender } = render(
			<Table columns={columns} data={rows} keyExtractor={(r) => r.id} />,
		);
		expect(container.firstChild).not.toHaveClass("table_borderless");
		rerender(<Table columns={columns} data={rows} keyExtractor={(r) => r.id} bordered={false} />);
		expect(container.firstChild).toHaveClass("table_borderless");
	});

	it("applies aria-label on table", () => {
		render(
			<Table columns={columns} data={rows} keyExtractor={(r) => r.id} aria-label="결과 목록" />,
		);
		expect(screen.getByRole("table")).toHaveAttribute("aria-label", "결과 목록");
	});
});

describe("Table sort", () => {
	const sortableColumns: TableColumn<Row>[] = [
		{ key: "name", header: "Name", sortable: true },
		{ key: "score", header: "Score", sortable: true },
	];

	it("renders aria-sort='none' on sortable headers when unsorted", () => {
		render(<Table columns={sortableColumns} data={rows} keyExtractor={(r) => r.id} />);
		expect(screen.getByRole("columnheader", { name: "Name" })).toHaveAttribute("aria-sort", "none");
		expect(screen.getByRole("columnheader", { name: "Score" })).toHaveAttribute(
			"aria-sort",
			"none",
		);
	});

	it("does not set aria-sort on non-sortable columns", () => {
		render(<Table columns={columns} data={rows} keyExtractor={(r) => r.id} />);
		expect(screen.getByRole("columnheader", { name: "Name" })).not.toHaveAttribute("aria-sort");
	});

	it("cycles a column through none -> asc -> desc -> none on click", () => {
		const onSortChange = vi.fn();
		const { rerender } = render(
			<Table
				columns={sortableColumns}
				data={rows}
				keyExtractor={(r) => r.id}
				sort={undefined}
				onSortChange={onSortChange}
			/>,
		);
		const nameHeaderButton = screen.getByRole("button", { name: "Name" });

		fireEvent.click(nameHeaderButton);
		expect(onSortChange).toHaveBeenLastCalledWith({ key: "name", direction: "asc" });

		rerender(
			<Table
				columns={sortableColumns}
				data={rows}
				keyExtractor={(r) => r.id}
				sort={{ key: "name", direction: "asc" }}
				onSortChange={onSortChange}
			/>,
		);
		expect(screen.getByRole("columnheader", { name: "Name" })).toHaveAttribute(
			"aria-sort",
			"ascending",
		);

		fireEvent.click(screen.getByRole("button", { name: "Name" }));
		expect(onSortChange).toHaveBeenLastCalledWith({ key: "name", direction: "desc" });

		rerender(
			<Table
				columns={sortableColumns}
				data={rows}
				keyExtractor={(r) => r.id}
				sort={{ key: "name", direction: "desc" }}
				onSortChange={onSortChange}
			/>,
		);
		expect(screen.getByRole("columnheader", { name: "Name" })).toHaveAttribute(
			"aria-sort",
			"descending",
		);

		fireEvent.click(screen.getByRole("button", { name: "Name" }));
		expect(onSortChange).toHaveBeenLastCalledWith(undefined);
	});

	it("clicking a different column starts it at asc regardless of previous column state", () => {
		const onSortChange = vi.fn();
		render(
			<Table
				columns={sortableColumns}
				data={rows}
				keyExtractor={(r) => r.id}
				sort={{ key: "name", direction: "desc" }}
				onSortChange={onSortChange}
			/>,
		);
		fireEvent.click(screen.getByRole("button", { name: "Score" }));
		expect(onSortChange).toHaveBeenCalledWith({ key: "score", direction: "asc" });
	});

	it("emits undefined (not null) when a desc-sorted column is clicked again to clear sort", () => {
		const onSortChange = vi.fn();
		render(
			<Table
				columns={sortableColumns}
				data={rows}
				keyExtractor={(r) => r.id}
				sort={{ key: "name", direction: "desc" }}
				onSortChange={onSortChange}
			/>,
		);
		fireEvent.click(screen.getByRole("button", { name: "Name" }));
		expect(onSortChange).toHaveBeenLastCalledWith(undefined);
	});

	it("does not sort data itself - relies on consumer-provided data order", () => {
		render(
			<Table
				columns={sortableColumns}
				data={rows}
				keyExtractor={(r) => r.id}
				sort={{ key: "name", direction: "desc" }}
				onSortChange={vi.fn()}
			/>,
		);
		const cells = screen.getAllByRole("cell");
		// rows prop order (Alpha, Beta) is unchanged even though sort=desc is set
		expect(cells[0]).toHaveTextContent("Alpha");
	});
});

describe("Table selection", () => {
	it("renders a checkbox column when selectable", () => {
		render(
			<Table
				columns={columns}
				data={rows}
				keyExtractor={(r) => r.id}
				selectable
				rowKey={(r) => String(r.id)}
			/>,
		);
		// 1 select-all + 2 row checkboxes
		expect(screen.getAllByRole("checkbox")).toHaveLength(3);
	});

	it("select-all is unchecked when nothing selected, checked when all selected, indeterminate when some selected", () => {
		const { rerender } = render(
			<Table
				columns={columns}
				data={rows}
				keyExtractor={(r) => r.id}
				selectable
				rowKey={(r) => String(r.id)}
				selectedKeys={[]}
			/>,
		);
		const selectAll = screen.getByRole("checkbox", { name: "전체 선택" }) as HTMLInputElement;
		expect(selectAll.checked).toBe(false);
		expect(selectAll.indeterminate).toBe(false);

		rerender(
			<Table
				columns={columns}
				data={rows}
				keyExtractor={(r) => r.id}
				selectable
				rowKey={(r) => String(r.id)}
				selectedKeys={["1"]}
			/>,
		);
		expect(selectAll.indeterminate).toBe(true);
		expect(selectAll.checked).toBe(false);

		rerender(
			<Table
				columns={columns}
				data={rows}
				keyExtractor={(r) => r.id}
				selectable
				rowKey={(r) => String(r.id)}
				selectedKeys={["1", "2"]}
			/>,
		);
		expect(selectAll.indeterminate).toBe(false);
		expect(selectAll.checked).toBe(true);
	});

	it("toggling select-all selects all row keys, toggling again clears them", () => {
		const onSelectionChange = vi.fn();
		const { rerender } = render(
			<Table
				columns={columns}
				data={rows}
				keyExtractor={(r) => r.id}
				selectable
				rowKey={(r) => String(r.id)}
				selectedKeys={[]}
				onSelectionChange={onSelectionChange}
			/>,
		);
		fireEvent.click(screen.getByRole("checkbox", { name: "전체 선택" }));
		expect(onSelectionChange).toHaveBeenLastCalledWith(["1", "2"]);

		rerender(
			<Table
				columns={columns}
				data={rows}
				keyExtractor={(r) => r.id}
				selectable
				rowKey={(r) => String(r.id)}
				selectedKeys={["1", "2"]}
				onSelectionChange={onSelectionChange}
			/>,
		);
		fireEvent.click(screen.getByRole("checkbox", { name: "전체 선택" }));
		expect(onSelectionChange).toHaveBeenLastCalledWith([]);
	});

	it("does not mark rows selectable when the table is not selectable", () => {
		// aria-selected 는 세 상태다. 선택 개념이 없는 표에 "false" 를 붙이면 반대로
		// "고를 수 있는데 안 고른 것" 으로 읽힌다.
		render(<Table columns={columns} data={rows} keyExtractor={(r) => r.id} />);

		for (const row of screen.getAllByRole("row").slice(1)) {
			expect(row).not.toHaveAttribute("aria-selected");
		}
	});

	it("toggles an individual row via rowKey mapping and marks it aria-selected", () => {
		const onSelectionChange = vi.fn();
		render(
			<Table
				columns={columns}
				data={rows}
				keyExtractor={(r) => r.id}
				selectable
				rowKey={(r) => String(r.id)}
				selectedKeys={["1"]}
				onSelectionChange={onSelectionChange}
			/>,
		);

		const rowsInTable = screen.getAllByRole("row");
		// rowsInTable[0] is header row; body rows follow
		expect(rowsInTable[1]).toHaveAttribute("aria-selected", "true");
		// 미선택 행도 "false" 를 명시한다 - 없으면 선택 가능 여부를 읽을 수 없다.
		expect(rowsInTable[2]).toHaveAttribute("aria-selected", "false");

		const betaCheckbox = screen.getByRole("checkbox", { name: "2번째 행 선택" });
		fireEvent.click(betaCheckbox);
		expect(onSelectionChange).toHaveBeenCalledWith(["1", "2"]);

		const alphaCheckbox = screen.getByRole("checkbox", { name: "1번째 행 선택" });
		fireEvent.click(alphaCheckbox);
		expect(onSelectionChange).toHaveBeenCalledWith([]);
	});

	it("toggling select-all preserves keys selected on other pages (server pagination)", () => {
		const onSelectionChange = vi.fn();
		// "99" belongs to a row not present in the current page's `data`
		const { rerender } = render(
			<Table
				columns={columns}
				data={rows}
				keyExtractor={(r) => r.id}
				selectable
				rowKey={(r) => String(r.id)}
				selectedKeys={["99"]}
				onSelectionChange={onSelectionChange}
			/>,
		);
		fireEvent.click(screen.getByRole("checkbox", { name: "전체 선택" }));
		const firstCallKeys = onSelectionChange.mock.calls[0]![0] as string[];
		expect(new Set(firstCallKeys)).toEqual(new Set(["99", "1", "2"]));

		rerender(
			<Table
				columns={columns}
				data={rows}
				keyExtractor={(r) => r.id}
				selectable
				rowKey={(r) => String(r.id)}
				selectedKeys={["99", "1", "2"]}
				onSelectionChange={onSelectionChange}
			/>,
		);
		fireEvent.click(screen.getByRole("checkbox", { name: "전체 선택" }));
		expect(onSelectionChange).toHaveBeenLastCalledWith(["99"]);
	});

	it("supports custom selectAllLabel / selectRowLabel", () => {
		render(
			<Table
				columns={columns}
				data={rows}
				keyExtractor={(r) => r.id}
				selectable
				rowKey={(r) => String(r.id)}
				selectedKeys={[]}
				selectAllLabel="Select all rows"
				selectRowLabel={(index) => `Select row ${index + 1}`}
			/>,
		);
		expect(screen.getByRole("checkbox", { name: "Select all rows" })).toBeInTheDocument();
		expect(screen.getByRole("checkbox", { name: "Select row 1" })).toBeInTheDocument();
		expect(screen.getByRole("checkbox", { name: "Select row 2" })).toBeInTheDocument();
	});

	it("passes the row to selectRowLabel so labels can use its data", () => {
		// 번호만으로는 어떤 행인지 알 수 없다 - 라벨을 만드는 쪽이 행을 이미 들고 있으니 넘긴다.
		render(
			<Table
				columns={columns}
				data={rows}
				keyExtractor={(r) => r.id}
				selectable
				rowKey={(r) => String(r.id)}
				selectedKeys={[]}
				rowIndexOffset={20}
				selectRowLabel={(index, row) => `${index + 1}: ${row.name} 선택`}
			/>,
		);
		expect(screen.getByRole("checkbox", { name: `21: ${rows[0]!.name} 선택` })).toBeInTheDocument();
		expect(screen.getByRole("checkbox", { name: `22: ${rows[1]!.name} 선택` })).toBeInTheDocument();
	});

	it("disables the select-all checkbox while isLoading", () => {
		render(
			<Table
				columns={columns}
				data={rows}
				keyExtractor={(r) => r.id}
				selectable
				rowKey={(r) => String(r.id)}
				selectedKeys={[]}
				isLoading
			/>,
		);
		expect(screen.getByRole("checkbox", { name: "전체 선택" })).toBeDisabled();
	});
});

describe("Table isLoading guards", () => {
	const sortableColumns: TableColumn<Row>[] = [{ key: "name", header: "Name", sortable: true }];

	it("disables sortable header buttons while isLoading", () => {
		render(<Table columns={sortableColumns} data={rows} keyExtractor={(r) => r.id} isLoading />);
		expect(screen.getByRole("button", { name: "Name" })).toBeDisabled();
	});

	it("does not crash when selectedKeys is null", () => {
		expect(() =>
			render(
				<Table
					columns={columns}
					data={rows}
					keyExtractor={(r) => r.id}
					selectable
					rowKey={(r) => String(r.id)}
					selectedKeys={null as unknown as string[]}
					onSelectionChange={() => {}}
				/>,
			),
		).not.toThrow();
	});

	it("keeps native row semantics (no button role) when selectable and clickable", () => {
		const { container } = render(
			<Table
				columns={columns}
				data={rows}
				keyExtractor={(r) => r.id}
				onRowClick={() => {}}
				selectable
				rowKey={(r) => String(r.id)}
				selectedKeys={[]}
				onSelectionChange={() => {}}
			/>,
		);
		const row = container.querySelector(".table_row");
		// role="button" 은 aria-selected 와 무효 조합이라 제거하되, 키보드 진입용 tabindex 는 유지
		expect(row).not.toHaveAttribute("role", "button");
		expect(row).toHaveAttribute("tabindex", "0");
	});

	it("makes clickable rows keyboard-operable without hiding cell content", () => {
		const onRowClick = vi.fn();
		const { container } = render(
			<Table columns={columns} data={rows} keyExtractor={(r) => r.id} onRowClick={onRowClick} />,
		);
		const row = container.querySelector(".table_row") as HTMLElement;
		// 셀을 가리는 role="button"/aria-label 을 tr 에 붙이지 않음
		expect(row).not.toHaveAttribute("role", "button");
		expect(row).not.toHaveAttribute("aria-label");
		// 셀 데이터는 그대로 낭독됨
		expect(row.textContent).toContain("Alpha");
		// focus 가능 + Enter 로 동작
		expect(row).toHaveAttribute("tabindex", "0");
		fireEvent.keyDown(row, { key: "Enter" });
		expect(onRowClick).toHaveBeenCalledTimes(1);
		// rowClickHint 미지정이어도 기본 힌트로 affordance 유지
		const describedby = row.getAttribute("aria-describedby");
		expect(describedby).toBeTruthy();
		expect(document.getElementById(describedby as string)?.textContent).toBe("클릭 가능한 행");
	});

	it("suppresses the row hint when rowClickHint is an empty string", () => {
		const { container } = render(
			<Table
				columns={columns}
				data={rows}
				keyExtractor={(r) => r.id}
				onRowClick={() => {}}
				rowClickHint=""
			/>,
		);
		expect(container.querySelector(".table_row")).not.toHaveAttribute("aria-describedby");
	});

	it("describes clickable rows via aria-describedby (rowClickHint), not aria-label", () => {
		const { container } = render(
			<Table
				columns={columns}
				data={rows}
				keyExtractor={(r) => r.id}
				onRowClick={() => {}}
				rowClickHint="행을 선택하면 상세로 이동"
			/>,
		);
		const row = container.querySelector(".table_row") as HTMLElement;
		const describedby = row.getAttribute("aria-describedby");
		expect(describedby).toBeTruthy();
		expect(document.getElementById(describedby as string)?.textContent).toBe(
			"행을 선택하면 상세로 이동",
		);
		expect(row).not.toHaveAttribute("aria-label");
		expect(row.textContent).toContain("Alpha");
	});
	it("gives the wrapper a tab stop only while it actually scrolls", () => {
		// 스크롤 영역을 만든 쪽이 DS 다 - 키보드로 그 안을 움직일 수단도 DS 가 줘야 한다
		// (axe scrollable-region-focusable). stickyHeader 를 켜면 래퍼가 세로 스크롤
		// 컨테이너가 되므로 특히 필요하다.
		const scrollWidth = vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(800);
		const clientWidth = vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(400);
		try {
			const { container } = render(
				<Table<Row>
					aria-label="넓은 표"
					columns={columns}
					data={rows}
					keyExtractor={(r: Row) => r.id}
				/>,
			);
			expect(container.querySelector(".table_wrapper")).toHaveAttribute("tabindex", "0");
		} finally {
			scrollWidth.mockRestore();
			clientWidth.mockRestore();
		}

		const { container } = render(
			<Table<Row>
				aria-label="좁은 표"
				columns={columns}
				data={rows}
				keyExtractor={(r: Row) => r.id}
			/>,
		);
		expect(container.querySelector(".table_wrapper")).not.toHaveAttribute("tabindex");
	});
	it("numbers row checkboxes from rowIndexOffset", () => {
		// 오프셋이 없으면 3쪽의 체크박스도 1쪽과 글자까지 같은 "1번째 행 선택" 으로 읽힌다.
		// 스크린리더 사용자는 쪽이 넘어갔는지도, 어느 행인지도 이름만으로 구분할 수 없다.
		render(
			<Table<Row>
				aria-label="목록"
				columns={columns}
				data={rows}
				keyExtractor={(r: Row) => r.id}
				selectable
				rowKey={(r: Row) => String(r.id)}
				selectedKeys={[]}
				onSelectionChange={() => {}}
				rowIndexOffset={20}
			/>,
		);

		expect(screen.getByRole("checkbox", { name: "21번째 행 선택" })).toBeInTheDocument();
		expect(screen.queryByRole("checkbox", { name: "1번째 행 선택" })).not.toBeInTheDocument();
	});
});

describe("Table 키보드 행 이동", () => {
	// 창 높이 · 행 높이 spy 가 실패한 테스트에서 다음 테스트로 새지 않게 본문 밖에서 되돌린다.
	afterEach(() => vi.restoreAllMocks());

	const three: Row[] = [...rows, { id: 3, name: "Gamma", score: 70 }];
	const renderClickable = () =>
		render(
			<Table columns={columns} data={three} keyExtractor={(r) => r.id} onRowClick={() => {}} />,
		);
	const bodyRows = () =>
		screen.getAllByRole("row").slice(1) as [HTMLElement, HTMLElement, HTMLElement];

	it("↑↓ 로 이웃 행에 포커스를 옮기고, 끝 행에서는 멈춘 채 페이지 스크롤도 막는다", () => {
		renderClickable();
		const [first, second, third] = bodyRows();
		first.focus();

		fireEvent.keyDown(first, { key: "ArrowDown" });
		expect(second).toHaveFocus();
		fireEvent.keyDown(second, { key: "ArrowDown" });
		expect(third).toHaveFocus();
		// 끝 행: 머물고 기본 동작(스크롤)은 막힌다
		expect(fireEvent.keyDown(third, { key: "ArrowDown" })).toBe(false);
		expect(third).toHaveFocus();
		fireEvent.keyDown(third, { key: "ArrowUp" });
		expect(second).toHaveFocus();
	});

	it("Home/End 는 처음·끝 행, PageUp/PageDown 은 보이는 행 수 - 1 만큼 옮긴다", () => {
		const five: Row[] = Array.from({ length: 5 }, (_, i) => ({
			id: i + 1,
			name: `R${i}`,
			score: i,
		}));
		render(
			<Table columns={columns} data={five} keyExtractor={(r) => r.id} onRowClick={() => {}} />,
		);
		const all = screen.getAllByRole("row").slice(1) as HTMLElement[];
		// 행 40px · 창 130px → 3 행이 보이고 한 화면은 2 행
		for (const row of all)
			Object.defineProperty(row, "offsetHeight", { value: 40, configurable: true });
		vi.spyOn(window, "innerHeight", "get").mockReturnValue(130);
		const [first, , third, , last] = all as [
			HTMLElement,
			HTMLElement,
			HTMLElement,
			HTMLElement,
			HTMLElement,
		];
		first.focus();

		fireEvent.keyDown(first, { key: "PageDown" });
		expect(third).toHaveFocus();
		fireEvent.keyDown(third, { key: "End" });
		expect(last).toHaveFocus();
		fireEvent.keyDown(last, { key: "PageUp" });
		expect(third).toHaveFocus();
		expect(fireEvent.keyDown(third, { key: "Home" })).toBe(false);
		expect(first).toHaveFocus();
		// 수식키 조합은 브라우저 단축키라 가로채지 않는다.
		expect(fireEvent.keyDown(first, { key: "End", altKey: true })).toBe(true);
		expect(fireEvent.keyDown(first, { key: "ArrowDown", metaKey: true })).toBe(true);
		expect(first).toHaveFocus();
	});

	it("PageUp/PageDown 은 처음 · 끝 행에서 멈추고, 표가 세로로 스크롤되면 표 높이로 한 화면을 잰다", () => {
		const five: Row[] = Array.from({ length: 5 }, (_, i) => ({
			id: i + 1,
			name: `R${i}`,
			score: i,
		}));
		const { container } = render(
			<Table columns={columns} data={five} keyExtractor={(r) => r.id} onRowClick={() => {}} />,
		);
		const all = screen.getAllByRole("row").slice(1) as HTMLElement[];
		for (const row of all)
			Object.defineProperty(row, "offsetHeight", { value: 40, configurable: true });
		const [first, second, , , last] = all as [
			HTMLElement,
			HTMLElement,
			HTMLElement,
			HTMLElement,
			HTMLElement,
		];

		// 끝에서 멈춤 - 창이 커서 한 화면이 행 수보다 많아도 범위를 벗어나지 않는다.
		first.focus();
		expect(fireEvent.keyDown(first, { key: "PageUp" })).toBe(false);
		expect(first).toHaveFocus();
		fireEvent.keyDown(first, { key: "PageDown" });
		expect(last).toHaveFocus();
		fireEvent.keyDown(last, { key: "PageDown" });
		expect(last).toHaveFocus();

		// 래퍼가 세로로 스크롤되면 창이 아니라 래퍼 높이(90px → 2 행 보임 → 한 화면 1 행)를 쓴다.
		const wrapper = container.querySelector(".table_wrapper") as HTMLElement;
		Object.defineProperty(wrapper, "clientHeight", { value: 90, configurable: true });
		Object.defineProperty(wrapper, "scrollHeight", { value: 300, configurable: true });
		first.focus();
		fireEvent.keyDown(first, { key: "PageDown" });
		expect(second).toHaveFocus();
	});

	it("포커스가 없을 때 ↓ 는 첫 행으로 들어간다", () => {
		renderClickable();
		(document.activeElement as HTMLElement | null)?.blur();

		expect(fireEvent.keyDown(document.body, { key: "ArrowDown" })).toBe(false);
		expect(bodyRows()[0]).toHaveFocus();
	});

	it("다른 곳에 포커스가 있거나 수식키 · ↑ 이면 가로채지 않는다", () => {
		render(
			<>
				<input aria-label="검색" />
				<Table columns={columns} data={three} keyExtractor={(r) => r.id} onRowClick={() => {}} />
			</>,
		);
		const input = screen.getByLabelText("검색");
		input.focus();
		expect(fireEvent.keyDown(input, { key: "ArrowDown" })).toBe(true);
		expect(input).toHaveFocus();

		input.blur();
		expect(fireEvent.keyDown(document.body, { key: "ArrowDown", shiftKey: true })).toBe(true);
		expect(fireEvent.keyDown(document.body, { key: "ArrowUp" })).toBe(true);
		expect(document.body).toHaveFocus();
	});

	it("표가 여럿이면 문서 순서상 첫 clickable 표만 받는다", () => {
		render(
			<>
				<Table columns={columns} data={rows} keyExtractor={(r) => r.id} aria-label="정적" />
				<Table
					columns={columns}
					data={rows}
					keyExtractor={(r) => r.id}
					aria-label="첫째"
					onRowClick={() => {}}
				/>
				<Table
					columns={columns}
					data={rows}
					keyExtractor={(r) => r.id}
					aria-label="둘째"
					onRowClick={() => {}}
				/>
			</>,
		);

		fireEvent.keyDown(document.body, { key: "ArrowDown" });

		const focused = document.activeElement as HTMLElement;
		expect(focused.closest("table")).toHaveAttribute("aria-label", "첫째");
		expect(focused.textContent).toContain("Alpha");
	});

	it("셀 안 버튼의 Enter · ↑↓ 는 행이 가로채지 않는다", () => {
		const onRowClick = vi.fn();
		render(
			<Table
				columns={[
					...columns,
					{ key: "edit", header: "", render: () => <button type="button">편집</button> },
				]}
				data={rows}
				keyExtractor={(r) => r.id}
				onRowClick={onRowClick}
			/>,
		);
		const [button] = screen.getAllByRole("button", { name: "편집" });
		button?.focus();

		expect(fireEvent.keyDown(button as HTMLElement, { key: "Enter" })).toBe(true);
		expect(fireEvent.keyDown(button as HTMLElement, { key: "ArrowDown" })).toBe(true);
		expect(onRowClick).not.toHaveBeenCalled();
		expect(button).toHaveFocus();
	});

	it("셀 안 버튼 클릭(Enter 활성화 포함)은 행 클릭이 아니고, 일반 셀 클릭은 행 클릭이다", () => {
		const onRowClick = vi.fn();
		const onEdit = vi.fn();
		render(
			<Table
				columns={[
					...columns,
					{
						key: "edit",
						header: "",
						render: () => (
							<button type="button" onClick={onEdit}>
								<span>편집</span>
							</button>
						),
					},
				]}
				data={rows}
				keyExtractor={(r) => r.id}
				onRowClick={onRowClick}
			/>,
		);

		fireEvent.click(screen.getAllByText("편집")[0] as HTMLElement);
		expect(onEdit).toHaveBeenCalledTimes(1);
		expect(onRowClick).not.toHaveBeenCalled();

		fireEvent.click(screen.getByText("Alpha"));
		expect(onRowClick).toHaveBeenCalledWith(rows[0], 0);
	});

	it("첫 표가 포커스를 받을 수 없으면(숨겨진 탭) 다음 표로 들어가고, 아무 표도 못 받으면 스크롤을 막지 않는다", () => {
		render(
			<>
				<Table
					columns={columns}
					data={rows}
					keyExtractor={(r) => r.id}
					aria-label="숨김"
					onRowClick={() => {}}
				/>
				<Table
					columns={columns}
					data={rows}
					keyExtractor={(r) => r.id}
					aria-label="보임"
					onRowClick={() => {}}
				/>
			</>,
		);
		const [hiddenTable, visibleTable] = screen.getAllByRole("table") as [HTMLElement, HTMLElement];
		// jsdom 은 레이아웃이 없어 display:none 행에도 포커스가 간다 - 숨김을 "focus() 가 아무것도 안 함" 으로 재현
		const hiddenRow = hiddenTable.querySelector("tbody tr") as HTMLElement;
		vi.spyOn(hiddenRow, "focus").mockImplementation(() => {});

		expect(fireEvent.keyDown(document.body, { key: "ArrowDown" })).toBe(false);
		expect(document.activeElement?.closest("table")).toBe(visibleTable);

		(document.activeElement as HTMLElement).blur();
		vi.spyOn(visibleTable.querySelector("tbody tr") as HTMLElement, "focus").mockImplementation(
			() => {},
		);
		expect(fireEvent.keyDown(document.body, { key: "ArrowDown" })).toBe(true);
	});

	it("clickable 이 아닌 표는 방향키를 받지 않는다", () => {
		render(<Table columns={columns} data={rows} keyExtractor={(r) => r.id} />);

		expect(fireEvent.keyDown(document.body, { key: "ArrowDown" })).toBe(true);
		expect(document.body).toHaveFocus();
	});
});

// 뮤테이션 테스트(`pnpm test:mutation`)에서 살아남은 분기를 잡는 단언들.
describe("Table 분기 단언", () => {
	it("포털로 띄운 셀 내용(행 DOM 밖) 클릭은 행 클릭이 아니다", () => {
		const onRowClick = vi.fn();
		render(
			<Table
				columns={[
					...columns,
					{
						key: "menu",
						header: "",
						render: (r) => createPortal(<div>메뉴 {r.id}</div>, document.body),
					},
				]}
				data={rows}
				keyExtractor={(r) => r.id}
				onRowClick={onRowClick}
			/>,
		);
		fireEvent.click(screen.getByText("메뉴 1"));
		expect(onRowClick).not.toHaveBeenCalled();
	});

	it("표를 감싼 바깥 컨트롤(role=button 카드 등)은 셀 클릭을 막지 않는다", () => {
		const onRowClick = vi.fn();
		render(
			<div role="button" tabIndex={0}>
				<Table columns={columns} data={rows} keyExtractor={(r) => r.id} onRowClick={onRowClick} />
			</div>,
		);
		fireEvent.click(screen.getByText("Alpha"));
		expect(onRowClick).toHaveBeenCalledWith(rows[0], 0);
	});

	it("체크박스 셀 여백 클릭은 행 클릭으로 올라가지 않는다", () => {
		const onRowClick = vi.fn();
		const { container } = render(
			<Table
				columns={columns}
				data={rows}
				keyExtractor={(r) => r.id}
				selectable
				rowKey={(r) => String(r.id)}
				onRowClick={onRowClick}
			/>,
		);
		fireEvent.click(container.querySelector("tbody .table_td_checkbox") as HTMLElement);
		expect(onRowClick).not.toHaveBeenCalled();
	});

	it("행에서 Space 도 Enter 처럼 행을 열고, 둘 다 기본 동작을 막는다", () => {
		const onRowClick = vi.fn();
		render(
			<Table columns={columns} data={rows} keyExtractor={(r) => r.id} onRowClick={onRowClick} />,
		);
		const row = screen.getAllByRole("row")[1] as HTMLElement;
		expect(fireEvent.keyDown(row, { key: " " })).toBe(false);
		expect(fireEvent.keyDown(row, { key: "Enter" })).toBe(false);
		expect(onRowClick).toHaveBeenCalledTimes(2);
		// 이동 · 활성화 키가 아니면 건드리지 않는다
		expect(fireEvent.keyDown(row, { key: "a" })).toBe(true);
	});

	it("Alt · Ctrl · Meta + ↓ 는 첫 행 진입으로 가로채지 않는다", () => {
		render(
			<Table columns={columns} data={rows} keyExtractor={(r) => r.id} onRowClick={() => {}} />,
		);
		for (const mod of ["altKey", "ctrlKey", "metaKey"]) {
			expect(fireEvent.keyDown(document.body, { key: "ArrowDown", [mod]: true })).toBe(true);
		}
		expect(document.body).toHaveFocus();
	});

	it("빈 선택 표의 전체 선택은 체크되지 않고 비활성, 데이터가 있으면 활성", () => {
		const { rerender } = render(
			<Table
				columns={columns}
				data={[]}
				keyExtractor={(r) => r.id}
				selectable
				rowKey={(r) => String(r.id)}
				selectedKeys={[]}
			/>,
		);
		const selectAll = () => screen.getByRole("checkbox", { name: "전체 선택" });
		expect(selectAll()).not.toBeChecked();
		expect(selectAll()).toBeDisabled();

		rerender(
			<Table
				columns={columns}
				data={rows}
				keyExtractor={(r) => r.id}
				selectable
				rowKey={(r) => String(r.id)}
				selectedKeys={[]}
			/>,
		);
		expect(selectAll()).toBeEnabled();
	});

	it("선택된 행 하나를 풀면 그 키만 빠진다", () => {
		const onSelectionChange = vi.fn();
		render(
			<Table
				columns={columns}
				data={rows}
				keyExtractor={(r) => r.id}
				selectable
				rowKey={(r) => String(r.id)}
				selectedKeys={["1", "2"]}
				onSelectionChange={onSelectionChange}
			/>,
		);
		fireEvent.click(screen.getByRole("checkbox", { name: "1번째 행 선택" }));
		expect(onSelectionChange).toHaveBeenCalledWith(["2"]);
	});

	it("핸들러 없이 정렬 · 선택을 눌러도 깨지지 않는다", () => {
		render(
			<Table
				columns={[{ key: "name", header: "Name", sortable: true }]}
				data={rows}
				keyExtractor={(r) => r.id}
				selectable
				rowKey={(r) => String(r.id)}
			/>,
		);
		expect(() => {
			fireEvent.click(screen.getByRole("button", { name: "Name" }));
			fireEvent.click(screen.getByRole("checkbox", { name: "전체 선택" }));
			fireEvent.click(screen.getByRole("checkbox", { name: "1번째 행 선택" }));
		}).not.toThrow();
	});

	it("정렬 중이 아닌 다른 sortable 열은 aria-sort none · 중립 아이콘을 유지한다", () => {
		const { container } = render(
			<Table
				columns={[
					{ key: "name", header: "Name", sortable: true },
					{ key: "score", header: "Score", sortable: true },
				]}
				data={rows}
				keyExtractor={(r) => r.id}
				sort={{ key: "name", direction: "asc" }}
			/>,
		);
		const [nameTh, scoreTh] = Array.from(container.querySelectorAll("th"));
		expect(nameTh).toHaveAttribute("aria-sort", "ascending");
		expect(nameTh?.querySelector(".lucide-arrow-up")).not.toBeNull();
		expect(scoreTh).toHaveAttribute("aria-sort", "none");
		expect(scoreTh?.querySelector(".lucide-arrow-up-down")).not.toBeNull();
		expect(scoreTh?.querySelector(".table_sort_icon_active")).toBeNull();
	});

	it("desc 정렬은 아래 화살표 아이콘을 쓴다", () => {
		const { container } = render(
			<Table
				columns={[{ key: "name", header: "Name", sortable: true }]}
				data={rows}
				keyExtractor={(r) => r.id}
				sort={{ key: "name", direction: "desc" }}
			/>,
		);
		expect(container.querySelector("th .lucide-arrow-down")).not.toBeNull();
		expect(container.querySelector("th .lucide-arrow-up")).toBeNull();
	});

	it("정렬 · 정렬 기준 클래스를 th 와 td(스켈레톤 포함)에 붙인다", () => {
		const cols: TableColumn<Row>[] = [
			{ key: "name", header: "Name" },
			{ key: "score", header: "Score", align: "right", sortable: true },
		];
		const { container, rerender } = render(
			<Table columns={cols} data={rows} keyExtractor={(r) => r.id} />,
		);
		const [nameTh, scoreTh] = Array.from(container.querySelectorAll("th"));
		expect(nameTh?.className).toBe("table_th");
		expect(scoreTh).toHaveClass("table_align_right", "table_th_sortable");
		const firstRowTds = container.querySelectorAll("tbody tr:first-child td");
		expect(firstRowTds[0]?.className).toBe("table_td");
		expect(firstRowTds[1]).toHaveClass("table_align_right");

		rerender(
			<Table
				columns={cols}
				data={rows}
				keyExtractor={(r) => r.id}
				isLoading
				selectable
				rowKey={(r) => String(r.id)}
			/>,
		);
		const skeletonTds = container.querySelectorAll("tbody tr:first-child td");
		// 선택 가능하면 스켈레톤 행에도 체크박스 칸을 비워 둬 열이 밀리지 않는다
		expect(skeletonTds).toHaveLength(3);
		expect(skeletonTds[0]).toHaveClass("table_td_checkbox");
		expect(skeletonTds[1]?.className).toBe("table_td");
		expect(skeletonTds[2]).toHaveClass("table_align_right");
	});

	it("행 상태 클래스 - hoverable 기본 on, 선택 행 표시", () => {
		const { container, rerender } = render(
			<Table
				columns={columns}
				data={rows}
				keyExtractor={(r) => r.id}
				selectable
				rowKey={(r) => String(r.id)}
				selectedKeys={["1"]}
			/>,
		);
		const bodyRows = () => container.querySelectorAll("tbody tr");
		expect(bodyRows()[0]).toHaveClass("table_row_hoverable", "table_row_selected");
		expect(bodyRows()[1]).not.toHaveClass("table_row_selected");

		rerender(<Table columns={columns} data={rows} keyExtractor={(r) => r.id} hoverable={false} />);
		expect(bodyRows()[0]).not.toHaveClass("table_row_hoverable");
		// stickyHeader 기본 off
		expect(container.firstElementChild).not.toHaveClass("table_sticky_header");
	});

	it("aria-busy 는 로딩 중에만 붙는다", () => {
		const { rerender } = render(<Table columns={columns} data={rows} keyExtractor={(r) => r.id} />);
		expect(screen.getByRole("table")).not.toHaveAttribute("aria-busy");
		rerender(<Table columns={columns} data={rows} keyExtractor={(r) => r.id} isLoading />);
		expect(screen.getByRole("table")).toHaveAttribute("aria-busy", "true");
	});

	it("clickable 이 아닌 표에는 행 동작 힌트를 두지 않는다", () => {
		const { container } = render(
			<Table columns={columns} data={rows} keyExtractor={(r) => r.id} rowClickHint="열기" />,
		);
		expect(container.querySelector(".table_sr_only")).toBeNull();
	});
});

describe("Table - 고정 너비 · 말줄임 · 카드 (#915)", () => {
	it("layout=fixed 면 표에 고정 레이아웃 클래스를 붙이고 minWidth 는 변수로 넘긴다", () => {
		const { container } = render(
			<Table
				columns={columns}
				data={rows}
				keyExtractor={(r) => r.id}
				layout="fixed"
				minWidth="60rem"
			/>,
		);
		const table = container.querySelector("table") as HTMLTableElement;
		expect(table).toHaveClass("table", "table_layout_fixed");
		expect(table.style.getPropertyValue("--table-min-width")).toBe("60rem");
	});

	it("기본은 자동 레이아웃이고 인라인 스타일을 남기지 않는다", () => {
		const { container } = render(
			<Table columns={columns} data={rows} keyExtractor={(r) => r.id} />,
		);
		const table = container.querySelector("table") as HTMLTableElement;
		expect(table).not.toHaveClass("table_layout_fixed");
		expect(table.getAttribute("style")).toBeNull();
	});

	it("truncate 칸은 말줄임 클래스와 전체 값 title 을 단다 - render 칸에는 title 을 짓지 않는다", () => {
		const cols: TableColumn<Row>[] = [
			{ key: "name", header: "Name", truncate: true },
			{ key: "score", header: "Score", truncate: true, render: (r) => <b>{r.score}점</b> },
		];
		render(<Table columns={cols} data={rows} keyExtractor={(r) => r.id} />);
		const nameCell = screen.getByText("Alpha");
		expect(nameCell).toHaveClass("table_td_truncate");
		expect(nameCell).toHaveAttribute("title", "Alpha");
		const scoreCell = screen.getByText("90점").closest("td") as HTMLElement;
		expect(scoreCell).toHaveClass("table_td_truncate");
		expect(scoreCell).not.toHaveAttribute("title");
	});

	it("cards 면 래퍼에 카드 클래스를, 칸에 문자열 머리를 data-label 로 단다", () => {
		const cols: TableColumn<Row>[] = [
			{ key: "name", header: "Name" },
			{ key: "score", header: <span>Score</span> },
		];
		const { container } = render(
			<Table columns={cols} data={rows} keyExtractor={(r) => r.id} cards />,
		);
		expect(container.firstElementChild).toHaveClass("table_wrapper", "table_cards");
		expect(screen.getByText("Alpha")).toHaveAttribute("data-label", "Name");
		// ReactNode 머리는 글자로 옮길 수 없어 라벨을 짓지 않는다
		expect(screen.getByText("90")).not.toHaveAttribute("data-label");
	});

	it("cardLabel 이 있으면 머리 대신 그 글자를 카드 라벨로 쓴다", () => {
		const cols: TableColumn<Row>[] = [
			{ key: "name", header: "Name", cardLabel: "이름" },
			{ key: "score", header: <span>★</span>, cardLabel: "점수" },
		];
		render(<Table columns={cols} data={rows} keyExtractor={(r) => r.id} cards />);
		expect(screen.getByText("Alpha")).toHaveAttribute("data-label", "이름");
		expect(screen.getByText("90")).toHaveAttribute("data-label", "점수");
	});

	it("cards 면 표 요소에 role 을 명시해 display: block 에도 표 의미를 붙잡는다 - 보통 표에는 달지 않는다", () => {
		const { container, rerender } = render(
			<Table
				columns={columns}
				data={rows}
				keyExtractor={(r) => r.id}
				cards
				selectable
				rowKey={(r) => String(r.id)}
			/>,
		);
		const roleOf = (sel: string) =>
			Array.from(container.querySelectorAll(sel)).map((el) => el.getAttribute("role"));
		expect(roleOf("table")).toEqual(["table"]);
		expect(roleOf("thead, tbody")).toEqual(["rowgroup", "rowgroup"]);
		expect(new Set(roleOf("tr"))).toEqual(new Set(["row"]));
		expect(new Set(roleOf("th"))).toEqual(new Set(["columnheader"]));
		expect(new Set(roleOf("td"))).toEqual(new Set(["cell"]));

		rerender(<Table columns={columns} data={rows} keyExtractor={(r) => r.id} />);
		expect(container.querySelectorAll("[role]")).toHaveLength(0);
	});

	it("cards 가 아니면 data-label 을 달지 않는다", () => {
		render(<Table columns={columns} data={rows} keyExtractor={(r) => r.id} />);
		expect(screen.getByText("Alpha")).not.toHaveAttribute("data-label");
	});
});
