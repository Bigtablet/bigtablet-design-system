/// <reference types="@vitest/browser-playwright" />
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { page } from "vitest/browser";
import { type ToastPlacement, ToastProvider } from "./index";
import { useToast } from "./use-toast";

function Trigger() {
	const t = useToast();
	return (
		<button type="button" onClick={() => t.success("저장했습니다")}>
			show
		</button>
	);
}

const toastRect = async (placement?: ToastPlacement) => {
	render(
		<ToastProvider placement={placement}>
			<Trigger />
		</ToastProvider>,
	);
	fireEvent.click(screen.getByRole("button", { name: "show" }));
	return (await screen.findByText("저장했습니다", { selector: ".toast_message" }))
		.closest(".toast_item")
		?.getBoundingClientRect();
};

describe("Toast placement (Chromium, #998)", () => {
	it("sits 16px from the bottom right by default (#1073)", async () => {
		await page.viewport(1280, 800);
		const r = await toastRect();
		expect(1280 - (r?.right ?? 0)).toBe(16);
		expect(800 - (r?.bottom ?? 0)).toBe(16);
	});

	it("sits 16px from the top right with placement=top-right", async () => {
		await page.viewport(1280, 800);
		const r = await toastRect("top-right");
		expect(1280 - (r?.right ?? 0)).toBe(16);
		expect(r?.top).toBe(16);
	});

	it("scrolls inside the list instead of pushing the newest toast off screen (#1000)", async () => {
		await page.viewport(1280, 400);
		const long = "여러 줄로 넘어가는 긴 안내 문구입니다. ".repeat(4);
		function Many() {
			const t = useToast();
			return (
				<button
					type="button"
					onClick={() => {
						for (let i = 0; i < 5; i++)
							t.info(`${i} ${long}`, { duration: Number.POSITIVE_INFINITY });
					}}
				>
					many
				</button>
			);
		}
		render(
			<ToastProvider placement="bottom-right">
				<Many />
			</ToastProvider>,
		);
		fireEvent.click(screen.getByRole("button", { name: "many" }));
		await expect.poll(() => document.querySelectorAll(".toast_item").length).toBe(5);

		const region = document.querySelector(".toast_container") as HTMLElement;
		// 최신은 끝(모서리 쪽 - 맨 아래)에 붙는다 (#1154). 넘치면 그쪽으로 스크롤돼 화면 안에 있다
		const newest = Array.from(document.querySelectorAll(".toast_item")).at(-1) as Element;
		expect(region.scrollHeight).toBeGreaterThan(region.clientHeight);
		await expect.poll(() => newest.getBoundingClientRect().top).toBeGreaterThanOrEqual(16);
		expect(newest.getBoundingClientRect().bottom).toBeLessThanOrEqual(400 - 16);
		// 상자는 그림자 · 슬라이드용 안쪽 여백(20px)만큼 크다 - 내용 아래끝이 여백 16px 에 남는다
		expect(region.getBoundingClientRect().bottom - 20).toBe(400 - 16);
	});
});

// 닫기 버튼은 20px 로 보이지만 누르는 칸은 32px - WCAG 2.5.8(24px). 좁은 화면에서도 같다
describe("Toast close target size (Chromium)", () => {
	for (const width of [1280, 375]) {
		it(`takes a press 12px off the icon centre at ${width}px wide`, async () => {
			await page.viewport(width, 800);
			await toastRect();
			const close = document.querySelector(".toast_close") as HTMLElement;
			const r = close.getBoundingClientRect();
			expect(r.width).toBe(20);
			const [x, y] = [r.left + r.width / 2, r.top + r.height / 2];
			for (const [dx, dy] of [
				[12, 0],
				[0, 12],
				[0, -12],
			] as const) {
				expect(document.elementFromPoint(x + dx, y + dy)).toBe(close);
			}
		});
	}
});
