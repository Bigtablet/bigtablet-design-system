import { render } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";
import { TextField } from "../text-field";
import "../text-field/style.scss";
import { TagInput } from "./index";
import "./style.scss";

// 높이를 padding 으로만 만들던 동안 md 가 43px 이라 옆 TextField(40px)보다 컸고, 모바일에서는
// TextField 만 48px 로 커져 차이가 더 벌어졌다 (#1221). 태그가 한 줄일 때 기준이다.
describe.each([
	["desktop", 1280, 800],
	["mobile", 375, 667],
] as const)("TagInput height matches TextField at %s width (Chromium)", (_, width, height) => {
	beforeEach(async () => {
		await page.viewport(width, height);
	});

	it.each(["sm", "md", "lg"] as const)("%s", (size) => {
		const { container, unmount } = render(
			<>
				<TextField aria-label="이름" size={size} />
				<TagInput aria-label="태그" size={size} defaultValue={["디자인"]} />
			</>,
		);
		const h = (selector: string) =>
			(container.querySelector(selector) as HTMLElement).getBoundingClientRect().height;
		expect(h(".tag_input_control")).toBe(h(".text_field_container"));
		unmount();
	});
});
