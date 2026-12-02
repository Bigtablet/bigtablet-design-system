import { fireEvent, render, screen } from "@testing-library/react";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import type { TableColumn } from "../table";
import { DataView } from "./index";

interface User extends Record<string, unknown> {
	id: string;
	name: string;
}

const COLUMNS: TableColumn<User>[] = [{ key: "name", header: "이름", render: (u) => u.name }];

const USERS: User[] = [
	{ id: "1", name: "홍길동" },
	{ id: "2", name: "김민준" },
];

const rowKey = (u: User) => u.id;

describe("DataView", () => {
	// ── 네 상태 분기 ────────────────────────────────────────────────────────
	// 이 넷을 한 곳에서 가르는 것이 DataView 의 존재 이유다. 화면마다 손으로 분기하면
	// 에러 상태를 빠뜨린 목록이 생긴다.

	describe("state branching", () => {
		it("shows the table when data arrives", () => {
			render(<DataView query={{ data: USERS }} columns={COLUMNS} rowKey={rowKey} />);

			expect(screen.getByRole("table")).toBeInTheDocument();
			expect(screen.getByText("홍길동")).toBeInTheDocument();
		});

		it("shows the error state instead of the table when the query failed", () => {
			render(
				<DataView
					query={{ data: undefined, error: new Error("boom") }}
					columns={COLUMNS}
					rowKey={rowKey}
				/>,
			);

			expect(screen.queryByRole("table")).not.toBeInTheDocument();
			expect(screen.getByText("불러오지 못했습니다")).toBeInTheDocument();
		});

		it("offers a retry only when the query can refetch", () => {
			const refetch = vi.fn();
			const { rerender } = render(
				<DataView
					query={{ data: undefined, error: new Error("boom"), refetch }}
					columns={COLUMNS}
					rowKey={rowKey}
				/>,
			);

			fireEvent.click(screen.getByRole("button", { name: "다시 시도" }));
			expect(refetch).toHaveBeenCalledTimes(1);

			rerender(
				<DataView
					query={{ data: undefined, error: new Error("boom") }}
					columns={COLUMNS}
					rowKey={rowKey}
				/>,
			);
			expect(screen.queryByRole("button", { name: "다시 시도" })).not.toBeInTheDocument();
		});

		it("shows the empty state when the query returned nothing", () => {
			render(<DataView query={{ data: [] }} columns={COLUMNS} rowKey={rowKey} />);

			expect(screen.getByText("데이터가 없습니다")).toBeInTheDocument();
			expect(screen.queryByRole("table")).not.toBeInTheDocument();
		});

		it("keeps the table while loading so the skeleton shows instead of the empty state", () => {
			// 빈 배열 + 로딩을 empty 로 처리하면 "없음 -> 스켈레톤 -> 데이터" 로 두 번 깜빡인다.
			render(<DataView query={{ data: [], isLoading: true }} columns={COLUMNS} rowKey={rowKey} />);

			expect(screen.queryByText("데이터가 없습니다")).not.toBeInTheDocument();
			expect(screen.getByRole("table")).toBeInTheDocument();
		});
	});

	// ── 선택 액션 ───────────────────────────────────────────────────────────

	describe("selection", () => {
		it("adds the checkbox column only when there are selection actions", () => {
			const { rerender } = render(
				<DataView query={{ data: USERS }} columns={COLUMNS} rowKey={rowKey} />,
			);
			expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();

			rerender(
				<DataView
					query={{ data: USERS }}
					columns={COLUMNS}
					rowKey={rowKey}
					selectionActions={[{ label: "삭제", onRun: vi.fn() }]}
				/>,
			);
			expect(screen.getAllByRole("checkbox").length).toBeGreaterThan(0);
		});

		it("reveals the action bar with the selected keys and announces the count", () => {
			const onRun = vi.fn();
			render(
				<DataView
					query={{ data: USERS }}
					columns={COLUMNS}
					rowKey={rowKey}
					selectionActions={[{ label: "삭제", danger: true, onRun }]}
				/>,
			);

			expect(screen.queryByRole("button", { name: "삭제" })).not.toBeInTheDocument();

			// 첫 데이터 행의 체크박스 (0번은 전체 선택)
			fireEvent.click(screen.getAllByRole("checkbox")[1]!);

			// role="status" - 선택이 바뀌면 스크린리더가 개수를 읽는다.
			expect(screen.getByRole("status")).toHaveTextContent("1개 선택됨");

			fireEvent.click(screen.getByRole("button", { name: "삭제" }));
			expect(onRun).toHaveBeenCalledWith(["1"]);
		});

		it("clears the selection and hides the bar", () => {
			render(
				<DataView
					query={{ data: USERS }}
					columns={COLUMNS}
					rowKey={rowKey}
					selectionActions={[{ label: "삭제", onRun: vi.fn() }]}
				/>,
			);

			fireEvent.click(screen.getAllByRole("checkbox")[1]!);
			fireEvent.click(screen.getByRole("button", { name: "선택 해제" }));

			expect(screen.queryByRole("status")).not.toBeInTheDocument();
		});
	});

	// ── 툴바 · 페이지네이션 ─────────────────────────────────────────────────

	it("wires the search box to onSearchChange", () => {
		const onSearchChange = vi.fn();
		render(
			<DataView
				query={{ data: USERS }}
				columns={COLUMNS}
				rowKey={rowKey}
				toolbar={{ search: true, searchValue: "", onSearchChange }}
			/>,
		);

		fireEvent.change(screen.getByRole("searchbox"), { target: { value: "박" } });
		expect(onSearchChange).toHaveBeenCalledWith("박");
	});

	it("hides pagination when there is only one page", () => {
		// 한 페이지짜리 목록에 이전/다음이 떠 있으면 더 있는 것처럼 읽힌다.
		const { rerender } = render(
			<DataView
				query={{ data: USERS }}
				columns={COLUMNS}
				rowKey={rowKey}
				pagination={{ page: 1, totalPages: 1, onPageChange: vi.fn() }}
			/>,
		);
		expect(screen.queryByRole("navigation")).not.toBeInTheDocument();

		rerender(
			<DataView
				query={{ data: USERS }}
				columns={COLUMNS}
				rowKey={rowKey}
				pagination={{ page: 1, totalPages: 3, onPageChange: vi.fn() }}
			/>,
		);
		expect(screen.getByRole("navigation")).toBeInTheDocument();
	});
	it("drops selections that the new data no longer contains", () => {
		// 검색어를 바꾸면 홍길동은 목록에서 사라지는데 선택은 남았다. 화면에는 체크된 칸이
		// 하나도 없는데 액션 줄이 "1개 선택됨" 이고, 삭제를 누르면 보이지 않는 그 행이 지워진다.
		const onRun = vi.fn();
		const View = ({ data }: { data: User[] }) => (
			<DataView
				query={{ data }}
				columns={COLUMNS}
				rowKey={rowKey}
				selectionActions={[{ label: "삭제", danger: true, onRun }]}
			/>
		);

		const { rerender } = render(<View data={USERS} />);
		fireEvent.click(screen.getAllByRole("checkbox")[1]!);
		expect(screen.getByRole("status")).toHaveTextContent("1개 선택됨");

		rerender(<View data={USERS.filter((u) => u.id !== "1")} />);

		expect(screen.queryByRole("status")).not.toBeInTheDocument();
		expect(screen.queryByRole("button", { name: "삭제" })).not.toBeInTheDocument();
	});
	it("numbers row checkboxes across pages when pageSize is given", () => {
		// 쪽을 넘겨도 라벨이 "1번째 행 선택" 으로 되돌아가면 어느 쪽인지 알 수 없다.
		render(
			<DataView
				query={{ data: USERS }}
				columns={COLUMNS}
				rowKey={rowKey}
				selectionActions={[{ label: "삭제", onRun: vi.fn() }]}
				pagination={{ page: 3, totalPages: 5, pageSize: 10, onPageChange: vi.fn() }}
			/>,
		);

		expect(screen.getByRole("checkbox", { name: "21번째 행 선택" })).toBeInTheDocument();
	});

	it("keeps page-local numbering when pageSize is absent", () => {
		// pageSize 없이는 전체 순번을 계산할 수 없다 - 예전 동작을 유지한다.
		render(
			<DataView
				query={{ data: USERS }}
				columns={COLUMNS}
				rowKey={rowKey}
				selectionActions={[{ label: "삭제", onRun: vi.fn() }]}
				pagination={{ page: 3, totalPages: 5, onPageChange: vi.fn() }}
			/>,
		);

		expect(screen.getByRole("checkbox", { name: "1번째 행 선택" })).toBeInTheDocument();
	});

	it("passes custom selection labels through to the table", () => {
		// 기본 라벨은 순번만 읽는다 - 행을 이름으로 구분하려면 둘째 인자로 오는 행 데이터를 쓴다.
		render(
			<DataView
				query={{ data: USERS }}
				columns={COLUMNS}
				rowKey={rowKey}
				selectionActions={[{ label: "삭제", onRun: vi.fn() }]}
				selectAllLabel="사용자 전체 선택"
				selectRowLabel={(_, row) => `${row.name} 선택`}
			/>,
		);

		expect(screen.getByRole("checkbox", { name: "사용자 전체 선택" })).toBeInTheDocument();
		expect(screen.getByRole("checkbox", { name: "홍길동 선택" })).toBeInTheDocument();
		expect(screen.getByRole("checkbox", { name: "김민준 선택" })).toBeInTheDocument();
	});

	it("offsets the custom row label by the page when pageSize is given", () => {
		// 커스텀 라벨도 전체 순번을 받아야 3쪽의 첫 행이 1번으로 읽히지 않는다.
		render(
			<DataView
				query={{ data: USERS }}
				columns={COLUMNS}
				rowKey={rowKey}
				selectionActions={[{ label: "삭제", onRun: vi.fn() }]}
				pagination={{ page: 3, totalPages: 5, pageSize: 10, onPageChange: vi.fn() }}
				selectRowLabel={(index, row) => `${index + 1}행 ${row.name} 선택`}
			/>,
		);

		// 첫 인자는 전체 순번, 둘째는 그 쪽의 행 - 오프셋을 소비자가 다시 계산할 필요가 없다.
		expect(screen.getByRole("checkbox", { name: "21행 홍길동 선택" })).toBeInTheDocument();
		expect(screen.getByRole("checkbox", { name: "22행 김민준 선택" })).toBeInTheDocument();
	});

	// 같은 쪽에서 지운 행의 선택은 페이지네이션이 있어도 버린다 (#983)
	it("drops the selection of a row removed from the current page", () => {
		const onRun = vi.fn();
		const View = ({ data, page = 1 }: { data: User[]; page?: number }) => (
			<DataView
				query={{ data }}
				columns={COLUMNS}
				rowKey={rowKey}
				selectionActions={[{ label: "삭제", onRun }]}
				pagination={{ page, totalPages: 3, onPageChange: vi.fn() }}
			/>
		);
		const { rerender } = render(<View data={USERS} />);
		fireEvent.click(screen.getAllByRole("checkbox")[1]!);
		// 다른 쪽으로 넘어가도 선택은 남는다
		rerender(<View data={[{ id: "9", name: "이서연" }]} page={2} />);
		expect(screen.getByRole("status")).toHaveTextContent("1개 선택됨");
		rerender(<View data={USERS} page={1} />);
		rerender(<View data={USERS.filter((u) => u.id !== "1")} page={1} />);
		expect(screen.queryByRole("status")).not.toBeInTheDocument();
	});

	it("clears the selection when the search value changes", () => {
		const View = ({ q }: { q: string }) => (
			<DataView
				query={{ data: USERS }}
				columns={COLUMNS}
				rowKey={rowKey}
				toolbar={{ search: true, searchValue: q, onSearchChange: vi.fn() }}
				selectionActions={[{ label: "삭제", onRun: vi.fn() }]}
				pagination={{ page: 1, totalPages: 3, onPageChange: vi.fn() }}
			/>
		);
		const { rerender } = render(<View q="" />);
		fireEvent.click(screen.getAllByRole("checkbox")[1]!);
		rerender(<View q="박" />);
		// 검색 상태 공지(status)는 늘 있다 - 선택 줄만 사라졌는지 본다
		expect(screen.queryByText(/개 선택됨/)).not.toBeInTheDocument();
	});

	it("keeps the toolbar on error so the query can be changed", () => {
		render(
			<DataView
				query={{ data: undefined, error: new Error("x") }}
				columns={COLUMNS}
				rowKey={rowKey}
				toolbar={{ search: true, searchValue: "", onSearchChange: vi.fn() }}
			/>,
		);
		expect(screen.getByRole("searchbox")).toBeInTheDocument();
	});

	// keepPreviousData - 쪽이 먼저 바뀌고 이전 쪽 목록이 남은 렌더에서 다른 쪽 선택을 지우지 않는다
	it("keeps other-page selection while the previous page data is still shown", () => {
		const View = ({ data, page }: { data: User[]; page: number }) => (
			<DataView
				query={{ data }}
				columns={COLUMNS}
				rowKey={rowKey}
				selectionActions={[{ label: "삭제", onRun: vi.fn() }]}
				pagination={{ page, totalPages: 3, onPageChange: vi.fn() }}
			/>
		);
		const { rerender } = render(<View data={USERS} page={1} />);
		fireEvent.click(screen.getAllByRole("checkbox")[1]!);
		rerender(<View data={USERS} page={2} />);
		rerender(<View data={[{ id: "9", name: "이서연" }]} page={2} />);
		expect(screen.getByRole("status")).toHaveTextContent("1개 선택됨");
	});
});

