import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";
import { Dropdown } from "../dropdown";
import "../dropdown/style.scss";
import { Combobox } from "./index";
import "./style.scss";

const options = Array.from({ length: 40 }, (_, i) => ({ value: `${i}`, label: `사람 ${i}` }));

const openAt = async (pos: React.CSSProperties) => {
	render(
		<div style={{ position: "fixed", width: 260, ...pos }}>
			<Combobox
				aria-label="담당자"
				fullWidth
				onSearch={async () => options}
				defaultOptions={options}
			/>
		</div>,
	);
	fireEvent.focus(screen.getByRole("combobox"));
	const list = await screen.findByRole("listbox");
	// 앵커는 입력 칸이 아니라 컴포넌트 루트다 - 입력은 컨트롤 패딩만큼 안쪽에 있다
	const control = document.querySelector(".combobox") as HTMLElement;
	return { input: control.getBoundingClientRect(), list: list.getBoundingClientRect() };
};

describe("Combobox layout (Chromium)", () => {
	beforeEach(async () => {
		await page.viewport(800, 600);
	});

	it("lines the list up under the input", async () => {
		const { input, list } = await openAt({ top: 40, left: 100 });
		expect(list.top).toBeGreaterThanOrEqual(input.bottom);
		// listbox 는 1px 테두리 패널 안쪽이다
		expect(Math.abs(list.left - input.left)).toBeLessThanOrEqual(1);
	});

	it("opens upward near the bottom edge and stays on screen", async () => {
		const { input, list } = await openAt({ bottom: 8, left: 100 });
		expect(list.bottom).toBeLessThanOrEqual(input.top);
		expect(list.top).toBeGreaterThanOrEqual(8);
	});

	it("shrinks to the space it opens into instead of covering the input (#621)", async () => {
		await page.viewport(800, 320);
		const { input, list } = await openAt({ top: 140, left: 100 });
		expect(list.top >= input.bottom || list.bottom <= input.top).toBe(true);
		expect(list.top).toBeGreaterThanOrEqual(8);
		expect(list.bottom).toBeLessThanOrEqual(320 - 8);
	});
});

// 높이를 padding 으로만 만들던 동안 md 가 43px 이라 옆 Dropdown(40px)보다 컸고, 모바일에서는
// Dropdown 만 48px 로 커져 차이가 더 벌어졌다 (#1221). 가로 여백도 12px 이라 위아래로 쌓으면
// 글자 시작이 어긋났다 (#1223)
describe.each([
	["desktop", 1280, 800],
	["mobile", 375, 667],
] as const)("Combobox box matches Dropdown at %s width (Chromium)", (_, width, height) => {
	beforeEach(async () => {
		await page.viewport(width, height);
	});

	it.each(["sm", "md", "lg"] as const)("%s", (size) => {
		const { container, unmount } = render(
			<>
				<Dropdown aria-label="국가" size={size} options={[{ value: "kr", label: "한국" }]} />
				<Combobox aria-label="담당자" size={size} onSearch={async () => []} />
			</>,
		);
		const rect = (selector: string) =>
			(container.querySelector(selector) as HTMLElement).getBoundingClientRect();
		expect(rect(".combobox_control").height).toBe(rect(".dropdown_fieldset").height);
		// 글자가 상자 왼쪽에서 같은 거리에서 시작한다
		const inset = (box: string, text: string) => rect(text).left - rect(box).left;
		expect(inset(".combobox_control", ".combobox_input")).toBe(
			inset(".dropdown_fieldset", ".dropdown_placeholder"),
		);
		unmount();
	});
});
