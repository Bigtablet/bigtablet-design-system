// 입력칸 테두리는 칸을 알아보는 경계라 배경 대비 3:1 이상이어야 한다 (WCAG 1.4.11, #1235).
// 예전 `color_border_default` 는 라이트 1.26:1 · 다크 1.57:1 이라 칸 경계가 거의 보이지 않았다.
// 여러 컴포넌트가 같은 토큰을 써야 하므로 한 곳에서 함께 잰다
import { render } from "@testing-library/react";
import { userEvent } from "vitest/browser";
import "../src/vanilla/bigtablet.scss";
import { describe, expect, it, onTestFinished } from "vitest";
import {
	Combobox,
	DatePicker,
	Dropdown,
	OtpInput,
	TagInput,
	Textarea,
	TextField,
} from "../src/index";

type Rgb = [number, number, number];
const rgb = (css: string): Rgb => {
	const [r = 0, g = 0, b = 0] = css.match(/[\d.]+/g)?.map(Number) ?? [];
	return [r, g, b];
};
const luminance = ([r, g, b]: Rgb) => {
	const f = (v: number) => {
		const s = v / 255;
		return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
	};
	return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const contrast = (a: Rgb, b: Rgb) => {
	const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
	return (hi + 0.05) / (lo + 0.05);
};

const INPUTS: [string, string, React.ReactElement][] = [
	["TextField", ".text_field_container", <TextField key="t" aria-label="이름" />],
	["Textarea", ".textarea_container", <Textarea key="a" aria-label="메모" />],
	[
		"Dropdown",
		".dropdown_fieldset",
		<Dropdown key="d" aria-label="국가" options={[{ value: "kr", label: "한국" }]} />,
	],
	[
		"Combobox",
		".combobox_control",
		<Combobox key="c" aria-label="담당자" onSearch={async () => []} />,
	],
	["TagInput", ".tag_input_control", <TagInput key="g" aria-label="태그" />],
	["OtpInput", ".otp_input_box", <OtpInput key="o" length={4} aria-label="인증 코드" />],
	[
		"DatePicker 달력형",
		".date_picker_trigger",
		<DatePicker key="p" label="날짜" variant="calendar" />,
	],
];

describe.each(["light", "dark"] as const)("입력칸 테두리 대비 - %s (Chromium)", (theme) => {
	it.each(INPUTS)("%s 는 배경 대비 3:1 이상", (_name, selector, element) => {
		const { container } = render(
			<div data-theme={theme} style={{ background: "var(--bt-color-bg-solid)", padding: 8 }}>
				{element}
			</div>,
		);
		const page = rgb(getComputedStyle(container.firstElementChild as Element).backgroundColor);
		const border = rgb(
			getComputedStyle(container.querySelector(selector) as Element).borderTopColor,
		);
		expect(contrast(border, page)).toBeGreaterThanOrEqual(3);
	});
});

// hover 테두리는 기본보다 또렷해야 한다 - 예전 hover 토큰(라이트 #B3B3B3)을 그대로 두면 새 기본(#777777)보다
// 옅어져 마우스를 올리면 오히려 흐려졌다
describe.each(["light", "dark"] as const)("입력칸 hover 테두리 - %s (Chromium)", (theme) => {
	it("is more prominent than the resting border", async () => {
		const { container } = render(
			<div data-theme={theme} style={{ background: "var(--bt-color-bg-solid)", padding: 8 }}>
				<TextField aria-label="이름" />
			</div>,
		);
		const page = rgb(getComputedStyle(container.firstElementChild as Element).backgroundColor);
		const box = container.querySelector(".text_field_container") as HTMLElement;
		const resting = contrast(rgb(getComputedStyle(box).borderTopColor), page);
		await userEvent.hover(box);
		const hovered = contrast(rgb(getComputedStyle(box).borderTopColor), page);
		expect(hovered).toBeGreaterThan(resting);
	});
});

// Vanilla 도 같은 토큰을 쓴다 - 서버 렌더 화면의 입력칸도 3:1 이상
const VANILLA: [string, string][] = [
	[
		"TextField",
		'<input aria-label="이름" class="bt-text-field__input bt-text-field__input--outline bt-text-field__input--md">',
	],
	[
		"Dropdown",
		'<div class="bt-dropdown"><button type="button" class="bt-dropdown__control bt-dropdown__control--outline bt-dropdown__control--md">선택</button></div>',
	],
	[
		"DatePicker",
		'<div class="bt-date-picker"><select class="bt-date-picker__select" aria-label="연도"><option>연도</option></select></div>',
	],
];

describe.each(["light", "dark"] as const)("Vanilla 입력칸 테두리 대비 - %s (Chromium)", (theme) => {
	it.each(VANILLA)("%s 는 배경 대비 3:1 이상", (_name, html) => {
		// React 밖 마크업이라 render 대신 직접 붙이고 뗀다 - React 컨테이너에 innerHTML 을 넣으면 cleanup 이 깨진다
		const wrap = document.createElement("div");
		wrap.dataset.theme = theme;
		wrap.style.cssText = "background: var(--bt-color-bg-solid); padding: 8px";
		wrap.innerHTML = html;
		document.body.appendChild(wrap);
		onTestFinished(() => wrap.remove());
		const field = wrap.querySelector("input, button, select") as HTMLElement;
		const page = rgb(getComputedStyle(wrap).backgroundColor);
		expect(contrast(rgb(getComputedStyle(field).borderTopColor), page)).toBeGreaterThanOrEqual(3);
	});
});
