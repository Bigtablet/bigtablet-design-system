import { render, screen } from "@testing-library/react";
import * as React from "react";
import { describe, expect, it } from "vitest";
import { cdp, page, userEvent } from "vitest/browser";
import { Pagination as VanillaPagination } from "../../../vanilla/bigtablet.js";
import "../../../vanilla/scss/_custom-properties.scss";
import "../../../vanilla/scss/_pagination.scss";
import { Pagination } from "./index";
import "./style.scss";

describe("Pagination (Chromium)", () => {
	// 가운데 정렬이라 너비가 바뀌면 ‹ › 가 좌우로 움직여 연달아 누를 때 엉뚱한 번호를 누른다 (#935)
	it("keeps the same width on every page", () => {
		const { rerender } = render(<Pagination page={1} totalPages={20} onPageChange={() => {}} />);
		const nav = screen.getByRole("navigation");
		const widthOf = () => nav.querySelector(".pagination_pages")?.getBoundingClientRect().width;
		const first = widthOf();
		for (const page of [5, 6, 10, 15, 16, 19, 20]) {
			rerender(<Pagination page={page} totalPages={20} onPageChange={() => {}} />);
			expect(widthOf(), `page ${page}`).toBe(first);
		}
	});

	it("keeps the same width on every page in the Vanilla bundle", () => {
		const el = document.createElement("nav");
		el.className = "bt-pagination";
		document.body.appendChild(el);
		const api = VanillaPagination(el, { page: 1, totalPages: 20 });
		const widthOf = () => el.querySelector(".bt-pagination__pages")?.getBoundingClientRect().width;
		const first = widthOf();
		for (const page of [5, 6, 10, 15, 16, 19, 20]) {
			api?.setPage(page);
			expect(widthOf(), `page ${page}`).toBe(first);
		}
		el.remove();
	});

	// 375px 화면(본문 343px)에서 9칸 + 이전 · 다음(460px)이 넘쳐 문서 전체가 가로로 스크롤됐다 (#1145)
	it("fits a 375px screen with page jump in React and the Vanilla bundle", async () => {
		await page.viewport(375, 667);
		const { container } = render(
			<div style={{ width: 343 }}>
				<Pagination page={8} totalPages={16} onPageChange={() => {}} showPageJump />
			</div>,
		);
		const nav = container.querySelector("nav") as HTMLElement;
		expect(nav.scrollWidth).toBeLessThanOrEqual(343);

		const el = document.createElement("nav");
		el.className = "bt-pagination";
		el.style.width = "343px";
		document.body.appendChild(el);
		VanillaPagination(el, { page: 8, totalPages: 16, showPageJump: true });
		expect(el.scrollWidth).toBeLessThanOrEqual(343);
		expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(375);
		el.remove();
		await page.viewport(800, 600);
	});

	// 현재 쪽은 채운 배경, 포커스는 링 - 키보드로 다닐 때 둘이 같은 모양이면 지금 쪽을 알 수 없다 (#939)
	it("tells the focused page apart from the current page in the Vanilla bundle", async () => {
		const el = document.createElement("nav");
		el.className = "bt-pagination";
		document.body.appendChild(el);
		VanillaPagination(el, { page: 1, totalPages: 20 });
		const current = el.querySelector('[aria-current="page"]') as HTMLElement;
		const other = el.querySelector('[data-page="2"]') as HTMLElement;

		current.focus();
		await userEvent.keyboard("{Tab}");
		expect(other).toHaveFocus();
		const transparent = "rgba(0, 0, 0, 0)";
		expect(getComputedStyle(current).backgroundColor).not.toBe(transparent);
		expect(getComputedStyle(current).boxShadow).toBe("none");
		expect(getComputedStyle(other).backgroundColor).toBe(transparent);
		expect(getComputedStyle(other).boxShadow).toMatch(/0px 0px 0px 4px/);
		el.remove();
	});
});

