/// <reference types="@vitest/browser-playwright" />
import { render, screen } from "@testing-library/react";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { cdp, page, userEvent } from "vitest/browser";
import "../../../vanilla/scss/_table.scss";
import { Button } from "../../general/button";
import "../../general/button/style.scss";
import "./table-cell-control.fixture.scss";
import { Table, type TableColumn } from "./index";
import "./style.scss";

const rows = [
	{ id: 1, name: "회의 A", owner: "홍길동" },
	{ id: 2, name: "회의 B", owner: "김민준" },
];
type Row = (typeof rows)[number];
const columns: TableColumn<Row>[] = [
	{ key: "name", header: "이름" },
	{ key: "owner", header: "담당" },
];

const cellShadows = (row: HTMLElement) =>
	Array.from(row.children).map((c) => getComputedStyle(c).boxShadow);

describe("Table clickable row focus (Chromium)", () => {
	it("draws a 2px focus border around the row on keyboard focus (#802)", async () => {
		render(
			<>
				<button type="button">앞</button>
				<Table columns={columns} data={rows} keyExtractor={(r) => r.id} onRowClick={() => {}} />
			</>,
		);
		await userEvent.click(screen.getByRole("button", { name: "앞" }));
		await userEvent.keyboard("{Tab}");
		const row = document.activeElement as HTMLElement;
		expect(row.tagName).toBe("TR");
		expect(row.matches(":focus-visible")).toBe(true);

		const [first, last] = cellShadows(row);
		// 첫 셀은 왼쪽 변 + 위아래, 마지막 셀은 오른쪽 변 + 위아래
		expect(first).toContain("inset");
		expect(first).toMatch(/2px 0px 0px 0px/);
		expect(last).toMatch(/-2px 0px 0px 0px/);
		for (const shadow of [first, last]) {
			expect(shadow).toMatch(/0px 2px 0px 0px/);
			expect(shadow).toMatch(/0px -2px 0px 0px/);
		}
		// 고대비 모드 폴백 - 평소엔 투명이고 forced-colors 에서 시스템 색으로 칠해진다
		const style = getComputedStyle(row);
		expect(style.outlineStyle).toBe("solid");
		expect(style.outlineWidth).toBe("2px");
		expect(style.outlineColor).toBe("rgba(0, 0, 0, 0)");
	});

	it("shows no border when the row is clicked with the mouse", async () => {
		render(
			<Table columns={columns} data={rows} keyExtractor={(r) => r.id} onRowClick={() => {}} />,
		);
		const row = screen.getByText("회의 A").closest("tr") as HTMLElement;
		await userEvent.click(row);
		expect(row.matches(":focus-visible")).toBe(false);
		for (const shadow of cellShadows(row)) expect(shadow).toBe("none");
	});

	it("flips the border to the dark theme's focus colour", async () => {
		document.documentElement.setAttribute("data-theme", "dark");
		try {
			render(
				<>
					<button type="button">앞</button>
					<Table columns={columns} data={rows} keyExtractor={(r) => r.id} onRowClick={() => {}} />
				</>,
			);
			await userEvent.click(screen.getByRole("button", { name: "앞" }));
			await userEvent.keyboard("{Tab}");
			const [first] = cellShadows(document.activeElement as HTMLElement);
			// `--bt-color-border-focus` 가 다크에서 흰색(neutral 0)이다
			expect(first).toContain("rgb(255, 255, 255)");
		} finally {
			document.documentElement.removeAttribute("data-theme");
		}
	});

	// theme.scss 의 forced-colors 전역 outline 은 offset 을 important 로 덮지 않는다 -
	// 행은 셀 안쪽(-2px)에 그리는 자기 offset 을 유지해야 이웃 행과 겹치지 않는다.
	it("keeps the row's inset outline offset in forced-colors mode", async () => {
		const setForcedColors = (value: "active" | "none") =>
			cdp().send("Emulation.setEmulatedMedia", { features: [{ name: "forced-colors", value }] });
		await setForcedColors("active");
		try {
			render(
				<>
					<button type="button">앞</button>
					<Table columns={columns} data={rows} keyExtractor={(r) => r.id} onRowClick={() => {}} />
				</>,
			);
			await userEvent.click(screen.getByRole("button", { name: "앞" }));
			await userEvent.keyboard("{Tab}");
			const style = getComputedStyle(document.activeElement as HTMLElement);
			expect(style.outlineStyle).toBe("solid");
			expect(style.outlineWidth).toBe("2px");
			expect(style.outlineOffset).toBe("-2px");
		} finally {
			await setForcedColors("none");
		}
	});
});

