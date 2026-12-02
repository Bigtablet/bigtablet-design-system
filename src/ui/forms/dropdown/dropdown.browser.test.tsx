import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import { Dropdown as VanillaDropdown } from "../../../vanilla/bigtablet.js";
import "../../../vanilla/scss/_custom-properties.scss";
import "../../../vanilla/scss/_dropdown.scss";
import "../../../vanilla/scss/_text-field.scss";
import { DatePicker } from "../date-picker";
import "../date-picker/style.scss";
import { TextField } from "../text-field";
import { Textarea } from "../textarea";
import "../textarea/style.scss";
import "../text-field/style.scss";
import { Dropdown } from "./index";
import "./style.scss";

const options = Array.from({ length: 40 }, (_, i) => ({ value: `v${i}`, label: `옵션 ${i}` }));

const openAt = async (pos: React.CSSProperties) => {
	render(
		<div style={{ position: "fixed", ...pos }}>
			<Dropdown label="항목" options={options} onValueChange={() => {}} />
		</div>,
	);
	const trigger = screen.getByRole("combobox");
	fireEvent.click(trigger);
	const listbox = await screen.findByRole("listbox");
	return { trigger: trigger.getBoundingClientRect(), list: listbox.getBoundingClientRect() };
};

describe("Dropdown layout (Chromium)", () => {
	beforeEach(async () => {
		await page.viewport(800, 600);
	});

	it("lines the list up with the trigger's left edge and width", async () => {
		const { trigger, list } = await openAt({ top: 40, left: 100, width: 240 });
		expect(Math.abs(list.left - trigger.left)).toBeLessThan(1);
		expect(list.width).toBeGreaterThanOrEqual(trigger.width - 1);
	});

	it("shrinks the list to the space it opens into instead of covering the trigger (#621)", async () => {
		// 320px 높이 화면 중간 - 위아래 어느 쪽도 목록 기본 높이가 안 들어간다
		await page.viewport(800, 320);
		const { trigger, list } = await openAt({ top: 140, left: 100, width: 240 });
		expect(list.top >= trigger.bottom || list.bottom <= trigger.top).toBe(true);
		expect(list.top).toBeGreaterThanOrEqual(8);
		expect(list.bottom).toBeLessThanOrEqual(320 - 8);
	});

	it("opens upward near the bottom edge", async () => {
		const { trigger, list } = await openAt({ bottom: 8, left: 100, width: 240 });
		expect(list.bottom).toBeLessThanOrEqual(trigger.top);
		expect(list.top).toBeGreaterThanOrEqual(8);
	});

	it("does not spill past a 375px screen with a full-width trigger", async () => {
		await page.viewport(375, 667);
		const { list } = await openAt({ top: 40, left: 0, right: 0 });
		expect(list.left).toBeGreaterThanOrEqual(0);
		expect(list.right).toBeLessThanOrEqual(375 - 8);
	});
});

