import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import "../../../vanilla/scss/_checkbox.scss";
import "../../../vanilla/scss/_radio.scss";
import { Checkbox } from "../checkbox";
import "../checkbox/style.scss";
import { Radio } from "./index";
import "./style.scss";

const box = (el: Element | null) => (el as HTMLElement).getBoundingClientRect();

/** Vanilla 마크업을 그린다. md 는 기본이라 크기 클래스가 없다 */
const mountVanilla = (size: "sm" | "md" | "lg" = "md") => {
	const checkboxClass = size === "md" ? "bt-checkbox" : `bt-checkbox bt-checkbox--${size}`;
	const radioClass = size === "md" ? "bt-radio" : `bt-radio bt-radio--${size}`;
	const result = render(<div />);
	result.container.insertAdjacentHTML(
		"beforeend",
		`<label class="${checkboxClass}"><input type="checkbox" class="bt-checkbox__input" checked><span class="bt-checkbox__box"></span><span class="bt-checkbox__label">동의</span></label>
		<label class="${radioClass}"><input type="radio" class="bt-radio__input" checked><span class="bt-radio__dot"></span><span class="bt-radio__label">동의</span></label>`,
	);
	return result;
};

// Checkbox 와 Radio 는 React · Vanilla 모두 같은 크기 단계다 - 원 · 상자 sm 20 · md 24 · lg 28,
// 라벨 13 · 14 · 16px (#1229). 예전에는 React Radio · Vanilla 둘 다 16 · 18 · 20 이라 한 폼에서 어긋났다
describe.each([
	["sm", 20, "13px"],
	["md", 24, "14px"],
	["lg", 28, "16px"],
] as const)("Checkbox and Radio at %s (Chromium)", (size, px, font) => {
	it("React draws the same box and label size", () => {
		const { container } = render(
			<>
				<Checkbox size={size} label="동의" defaultChecked />
				<Radio size={size} value="a" label="동의" defaultChecked />
			</>,
		);
		for (const [shape, label] of [
			[".checkbox_icon", ".checkbox_label"],
			[".radio_dot", ".radio_label"],
		] as const) {
			expect([
				box(container.querySelector(shape)).width,
				box(container.querySelector(shape)).height,
			]).toEqual([px, px]);
			expect(getComputedStyle(container.querySelector(label) as Element).fontSize).toBe(font);
		}
		// 가운데 점은 원의 절반
		const dot = getComputedStyle(container.querySelector(".radio_dot") as Element, "::after");
		expect(dot.width).toBe(`${px / 2}px`);
	});

	it("Vanilla matches React", () => {
		const { container } = mountVanilla(size);
		for (const [shape, label] of [
			[".bt-checkbox__box", ".bt-checkbox__label"],
			[".bt-radio__dot", ".bt-radio__label"],
		] as const) {
			expect([
				box(container.querySelector(shape)).width,
				box(container.querySelector(shape)).height,
			]).toEqual([px, px]);
			expect(getComputedStyle(container.querySelector(label) as Element).fontSize).toBe(font);
		}
		const dot = getComputedStyle(container.querySelector(".bt-radio__dot") as Element, "::after");
		expect(dot.width).toBe(`${px / 2}px`);
	});
});

// 배치도 같다 - 누르는 칸 높이와 원 · 상자에서 라벨까지 거리 (#1229)
describe("Checkbox and Radio layout (Chromium)", () => {
	it("share the hit height and label gap", () => {
		render(
			<>
				<Checkbox label="동의" />
				<Radio value="a" label="동의" />
			</>,
		);
		// React · Vanilla 를 서로 다른 컨테이너에 그리므로 문서에서 찾는다
		const layout = (root: string, shape: string, label: string) => {
			const r = box(document.querySelector(root));
			const s = box(document.querySelector(shape));
			return { height: r.height, gap: box(document.querySelector(label)).left - s.right };
		};
		const react = layout(".checkbox", ".checkbox_icon", ".checkbox_label");
		expect(layout(".radio", ".radio_dot", ".radio_label")).toEqual(react);
		// Vanilla 도 React 와 같은 높이 · 간격이다 - state layer 대신 여백으로 맞춘다
		mountVanilla();
		expect(layout(".bt-checkbox", ".bt-checkbox__box", ".bt-checkbox__label")).toEqual(react);
		expect(layout(".bt-radio", ".bt-radio__dot", ".bt-radio__label")).toEqual(react);
	});
});