describe("Table fixed layout · cards (Chromium, #915)", () => {
	type Log = { id: number; time: string; who: string; body: string };
	const logCols: TableColumn<Log>[] = [
		{ key: "time", header: "시각", width: "12rem", truncate: true },
		{ key: "who", header: "사람", width: "8rem", truncate: true },
		{ key: "body", header: "내용" },
	];
	const page1: Log[] = [{ id: 1, time: "2026-10-28 09:00:00", who: "홍길동", body: "짧음" }];
	const page2: Log[] = [
		{
			id: 2,
			time: "2026-10-28 09:00:01",
			who: "아주아주긴이름을가진사람입니다",
			body: "x".repeat(200),
		},
	];
	const colLefts = (container: HTMLElement) =>
		Array.from(container.querySelectorAll("th")).map((th) =>
			Math.round(th.getBoundingClientRect().left),
		);

	it("keeps column positions across pages with different content", async () => {
		const { container, rerender } = render(
			<div style={{ width: 900 }}>
				<Table columns={logCols} data={page1} keyExtractor={(r) => r.id} layout="fixed" />
			</div>,
		);
		const before = colLefts(container);
		rerender(
			<div style={{ width: 900 }}>
				<Table columns={logCols} data={page2} keyExtractor={(r) => r.id} layout="fixed" />
			</div>,
		);
		expect(colLefts(container)).toEqual(before);
		// 긴 이름은 잘리고(말줄임) 긴 본문은 칸 안에서 끊겨 표가 넘치지 않는다
		const who = screen.getByText("아주아주긴이름을가진사람입니다");
		expect(getComputedStyle(who).textOverflow).toBe("ellipsis");
		expect(who.scrollWidth).toBeGreaterThan(who.clientWidth);
		const wrapper = container.querySelector(".table_wrapper") as HTMLElement;
		expect(wrapper.scrollWidth).toBe(wrapper.clientWidth);
	});

	it("holds minWidth and scrolls the wrapper instead of squashing", () => {
		const { container } = render(
			<div style={{ width: 320 }}>
				<Table
					columns={logCols}
					data={page1}
					keyExtractor={(r) => r.id}
					layout="fixed"
					minWidth="40rem"
				/>
			</div>,
		);
		const table = container.querySelector("table") as HTMLElement;
		expect(table.getBoundingClientRect().width).toBe(640);
		const wrapper = container.querySelector(".table_wrapper") as HTMLElement;
		expect(wrapper.scrollWidth).toBeGreaterThan(wrapper.clientWidth);
	});

	it("applies minWidth in the default auto layout too", () => {
		const { container } = render(
			<div style={{ width: 320 }}>
				<Table columns={logCols} data={page1} keyExtractor={(r) => r.id} minWidth="40rem" />
			</div>,
		);
		expect((container.querySelector("table") as HTMLElement).getBoundingClientRect().width).toBe(
			640,
		);
	});

	it("keeps sort buttons and select-all visible and clickable on cards", async () => {
		await page.viewport(375, 667);
		const sortable = logCols.map((c) => (c.key === "time" ? { ...c, sortable: true } : c));
		const onSortChange = vi.fn();
		const { container } = render(
			<Table
				columns={sortable}
				data={page1}
				keyExtractor={(r) => r.id}
				cards
				onSortChange={onSortChange}
				selectable
				rowKey={(r) => String(r.id)}
			/>,
		);
		const sortButton = screen.getByRole("button", { name: /시각/ });
		// Checkbox 는 native input 을 화면에서 숨기고 상자를 따로 그린다 - 그 칸을 잰다
		const selectAll = screen
			.getByRole("checkbox", { name: "전체 선택" })
			.closest("th") as HTMLElement;
		for (const el of [sortButton, selectAll]) {
			const r = el.getBoundingClientRect();
			expect(r.width).toBeGreaterThan(8);
			expect(r.height).toBeGreaterThan(8);
		}
		// 조작할 것이 없는 머리 칸(사람 · 내용)은 여전히 화면 읽기용
		const plainTh = Array.from(container.querySelectorAll("th")).find(
			(th) => th.textContent === "사람",
		) as HTMLElement;
		// 열 width 인라인 스타일이 1px 를 이겨 폭은 남지만, absolute + clip 이라 보이지도 자리를 차지하지도 않는다
		expect(getComputedStyle(plainTh).position).toBe("absolute");
		expect(getComputedStyle(plainTh).clipPath).toContain("inset(50%)");
		await userEvent.click(sortButton);
		expect(onSortChange).toHaveBeenCalledWith({ key: "time", direction: "asc" });
		await page.viewport(1280, 800);
	});

	it("stacks rows as labelled cards on compact screens and hides the head visually", async () => {
		await page.viewport(375, 667);
		const { container } = render(
			<Table
				columns={logCols}
				data={page2}
				keyExtractor={(r) => r.id}
				layout="fixed"
				minWidth="60rem"
				cards
			/>,
		);
		const wrapper = container.querySelector(".table_wrapper") as HTMLElement;
		// 카드에서는 minWidth 를 풀어 가로로 넘치지 않는다
		expect(wrapper.scrollWidth).toBe(wrapper.clientWidth);
		const thead = container.querySelector("thead") as HTMLElement;
		expect(thead.getBoundingClientRect().height).toBeLessThanOrEqual(1);
		const cells = Array.from(container.querySelectorAll("tbody td")) as HTMLElement[];
		// 칸이 세로로 쌓이고 한 줄을 다 쓴다
		const [a, b] = cells.map((c) => c.getBoundingClientRect());
		expect(b?.top).toBeGreaterThanOrEqual(a?.bottom ?? 0);
		expect(Math.round(a?.width ?? 0)).toBe(Math.round(b?.width ?? 0));
		expect(getComputedStyle(cells[0] as HTMLElement, "::before").content).toBe('"시각"');
		await page.viewport(1280, 800);
	});
});