// 검색어로 0건이면 "데이터 없음" 과 구분하고, 지우기 · 공지를 준다
describe("DataView search with no results", () => {
	const Demo = () => {
		const [q, setQ] = React.useState("zz");
		return (
			<DataView
				query={{ data: q ? [] : [{ id: "1", name: "홍길동" }] }}
				columns={COLUMNS}
				rowKey={rowKey}
				toolbar={{ search: true, searchValue: q, onSearchChange: setQ }}
			/>
		);
	};

	it("names the query, announces it, and clears it back to the search box", () => {
		render(<Demo />);
		// 화면의 빈 상태 제목 + 스크린리더용 status 둘
		expect(screen.getAllByText("'zz' 검색 결과가 없습니다")).toHaveLength(2);
		expect(screen.getByRole("status")).toHaveTextContent("'zz' 검색 결과가 없습니다");
		fireEvent.click(screen.getByRole("button", { name: "검색어 지우기" }));
		expect(screen.getByRole("searchbox")).toHaveValue("");
		expect(document.activeElement).toBe(screen.getByRole("searchbox"));
		expect(screen.getByRole("status")).toHaveTextContent("");
		expect(screen.getByRole("table")).toBeInTheDocument();
	});

	it("keeps the plain empty message without a search term", () => {
		render(
			<DataView
				query={{ data: [] }}
				columns={COLUMNS}
				rowKey={rowKey}
				toolbar={{ search: true, searchValue: "" }}
			/>,
		);
		expect(screen.getByText("데이터가 없습니다")).toBeInTheDocument();
		expect(screen.queryByRole("button", { name: "검색어 지우기" })).not.toBeInTheDocument();
	});
});

