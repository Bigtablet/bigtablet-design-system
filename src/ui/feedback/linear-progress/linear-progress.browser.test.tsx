import { render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { LinearProgress } from "./index";
import "./style.scss";

const rgb = (c: string) => (c.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
const luminance = (c: string) => {
	const [r = 0, g = 0, b = 0] = rgb(c).map((v) => {
		const s = v / 255;
		return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
	const [hi = 0, lo = 0] = [luminance(a), luminance(b)].sort((x, y) => y - x);
	return (hi + 0.05) / (lo + 0.05);
};

// 남은 단계 점은 몇 단계가 남았는지 알려 주는 그래픽이다 - 배경 대비 3:1 (WCAG 1.4.11)
describe("LinearProgress remaining steps (Chromium)", () => {
	afterEach(() => document.documentElement.removeAttribute("data-theme"));

	for (const theme of ["light", "dark"] as const) {
		it(`draws the remaining step dots at 3:1 or more against the page (${theme})`, () => {
			document.documentElement.setAttribute("data-theme", theme);
			const { container } = render(
				<LinearProgress totalSteps={4} currentStep={1} aria-label="가입 진행" />,
			);
			const left = container.querySelectorAll(
				".linear_progress_step:not(.linear_progress_step_done):not(.linear_progress_step_start)",
			);
			expect(left.length).toBe(3);
			// 테스트 body 는 배경이 투명하다 - 점 안쪽을 칠한 표면색(bg_solid)이 곧 페이지 표면이다
			for (const dot of left) {
				const style = getComputedStyle(dot);
				expect(contrast(style.borderTopColor, style.backgroundColor)).toBeGreaterThanOrEqual(3);
			}
		});
	}
});