// 넘치는 상자에 tabindex="0" 이 붙으면 키보드로 들어올 수 있다 - 브라우저 기본 파란 테두리가 아니라
// 다른 DS 컨트롤과 같은 링이어야 한다 (#939)
describe("Table scroll box focus (Chromium)", () => {
	const RING = /0px 0px 0px 4px/;

	it("rings the React scroll box on keyboard focus", async () => {
		await page.viewport(400, 600);
		render(
			<>
				<button type="button">앞</button>
				<Table columns={columns} data={rows} keyExtractor={(r) => r.id} minWidth="800px" />
			</>,
		);
		const box = document.querySelector(".table_wrapper") as HTMLElement;
		await expect.poll(() => box.getAttribute("tabindex")).toBe("0");
		await userEvent.click(screen.getByRole("button", { name: "앞" }));
		await userEvent.keyboard("{Tab}");
		expect(box).toHaveFocus();
		expect(getComputedStyle(box).boxShadow).toMatch(RING);
		expect(getComputedStyle(box).outlineColor).toBe("rgba(0, 0, 0, 0)");
	});

	it("rings the Vanilla scroll box on keyboard focus", async () => {
		// docs/VANILLA.md 가 안내하는 마크업 그대로 - 서버가 그린 HTML 이라 DOM 으로 꽂는다
		const { container } = render(<button type="button">앞</button>);
		container.insertAdjacentHTML(
			"beforeend",
			'<section class="bt-table-wrap" tabindex="0" aria-label="접속 기록"><table class="bt-table"><tbody><tr><td>회의 A</td></tr></tbody></table></section>',
		);
		const box = screen.getByRole("region", { name: "접속 기록" });
		await userEvent.click(screen.getByRole("button", { name: "앞" }));
		await userEvent.keyboard("{Tab}");
		expect(box).toHaveFocus();
		expect(getComputedStyle(box).boxShadow).toMatch(RING);
		expect(getComputedStyle(box).outlineColor).toBe("rgba(0, 0, 0, 0)");
	});
});

