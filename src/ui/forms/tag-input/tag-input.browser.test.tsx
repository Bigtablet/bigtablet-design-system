import { render } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";
import { TextField } from "../text-field";
import "../text-field/style.scss";
import { TagInput } from "./index";
import "./style.scss";

// 높이를 padding 으로만 만들던 동안 md 가 43px 이라 옆 TextField(40px)보다 컸고, 모바일에서는
// TextField 만 48px 로 커져 차이가 더 벌어졌다 (#1221). 태그가 한 줄일 때 기준이다. 가로 여백도
// 12px 이라 위아래로 쌓으면 글자 시작이 어긋났다 (#1223)
describe.each([
	["desktop", 1280, 800],
	["mobile", 375, 667],
] as const)("TagInput box matches TextField at %s width (Chromium)", (_, width, height) => {
	beforeEach(async () => {
		await page.viewport(width, height);
	});

	it.each(["sm", "md", "lg"] as const)("%s", (size) => {
		const { container, unmount } = render(
			<>
				<TextField aria-label="이름" size={size} />
				<TagInput aria-label="태그" size={size} defaultValue={["디자인"]} />
				<TagInput aria-label="빈 태그" size={size} />
			</>,
		);
		const rect = (el: Element | null) => (el as HTMLElement).getBoundingClientRect();
		const [withTag, empty] = container.querySelectorAll(".tag_input_control");
		const field = container.querySelector(".text_field_container");
		expect(rect(withTag!).height).toBe(rect(field).height);
		// 태그가 없을 때 입력 글자가 TextField 와 같은 거리에서 시작한다
		const inset = (box: Element | null, text: Element | null) => rect(text).left - rect(box).left;
		const textFieldInput = field?.querySelector("input") ?? null;
		const textFieldInset =
			inset(field, textFieldInput) +
			Number.parseFloat(getComputedStyle(textFieldInput as Element).paddingLeft);
		expect(inset(empty!, empty!.querySelector("input"))).toBe(textFieldInset);
		unmount();
	});
});
