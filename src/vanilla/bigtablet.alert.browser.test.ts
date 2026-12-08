import { describe, expect, it } from "vitest";
import { page } from "vitest/browser";
// 번들 CSS 와 소스 진입점 (bigtablet.modal.browser.test.ts 와 같은 방식).
// jsdom 에는 Web Animations 가 없어, 퇴출 애니메이션이 실제로 돌고 끝나면 걷히는지는 여기서만 본다.
import "./bigtablet.scss";
import { Alert } from "./bigtablet.js";

describe("Vanilla Alert exit motion (Chromium, #909)", () => {
	it("plays the exit animation, then removes the overlay and unlocks scroll", async () => {
		Alert({ title: "제목", message: "내용" });
		const overlay = document.querySelector(".bt-alert__overlay") as HTMLElement;
		const panel = overlay.querySelector(".bt-alert__modal") as HTMLElement;

		(overlay.querySelector("[data-alert-confirm]") as HTMLElement).click();

		// 바로 걷지 않고 퇴출 keyframes 가 오버레이·패널 양쪽에서 돈다
		expect(overlay.isConnected).toBe(true);
		const names = [overlay, panel].flatMap((el) =>
			el.getAnimations().map((a) => (a as CSSAnimation).animationName),
		);
		expect(names).toEqual(["bt-alert-fade-out", "bt-alert-slide-down"]);
		expect(document.body.dataset.btOpenModals).toBe("1");

		await expect.poll(() => overlay.isConnected).toBe(false);
		expect(document.body.dataset.btOpenModals).toBeUndefined();
	});
});

describe("Vanilla Alert long message (Chromium, #1295)", () => {
	it("keeps the panel on screen, scrolls the message and lets Tab reach it only when it overflows", async () => {
		await page.viewport(375, 400);
		const open = (message: string) => {
			const { close } = Alert({ title: "제목", message });
			const overlay = [
				...document.querySelectorAll<HTMLElement>(".bt-alert__overlay"),
			].pop() as HTMLElement;
			return { overlay, close };
		};

		const short = open("짧은 메시지");
		expect(short.overlay.querySelector(".bt-alert__message")?.hasAttribute("tabindex")).toBe(false);
		short.close();
		await expect.poll(() => short.overlay.isConnected).toBe(false);

		const long = open("아주 긴 메시지입니다. ".repeat(80));
		// 등장 모션(translateY 20px)이 끝난 자리에서 잰다
		for (const a of document.getAnimations()) a.finish();
		const panel = (
			long.overlay.querySelector(".bt-alert__modal") as HTMLElement
		).getBoundingClientRect();
		expect(panel.top).toBeGreaterThanOrEqual(16);
		expect(panel.bottom).toBeLessThanOrEqual(400 - 16);
		const message = long.overlay.querySelector(".bt-alert__message") as HTMLElement;
		expect(message.scrollHeight).toBeGreaterThan(message.clientHeight);
		expect(message.tabIndex).toBe(0);
		expect(document.activeElement?.tagName).toBe("BUTTON");

		// 창이 커져 넘치지 않게 되면 Tab 정지를 거둔다 (ResizeObserver 로 다시 잰다)
		await page.viewport(800, 3000);
		await expect.poll(() => message.hasAttribute("tabindex")).toBe(false);
		long.close();
		await expect.poll(() => long.overlay.isConnected).toBe(false);
	});
});
