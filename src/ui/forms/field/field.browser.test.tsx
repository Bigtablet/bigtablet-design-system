import { render } from "@testing-library/react";
import type * as React from "react";
import { describe, expect, it } from "vitest";
import { Checkbox } from "../checkbox";
import { Combobox } from "../combobox";
import { DatePicker } from "../date-picker";
import { DateRangePicker } from "../date-range-picker";
import { Dropdown } from "../dropdown";
import { FileInput } from "../file-input";
import { OtpInput } from "../otp-input";
import { Radio } from "../radio";
import { RadioGroup } from "../radio-group";
import { SegmentedControl } from "../segmented-control";
import { TagInput } from "../tag-input";
import { Textarea } from "../textarea";
import { TimePicker } from "../time-picker";
import "../dropdown/style.scss";
import { TextField } from "../text-field";
import "../text-field/style.scss";
import { Field } from "./index";
import "./style.scss";

const options = [
	{ value: "admin", label: "관리자" },
	{ value: "member", label: "구성원" },
];

// Field 는 안의 입력을 내용 폭으로 둔다(align-items: flex-start) - 대부분의 입력은 원래 내용 폭이고
// fullWidth 로 늘린다. Dropdown 만 "부모 폭을 채운다" 가 약속이라 Field 안에서도 채워야 한다 (#1037).
describe("Field width (Chromium)", () => {
	it("lets a Dropdown fill the field like it fills any other parent", () => {
		const { container } = render(
			<div style={{ width: 360 }}>
				<Field name="role" label="역할">
					<Dropdown options={options} defaultValue="member" />
				</Field>
			</div>,
		);
		const field = container.querySelector(".field") as HTMLElement;
		const dropdown = container.querySelector(".dropdown") as HTMLElement;
		expect(dropdown.getBoundingClientRect().width).toBe(field.getBoundingClientRect().width);
	});

	it("keeps a TextField at its own width unless fullWidth asks otherwise", () => {
		const { container } = render(
			<div style={{ width: 360 }}>
				<Field name="email" label="이메일">
					<TextField />
				</Field>
			</div>,
		);
		const field = container.querySelector(".field") as HTMLElement;
		const input = container.querySelector(".text_field") as HTMLElement;
		expect(input.getBoundingClientRect().width).toBeLessThan(field.getBoundingClientRect().width);
	});
});