// 패널이 열리며 검색칸에 포커스가 간다 - 링이면 열 때마다 패널 안에 상자가 하나 더 생긴다 (#936)
describe("Dropdown focus (Chromium)", () => {
	const DARK = "rgb(18, 18, 18)"; // --bt-color-border-focus (라이트)

	it("draws no ring on the React search input", async () => {
		render(<Dropdown label="항목" options={options} searchable onValueChange={() => {}} />);
		await userEvent.click(screen.getByRole("combobox"));
		await expect.poll(() => document.querySelector(".dropdown_search_input")).not.toBeNull();
		const search = document.querySelector(".dropdown_search_input") as HTMLElement;
		await userEvent.click(search);
		expect(search).toHaveFocus();
		expect(getComputedStyle(search).boxShadow).toBe("none");
	});

	it.each(["outline", "filled"])(
		"shows the open Vanilla %s control with the border colour only and no ring in the search input",
		async (variant) => {
			const { container } = render(<span />);
			container.insertAdjacentHTML(
				"beforeend",
				`<div class="bt-dropdown"><button type="button" class="bt-dropdown__control bt-dropdown__control--${variant} bt-dropdown__control--md"><span class="bt-dropdown__placeholder">선택</span><span class="bt-dropdown__icon">▼</span></button><ul class="bt-dropdown__list"><li class="bt-dropdown__option" data-value="1">하나</li><li class="bt-dropdown__option" data-value="2">둘</li></ul></div>`,
			);
			VanillaDropdown(container.querySelector(".bt-dropdown") as HTMLElement, { searchable: true });
			const control = container.querySelector(".bt-dropdown__control") as HTMLElement;
			await userEvent.click(control);
			const search = document.querySelector(".bt-dropdown__search-input") as HTMLElement;
			await expect.poll(() => document.activeElement).toBe(search);
			expect(getComputedStyle(search).boxShadow).toBe("none");
			expect(getComputedStyle(control).boxShadow).toBe("none");
			expect(getComputedStyle(control).borderColor).toBe(DARK);
		},
	);
});

// 감사에서 나온 Vanilla 배치 결함 (#975)
describe("Vanilla Dropdown placement (Chromium)", () => {
	const mount = (style: string, count = 30) => {
		const { container } = render(<span />);
		const items = Array.from(
			{ length: count },
			(_, i) => `<li class="bt-dropdown__option" data-value="${i}">항목 ${i}</li>`,
		).join("");
		container.insertAdjacentHTML(
			"beforeend",
			`<div class="bt-dropdown" style="position: fixed; ${style}; width: 200px"><button type="button" class="bt-dropdown__control bt-dropdown__control--outline bt-dropdown__control--md"><span class="bt-dropdown__placeholder">선택</span></button><ul class="bt-dropdown__list">${items}<li class="bt-dropdown__option" data-value="last">마지막</li></ul></div>`,
		);
		const wrap = container.querySelector(".bt-dropdown") as HTMLElement;
		VanillaDropdown(wrap, { searchable: true });
		return wrap.querySelector(".bt-dropdown__control") as HTMLElement;
	};

	it("re-attaches an upward list to the trigger after filtering", async () => {
		await page.viewport(800, 600);
		const control = mount("bottom: 20px; left: 40px");
		await userEvent.click(control);
		const panel = document.querySelector(".bt-dropdown__list") as HTMLElement;
		expect(panel).toHaveClass("bt-dropdown__list--up");
		await userEvent.type(document.activeElement as HTMLElement, "마지막");
		const gap = control.getBoundingClientRect().top - panel.getBoundingClientRect().bottom;
		expect(gap).toBeGreaterThanOrEqual(0);
		expect(gap).toBeLessThanOrEqual(8);
	});

	it("lets the last option scroll into reach on a short screen", async () => {
		await page.viewport(800, 300);
		const control = mount("top: 130px; left: 40px");
		await userEvent.click(control);
		const options = document.querySelector(".bt-dropdown__options") as HTMLElement;
		const panel = document.querySelector(".bt-dropdown__list") as HTMLElement;
		options.scrollTop = options.scrollHeight;
		const last = document.querySelector('[data-value="last"]') as HTMLElement;
		expect(last.getBoundingClientRect().bottom).toBeLessThanOrEqual(
			panel.getBoundingClientRect().bottom + 0.5,
		);
	});
});