// 이전 · 다음으로 첫 · 끝 쪽에 닿으면 그 버튼이 disabled 가 된다 - 포커스가 body 로 빠지지 않고 현재 쪽으로 간다.
// Vanilla 는 이미 그렇게 한다 (#1237)
describe("Pagination edge focus (Chromium)", () => {
	const Demo = ({ start }: { start: number }) => {
		const [current, setCurrent] = React.useState(start);
		return <Pagination page={current} totalPages={5} onPageChange={setCurrent} />;
	};

	it.each([
		["다음 페이지", 4, "5"],
		["이전 페이지", 2, "1"],
	] as const)(
		"%s reaching the edge moves focus to the current page",
		async (label, start, landed) => {
			render(<Demo start={start} />);
			const edge = screen.getByRole("button", { name: label });
			edge.focus();
			await userEvent.keyboard("{Enter}");
			expect(edge).toBeDisabled();
			expect(document.activeElement).toHaveAttribute("aria-current", "page");
			expect(document.activeElement).toHaveTextContent(landed);
		},
	);

	// Safari · macOS Firefox 는 클릭해도 버튼에 포커스를 주지 않는다 - 끝이 아닌 넘김에서는 포커스를 옮기지 않는다
	it("leaves focus alone when the pressed button stays enabled", async () => {
		render(<Demo start={2} />);
		screen.getByRole("button", { name: "다음 페이지" }).click();
		await expect
			.poll(() => screen.getByRole("button", { name: "3" }))
			.toHaveAttribute("aria-current", "page");
		expect(document.activeElement).toBe(document.body);
	});

	// 제어형 부모가 변경을 받지 않았다가 나중에 다른 길로 끝 쪽에 가도 포커스를 가져가지 않는다
	it("does not reuse a press the parent ignored", async () => {
		const Ignoring = () => {
			const [current, setCurrent] = React.useState(4);
			const [, rerender] = React.useState(0);
			return (
				<>
					<Pagination page={current} totalPages={5} onPageChange={() => rerender((n) => n + 1)} />
					<button type="button" onClick={() => setCurrent(5)}>
						끝으로
					</button>
				</>
			);
		};
		render(<Ignoring />);
		const next = screen.getByRole("button", { name: "다음 페이지" });
		next.focus();
		await userEvent.keyboard("{Enter}");
		const jump = screen.getByRole("button", { name: "끝으로" });
		jump.focus();
		await userEvent.keyboard("{Enter}");
		expect(next).toBeDisabled();
		expect(document.activeElement).toBe(jump);
	});

	// 서버에서 받아 온 뒤 쪽을 바꾸는 부모 - 먼저 로딩 상태로 한 번 다시 그리고, 나중에 쪽을 바꾼다
	it("still moves focus when the parent renders a loading state before changing page", async () => {
		const Async = () => {
			const [current, setCurrent] = React.useState(4);
			const [loading, setLoading] = React.useState(false);
			return (
				<div aria-busy={loading || undefined}>
					<Pagination
						page={current}
						totalPages={5}
						onPageChange={(next) => {
							setLoading(true);
							setTimeout(() => {
								setCurrent(next);
								setLoading(false);
							}, 50);
						}}
					/>
				</div>
			);
		};
		render(<Async />);
		const next = screen.getByRole("button", { name: "다음 페이지" }) as HTMLButtonElement;
		next.focus();
		await userEvent.keyboard("{Enter}");
		await expect.poll(() => next.disabled).toBe(true);
		await expect.poll(() => document.activeElement?.getAttribute("aria-current")).toBe("page");
	});

	// 쪽 입력칸이 현재 쪽이면 터치로 누를 때 포커스를 옮기면 가상 키보드가 올라온다 - 키보드로 누를 때만 옮긴다
	it("does not focus the page-jump input after a pointer press", async () => {
		const Jump = () => {
			const [current, setCurrent] = React.useState(4);
			return <Pagination page={current} totalPages={5} onPageChange={setCurrent} showPageJump />;
		};
		render(<Jump />);
		const next = screen.getByRole("button", { name: "다음 페이지" });
		await userEvent.click(next);
		expect(next).toBeDisabled();
		expect(document.activeElement?.tagName).not.toBe("INPUT");
	});

	// 부모가 무시한 누름 뒤 빈 곳을 클릭해 포커스가 body 로 가면, 나중의 외부 쪽 변경이 포커스를 가져가지 않는다
	it("forgets an ignored press after the next pointer press", async () => {
		const Ignoring = () => {
			const [current, setCurrent] = React.useState(4);
			return (
				<>
					<Pagination page={current} totalPages={5} onPageChange={() => {}} />
					<button type="button" tabIndex={-1} onClick={() => setCurrent(5)}>
						밖에서 이동
					</button>
				</>
			);
		};
		render(<Ignoring />);
		const next = screen.getByRole("button", { name: "다음 페이지" }) as HTMLButtonElement;
		next.focus();
		await userEvent.keyboard("{Enter}");
		await userEvent.click(document.body);
		screen.getByRole("button", { name: "밖에서 이동" }).click();
		await expect.poll(() => next.disabled).toBe(true);
		expect(document.activeElement?.getAttribute("aria-current")).not.toBe("page");
	});
});

/** 터치 기기(pointer: coarse)로 바꿔 둔 동안 fn 을 돈다 - DevTools 기기 모드와 같은 에뮬레이션 */
const asTouchDevice = async (fn: () => void) => {
	await cdp().send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
	try {
		expect(matchMedia("(pointer: coarse)").matches).toBe(true);
		fn();
	} finally {
		await cdp().send("Emulation.setTouchEmulationEnabled", { enabled: false });
	}
};

/** 버튼 위쪽 3px 바깥을 눌렀을 때 그 버튼이 받는지 */
const hitJustAbove = (el: Element) => {
	const r = el.getBoundingClientRect();
	return document.elementFromPoint(r.left + r.width / 2, r.top - 3)?.closest("button, a") === el;
};

describe("Pagination touch target (Chromium, #1301)", () => {
	it("widens the hit area of 36px items to 44px only on touch devices", async () => {
		render(<Pagination page={1} totalPages={20} onPageChange={() => {}} />);
		const next = screen.getByRole("button", { name: /다음/ });
		expect(hitJustAbove(next)).toBe(false);
		await asTouchDevice(() => {
			expect(Number.parseFloat(getComputedStyle(next, "::after").height)).toBeGreaterThanOrEqual(
				44,
			);
			expect(hitJustAbove(next)).toBe(true);
		});
	});

	it("does the same in the Vanilla bundle", async () => {
		const el = document.createElement("nav");
		el.className = "bt-pagination";
		document.body.appendChild(el);
		VanillaPagination(el, { page: 1, totalPages: 20 });
		const items = [
			...el.querySelectorAll<HTMLElement>(".bt-pagination__item, .bt-pagination__page"),
		];
		await asTouchDevice(() => {
			for (const item of items)
				expect(Number.parseFloat(getComputedStyle(item, "::after").height)).toBeGreaterThanOrEqual(
					44,
				);
		});
		el.remove();
	});
});
