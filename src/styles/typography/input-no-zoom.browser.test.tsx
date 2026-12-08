/// <reference types="@vitest/browser-playwright" />
import { render } from "@testing-library/react";
import { afterAll, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import { Combobox } from "../../ui/forms/combobox";
import { Dropdown } from "../../ui/forms/dropdown";
import "../../ui/forms/dropdown/style.scss";
import "../../ui/forms/combobox/style.scss";
import { OtpInput } from "../../ui/forms/otp-input";
import "../../ui/forms/otp-input/style.scss";
import { TagInput } from "../../ui/forms/tag-input";
import "../../ui/forms/tag-input/style.scss";
import { TextField } from "../../ui/forms/text-field";
import "../../ui/forms/text-field/style.scss";
import { Textarea } from "../../ui/forms/textarea";
import "../../ui/forms/textarea/style.scss";
import { Pagination } from "../../ui/navigation/pagination";
import "../../ui/navigation/pagination/style.scss";
import "../../vanilla/scss/_date-picker.scss";
import "../../vanilla/scss/_dropdown.scss";
import "../../vanilla/scss/_pagination.scss";
import "../../vanilla/scss/_text-field.scss";

// iOS Safari 는 글자가 16px 보다 작은 입력에 포커스가 가면 페이지를 확대한다 (#1287).
// 모바일 폭에서는 16px, 데스크톱 폭에서는 원래 크기(14 · 12px)여야 한다
const Fields = () => (
	<>
		<TextField aria-label="이름" />
		<Textarea aria-label="메모" />
		<Textarea aria-label="짧은 메모" size="sm" />
		<Combobox aria-label="검색" onSearch={async () => []} />
		<TagInput aria-label="태그" />
		<OtpInput length={4} value="" onValueChange={() => {}} aria-label="인증번호" />
		<Pagination page={3} totalPages={10} onPageChange={() => {}} showPageJump />
		<input className="bt-text-field__input bt-text-field__input--md" aria-label="바닐라 이름" />
		<input className="bt-pagination__page-input" aria-label="바닐라 쪽" />
		<input className="bt-dropdown__search-input" aria-label="바닐라 검색" />
		<select className="bt-date-picker__select" aria-label="바닐라 연도">
			<option>2026</option>
		</select>
	</>
);

const sizes = () =>
	[...document.querySelectorAll<HTMLElement>("input:not([type=hidden]), textarea, select")].map(
		(el): [string, string] => [
			el.getAttribute("aria-label") ?? el.className,
			getComputedStyle(el).fontSize,
		],
	);

describe("Input text size against iOS focus zoom (Chromium, #1287)", () => {
	afterAll(() => page.viewport(1280, 800));

	it("is at least 16px on a phone-width viewport", async () => {
		await page.viewport(375, 800);
		render(<Fields />);
		const found = sizes();
		expect(found.length).toBeGreaterThanOrEqual(10);
		expect(found.filter(([, size]) => Number.parseFloat(size) < 16)).toEqual([]);
	});

	it("keeps the desktop size on a wide viewport", async () => {
		await page.viewport(1280, 800);
		render(<Fields />);
		expect(Object.fromEntries(sizes())).toMatchObject({
			이름: "14px",
			메모: "14px",
			"짧은 메모": "14px",
		});
	});

	// 검색 입력은 목록을 열어야 렌더된다
	it("covers the Dropdown search input once the list is open", async () => {
		await page.viewport(375, 800);
		const { container } = render(
			<Dropdown
				label="정렬"
				options={[{ value: "a", label: "가" }]}
				searchable
				onValueChange={() => {}}
			/>,
		);
		await userEvent.click(container.querySelector("[role=combobox]") as HTMLElement);
		await expect.poll(() => document.querySelector(".dropdown_search_input")).not.toBeNull();
		const search = document.querySelector(".dropdown_search_input") as HTMLElement;
		expect(getComputedStyle(search).fontSize).toBe("16px");
	});
});