// 비활성 글자를 opacity 로 흐리던 동안 caption 색이 한 번 더 옅어져 같은 폼의 TextField 보다 밝게
// 보였다. DatePicker 달력형은 상자 전체가 흐려져 테두리까지 사라졌다 (#1223)
describe("Disabled text matches TextField (Chromium)", () => {
	it("uses the same text colour and box surface without opacity", () => {
		const { container } = render(
			<>
				<TextField aria-label="이름" defaultValue="홍길동" disabled />
				<Dropdown
					aria-label="국가"
					options={[{ value: "kr", label: "한국" }]}
					value="kr"
					disabled
				/>
				<DatePicker
					label="날짜"
					variant="calendar"
					value="2026-01-02"
					onValueChange={() => {}}
					disabled
				/>
			</>,
		);
		const q = (selector: string) => container.querySelector(selector) as HTMLElement;
		const reference = getComputedStyle(q(".text_field_input"));
		const box = getComputedStyle(q(".text_field_container"));
		for (const [surface, text] of [
			[".dropdown_fieldset", ".dropdown_value"],
			[".date_picker_trigger", ".date_picker_trigger_value"],
		] as const) {
			expect(getComputedStyle(q(text)).color).toBe(reference.color);
			expect(getComputedStyle(q(surface)).backgroundColor).toBe(box.backgroundColor);
			for (let el: HTMLElement | null = q(text); el && el !== container; el = el.parentElement) {
				expect(getComputedStyle(el).opacity).toBe("1");
			}
		}
	});

	// 비활성은 variant 와 무관하게 한 모양 - filled 도 옅은 테두리를 받아 활성 filled 칸과 구분되고,
	// 글자는 한 번만 흐린다 (TextField 가 자식 opacity 를 겹쳐 값이 거의 안 보였다)
	it("draws every disabled field the same way in both variants", () => {
		const { container } = render(
			<div>
				{(["outline", "filled"] as const).map((variant) => (
					<div key={variant} data-variant={variant}>
						<TextField variant={variant} aria-label="이름" defaultValue="홍길동" disabled />
						<Textarea aria-label="메모" defaultValue="메모" disabled />
						<Dropdown
							variant={variant}
							aria-label="국가"
							options={[{ value: "kr", label: "한국" }]}
							value="kr"
							disabled
						/>
					</div>
				))}
			</div>,
		);
		const reference = container.querySelector(".text_field_container") as HTMLElement;
		const ref = getComputedStyle(reference);
		const refText = getComputedStyle(
			container.querySelector(".text_field_input") as HTMLElement,
		).color;
		expect(ref.borderTopColor).not.toBe("rgba(0, 0, 0, 0)");
		for (const [box, text] of [
			[".text_field_container", ".text_field_input"],
			[".textarea_container", ".textarea_input"],
			[".dropdown_fieldset", ".dropdown_value"],
		] as const) {
			for (const el of container.querySelectorAll<HTMLElement>(box)) {
				const style = getComputedStyle(el);
				expect(style.borderTopColor).toBe(ref.borderTopColor);
				expect(style.backgroundColor).toBe(ref.backgroundColor);
				const label = el.querySelector(text) as HTMLElement;
				expect(getComputedStyle(label).color).toBe(refText);
				for (let n: HTMLElement | null = label; n && n !== container; n = n.parentElement) {
					expect(getComputedStyle(n).opacity).toBe("1");
				}
			}
		}
	});

	it("draws Vanilla filled and outline disabled fields the same way", () => {
		const host = document.createElement("div");
		host.innerHTML = ["outline", "filled"]
			.map(
				(v) =>
					`<input class="bt-text-field__input bt-text-field__input--${v} bt-text-field__input--md" value="홍길동" disabled>` +
					`<button class="bt-dropdown__control bt-dropdown__control--${v} bt-dropdown__control--md" disabled>한국</button>`,
			)
			.join("");
		document.body.appendChild(host);
		try {
			const fields = [...host.children].map((el) => getComputedStyle(el));
			const [first] = fields;
			expect(first?.borderTopColor).not.toBe("rgba(0, 0, 0, 0)");
			for (const f of fields) {
				expect(f.borderTopColor).toBe(first?.borderTopColor);
				expect(f.backgroundColor).toBe(first?.backgroundColor);
				expect(f.color).toBe(first?.color);
				expect(f.opacity).toBe("1");
			}
		} finally {
			host.remove();
		}
	});
});
