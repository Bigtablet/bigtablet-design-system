/// <reference types="@vitest/browser-playwright" />
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Chip } from "./index";
import "./style.scss";

describe("Chip size (Chromium)", () => {
	// 높이에 테두리가 들어가야 문서 값(32 · 28 · 24)과 같다 - content-box 면 2px 씩 컸다
	it.each([
		[undefined, 32],
		["lg", 32],
		["md", 28],
		["sm", 24],
	] as const)("size=%s renders %ipx tall including the border", (size, height) => {
		const { container } = render(<Chip label="디자인" size={size} />);
		expect((container.firstChild as HTMLElement).getBoundingClientRect().height).toBe(height);
	});
});

describe("Chip hit area (Chromium, #1301)", () => {
	// sm 은 세로 padding 이 0 이라 버튼이 아이콘 높이(16px)로 줄어 칩 위아래를 눌러도 반응하지 않았다
	it.each(["sm", "md", "lg"] as const)(
		"makes the main and remove buttons as tall as the %s chip",
		(size) => {
			const { container } = render(
				<Chip label="디자인" size={size} onClick={() => {}} onRemove={() => {}} />,
			);
			const chip = container.querySelector(".chip") as HTMLElement;
			for (const button of chip.querySelectorAll("button"))
				expect(button.getBoundingClientRect().height, button.className).toBe(chip.clientHeight);
		},
	);
});