// `token.control_in_line` (#1267) - 셀 안 작은 버튼이 행을 키우지 않아야 한다. 버튼 높이 · 셀 패딩 · 줄 높이가
// 실제 값으로 맞물려야 하는 일이라 컴파일 결과만 봐서는 모른다.
describe("Table cell with a control in the text line (Chromium)", () => {
	type ActionRow = { id: number; name: string; action: boolean };
	// 마지막 행은 아래 테두리가 없어 원래 0.5px 낮다 - 비교는 마지막이 아닌 두 행끼리 한다
	const actionRows: ActionRow[] = [
		{ id: 1, name: "버튼 있는 행", action: true },
		{ id: 2, name: "버튼 없는 행", action: false },
		{ id: 3, name: "마지막 행", action: false },
	];
	let buttonHeight = 0;
	// 뷰포트를 바꾼 채 두면 이 describe 뒤에 붙는 테스트가 바뀐 폭에서 돈다 - 시작 크기로 되돌린다
	let initial = { width: 0, height: 0 };
	beforeAll(() => {
		initial = { width: window.innerWidth, height: window.innerHeight };
	});
	afterAll(async () => {
		await page.viewport(initial.width, initial.height);
	});
	const rowHeights = (className?: string) => {
		const view = render(
			<Table
				columns={[
					{ key: "name", header: "이름" },
					{
						key: "action",
						header: "작업",
						render: (row: ActionRow) =>
							row.action ? (
								<Button size="sm" variant="outline" className={className}>
									폐기
								</Button>
							) : null,
					},
				]}
				data={actionRows}
				keyExtractor={(r) => r.id}
			/>,
		);
		buttonHeight = (view.container.querySelector("button") as HTMLElement).getBoundingClientRect()
			.height;
		const heights = actionRows.map(
			(r) => (screen.getByText(r.name).closest("tr") as HTMLElement).getBoundingClientRect().height,
		);
		view.unmount();
		return heights;
	};

	// 데스크톱은 32px 버튼, compact(< 600)는 한 단계 커진 40px - 두 폭 다 당기는 양이 버튼을 따라가야 한다
	it.each([
		[1280, 32],
		[375, 40],
	])(
		"keeps the row with a small button as tall as the rows without one at %ipx",
		async (width, button) => {
			await page.viewport(width, 800);
			const [withButton, without] = rowHeights("fixture_cell_control");
			expect(withButton).toBe(without);
			expect(buttonHeight).toBe(button);
		},
	);

	it("is what stops the button growing the row (control check)", () => {
		const [withButton = 0, without = 0] = rowHeights();
		expect(withButton).toBeGreaterThan(without);
	});
});

describe("Table bordered (Chromium, #1277)", () => {
	const wrapperStyle = (container: HTMLElement) => {
		const s = getComputedStyle(container.firstElementChild as HTMLElement);
		return { width: s.borderTopWidth, radius: s.borderTopLeftRadius };
	};

	it("draws the wrapper border and radius by default and drops both with bordered={false}", () => {
		const { container, rerender } = render(
			<Table columns={columns} data={rows} keyExtractor={(r) => r.id} />,
		);
		const on = wrapperStyle(container);
		expect(on.width).not.toBe("0px");
		expect(on.radius).not.toBe("0px");

		rerender(<Table columns={columns} data={rows} keyExtractor={(r) => r.id} bordered={false} />);
		expect(wrapperStyle(container)).toEqual({ width: "0px", radius: "0px" });
	});

	it("drops the Vanilla wrapper border with .bt-table-wrap--borderless", () => {
		const { container } = render(
			<div className="bt-table-wrap bt-table-wrap--borderless">
				<table className="bt-table">
					<tbody>
						<tr>
							<td>a</td>
						</tr>
					</tbody>
				</table>
			</div>,
		);
		expect(wrapperStyle(container)).toEqual({ width: "0px", radius: "0px" });
	});
});

// 머리줄 글자는 token.table_header_text 가 정본이다 - 보조색 · 각 크기의 행 글자보다 작게 (#1275, #1283)
describe("Table header text (Chromium, #1283)", () => {
	const caption = () => {
		const probe = document.createElement("span");
		probe.style.color = "var(--bt-color-text-caption)";
		document.body.append(probe);
		const color = getComputedStyle(probe).color;
		probe.remove();
		return color;
	};

	it.each([
		["sm", "12px"],
		["md", "12px"],
		["lg", "13px"],
	] as const)("%s header is caption color at %s", (size, fontSize) => {
		const { container } = render(
			<Table columns={columns} data={rows} keyExtractor={(r) => r.id} size={size} />,
		);
		const th = getComputedStyle(container.querySelector(".table_th") as HTMLElement);
		expect(th.color).toBe(caption());
		expect(th.fontSize).toBe(fontSize);
		expect(th.fontWeight).toBe("500");
	});
});
