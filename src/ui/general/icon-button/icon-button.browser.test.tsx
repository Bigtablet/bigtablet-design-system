import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { IconButton } from "./index";
import "./style.scss";

// lg 를 더하면서 버튼 sm 40 · md 48 · lg 56, 아이콘 칸 20 · 24 · 28 로 한 단계씩 커져야 한다 (#1227)
describe("IconButton size (Chromium)", () => {
	it.each([
		["sm", 40, 20],
		["md", 48, 24],
		["lg", 56, 28],
	] as const)("%s is %ipx with a %ipx icon slot", (size, box, slot) => {
		const { container } = render(<IconButton size={size} icon={<svg />} aria-label="설정" />);
		const button = (container.querySelector(".icon_button") as HTMLElement).getBoundingClientRect();
		const icon = (
			container.querySelector(".icon_button_icon") as HTMLElement
		).getBoundingClientRect();
		expect([button.width, button.height]).toEqual([box, box]);
		expect([icon.width, icon.height]).toEqual([slot, slot]);
	});
});