// Field 에러는 예전에 TextField 만 테두리로 보였다 - 나머지는 `aria-invalid` 만 받아 에러 문구만 빨갛고 칸은
// 멀쩡해 보였다. 컨트롤마다 테두리를 그리는 요소가 달라 실제 계산값으로 잰다.
describe("Field error on every value input (Chromium)", () => {
	const errorColor = () => {
		const { container, unmount } = render(<TextField invalid />);
		const color = getComputedStyle(
			container.querySelector(".text_field_container") as HTMLElement,
		).borderTopColor;
		unmount();
		return color;
	};

	const cases: [string, React.ReactNode, string][] = [
		["Textarea", <Textarea key="t" />, ".textarea_container"],
		["Checkbox", <Checkbox key="c" />, ".checkbox_icon"],
		["OtpInput", <OtpInput key="o" />, ".otp_input_box"],
		[
			"RadioGroup",
			<RadioGroup key="rg">
				<Radio value="a" label="A" />
			</RadioGroup>,
			".radio_dot",
		],
		["Radio", <Radio key="r" value="a" />, ".radio_dot"],
		["Dropdown", <Dropdown key="d" options={options} />, ".dropdown_fieldset"],
		["Combobox", <Combobox key="cb" onSearch={async () => []} />, ".combobox_control"],
		["TagInput", <TagInput key="ti" />, ".tag_input_control"],
		["FileInput", <FileInput key="f" />, ".file_input_label"],
		["DatePicker", <DatePicker key="dp" />, ".dropdown_fieldset"],
		["DatePicker calendar", <DatePicker key="dpc" variant="calendar" />, ".date_picker_trigger"],
		["TimePicker", <TimePicker key="tp" />, ".dropdown_fieldset"],
		["DateRangePicker", <DateRangePicker key="drp" />, ".dropdown_fieldset, .date_picker_trigger"],
	];

	it.each(cases)("paints %s with the error border", (_, control, selector) => {
		const expected = errorColor();
		const { container } = render(
			<Field name="x" label="값" error="다시 확인해 주세요">
				{control}
			</Field>,
		);
		// 년월일 · 시분은 앞 칸을 고르기 전까지 뒤 칸이 비활성이다 - 비활성 모양은 에러보다 우선한다.
		const targets = [...container.querySelectorAll<HTMLElement>(selector)].filter(
			(el) => !el.matches(".is_disabled, :disabled"),
		);
		expect(targets.length).toBeGreaterThan(0);
		for (const el of targets) expect(getComputedStyle(el).borderTopColor).toBe(expected);
	});

	it.each(cases)("leaves %s alone without an error", (_, control, selector) => {
		const expected = errorColor();
		const { container } = render(
			<Field name="x" label="값">
				{control}
			</Field>,
		);
		const el = container.querySelector<HTMLElement>(selector) as HTMLElement;
		expect(getComputedStyle(el).borderTopColor).not.toBe(expected);
	});

	it("rings a SegmentedControl track instead of giving it a border", () => {
		// 트랙엔 테두리가 없다 - border 를 더하면 칸이 커지므로 안쪽 그림자 선으로 그린다.
		const expected = errorColor();
		const items = [
			{ value: "ko", label: "KO" },
			{ value: "en", label: "EN" },
		];
		const { container, rerender } = render(
			<Field name="x" label="값">
				<SegmentedControl items={items} />
			</Field>,
		);
		const track = container.querySelector(".segmented_control") as HTMLElement;
		const before = track.getBoundingClientRect();
		expect(getComputedStyle(track).boxShadow).not.toContain(expected);

		rerender(
			<Field name="x" label="값" error="다시 확인해 주세요">
				<SegmentedControl items={items} />
			</Field>,
		);
		expect(getComputedStyle(track).boxShadow).toContain(expected);
		expect(track.getBoundingClientRect().height).toBe(before.height);
	});

	it.each([
		["Combobox", <Combobox key="cb" onSearch={async () => []} disabled />, ".combobox_control"],
		["TagInput", <TagInput key="ti" disabled />, ".tag_input_control"],
		["FileInput", <FileInput key="f" disabled />, ".file_input_label"],
		["Radio", <Radio key="r" value="a" disabled />, ".radio_dot"],
	] as [string, React.ReactNode, string][])(
		"keeps a disabled %s in its disabled look",
		(_, control, selector) => {
			// 비활성 칸은 고칠 수 없다 - 에러 색을 칠하면 고치라는 신호를 줄 수 없는 칸에 준다.
			const expected = errorColor();
			const { container } = render(
				<Field name="x" label="값" error="다시 확인해 주세요">
					{control}
				</Field>,
			);
			const el = container.querySelector<HTMLElement>(selector) as HTMLElement;
			expect(getComputedStyle(el).borderTopColor).not.toBe(expected);
		},
	);
});

// 에러나 안내가 붙을 때 아래 칸이 밀리지 않게 한 줄을 비워 둔다 - 앱이 화면마다 공백 한 글자를 넣어 맞추던 자리다.
describe("Field reserveMessageLine (Chromium)", () => {
	const heightOf = (node: React.ReactNode) => {
		const { container, unmount } = render(<div style={{ width: 320 }}>{node}</div>);
		const h = (container.querySelector(".field") as HTMLElement).getBoundingClientRect().height;
		unmount();
		return h;
	};

	it("keeps the field the same height with nothing, help, or a one-line error", () => {
		const empty = heightOf(
			<Field name="a" label="이메일" reserveMessageLine>
				<TextField fullWidth />
			</Field>,
		);
		const help = heightOf(
			<Field name="a" label="이메일" reserveMessageLine supportingText="도움말">
				<TextField fullWidth />
			</Field>,
		);
		const error = heightOf(
			<Field name="a" label="이메일" reserveMessageLine error="형식이 맞지 않습니다">
				<TextField fullWidth />
			</Field>,
		);
		const bare = heightOf(
			<Field name="a" label="이메일">
				<TextField fullWidth />
			</Field>,
		);
		expect(help).toBe(empty);
		expect(error).toBe(empty);
		expect(empty).toBeGreaterThan(bare);
	});
});