// "다시 시도" 는 오류가 풀리면 사라진다 - 키보드로 눌렀으면 포커스를 목록 안으로 옮긴다
describe("DataView retry focus", () => {
	const Demo = ({ search }: { search?: boolean }) => {
		const [failed, setFailed] = React.useState(true);
		return (
			<DataView
				query={{
					data: failed ? undefined : USERS,
					error: failed ? new Error("x") : undefined,
					refetch: () => setFailed(false),
				}}
				columns={COLUMNS}
				rowKey={rowKey}
				toolbar={search ? { search: true, searchValue: "", onSearchChange: () => {} } : undefined}
			/>
		);
	};

	it("moves keyboard focus to the first field after a keyboard retry", () => {
		render(<Demo search />);
		const retry = screen.getByRole("button", { name: "다시 시도" });
		retry.focus();
		fireEvent.click(retry, { detail: 0 });
		expect(screen.getByRole("table")).toBeInTheDocument();
		expect(document.activeElement).toBe(screen.getByRole("searchbox"));
	});

	it("falls back to the list itself when nothing inside can take focus", () => {
		const { container } = render(<Demo />);
		expect(container.querySelector(".data_view")?.hasAttribute("tabindex")).toBe(false);
		const retry = screen.getByRole("button", { name: "다시 시도" });
		retry.focus();
		fireEvent.click(retry, { detail: 0 });
		const root = container.querySelector(".data_view") as HTMLElement;
		expect(document.activeElement).toBe(root);
		// 이때만 tabIndex 를 받고, 포커스가 떠나면 걷는다 - 평소에는 클릭으로 포커스를 받지 않는다
		root.blur();
		expect(root.hasAttribute("tabindex")).toBe(false);
	});

	it("leaves focus alone on a pointer retry", () => {
		render(<Demo search />);
		fireEvent.click(screen.getByRole("button", { name: "다시 시도" }), { detail: 1 });
		expect(document.activeElement).not.toBe(screen.getByRole("searchbox"));
	});
});
