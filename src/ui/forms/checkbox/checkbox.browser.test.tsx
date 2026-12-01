import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Checkbox } from "./index";
import "./style.scss";

// 크기 단계를 넣으면서 상자 · 체크 글리프가 한 비율로 바뀌어야 한다. md 는 예전 고정값 그대로 (#1227)
describe("Checkbox size (Chromium)", () => {
	it.each([
		["sm", 20, "5px", "9px"],
		["md", 24, "6px", "11px"],
		["lg", 28, "7px", "13px"],
	] as const)("%s draws a %ipx box", (size, box, checkW, checkH) => {
		const { container } = render(<Checkbox size={size} label="동의" defaultChecked />);
		const icon = container.querySelector(".checkbox_icon") as HTMLElement;
		expect(icon.getBoundingClientRect().width).toBe(box);
		expect(icon.getBoundingClientRect().height).toBe(box);
		const check = getComputedStyle(icon, "::after");
		expect([check.width, check.height]).toEqual([checkW, checkH]);
	});

	it("keeps the old box when size is omitted", () => {
		const { container } = render(<Checkbox label="동의" />);
		expect(
			(container.querySelector(".checkbox_icon") as HTMLElement).getBoundingClientRect().width,
		).toBe(24);
	});
});
