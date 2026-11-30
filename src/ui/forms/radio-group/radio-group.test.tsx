import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Field } from "../field";
import { Radio } from "../radio";
import { RadioGroup } from "./index";

describe("RadioGroup", () => {
	it("renders radiogroup role + label", () => {
		render(
			<RadioGroup label="크기">
				<Radio value="a" label="A" />
				<Radio value="b" label="B" />
			</RadioGroup>,
		);
		const group = screen.getByRole("radiogroup", { name: "크기" });
		expect(group).toBeInTheDocument();
		expect(screen.getAllByRole("radio")).toHaveLength(2);
	});

	it("shares a name across child radios", () => {
		render(
			<RadioGroup label="g">
				<Radio value="a" label="A" />
				<Radio value="b" label="B" />
			</RadioGroup>,
		);
		const [a, b] = screen.getAllByRole("radio") as HTMLInputElement[];
		expect(a!.name).toBeTruthy();
		expect(a!.name).toBe(b!.name);
	});

	it("uncontrolled: defaultValue selects the matching radio", () => {
		render(
			<RadioGroup label="g" defaultValue="b">
				<Radio value="a" label="A" />
				<Radio value="b" label="B" />
			</RadioGroup>,
		);
		expect(screen.getByRole("radio", { name: "A" })).not.toBeChecked();
		expect(screen.getByRole("radio", { name: "B" })).toBeChecked();
	});

	it("uncontrolled: clicking a radio updates selection + fires onValueChange", () => {
		const onValueChange = vi.fn();
		render(
			<RadioGroup label="g" defaultValue="a" onValueChange={onValueChange}>
				<Radio value="a" label="A" />
				<Radio value="b" label="B" />
			</RadioGroup>,
		);
		fireEvent.click(screen.getByRole("radio", { name: "B" }));
		expect(onValueChange).toHaveBeenCalledWith("b");
		expect(screen.getByRole("radio", { name: "B" })).toBeChecked();
	});

	it("controlled: value prop drives selection, click only fires callback", () => {
		const onValueChange = vi.fn();
		const { rerender } = render(
			<RadioGroup label="g" value="a" onValueChange={onValueChange}>
				<Radio value="a" label="A" />
				<Radio value="b" label="B" />
			</RadioGroup>,
		);
		fireEvent.click(screen.getByRole("radio", { name: "B" }));
		expect(onValueChange).toHaveBeenCalledWith("b");
		// controlled — value 그대로면 선택 안 바뀜
		expect(screen.getByRole("radio", { name: "A" })).toBeChecked();
		// 부모가 value 갱신하면 반영
		rerender(
			<RadioGroup label="g" value="b" onValueChange={onValueChange}>
				<Radio value="a" label="A" />
				<Radio value="b" label="B" />
			</RadioGroup>,
		);
		expect(screen.getByRole("radio", { name: "B" })).toBeChecked();
	});

	it("propagates size to child radios", () => {
		render(
			<RadioGroup label="g" size="lg">
				<Radio value="a" label="A" />
			</RadioGroup>,
		);
		expect(screen.getByRole("radio").closest("label")).toHaveClass("radio_size_lg");
	});

	it("child can override group size", () => {
		render(
			<RadioGroup label="g" size="lg">
				<Radio value="a" label="A" size="sm" />
			</RadioGroup>,
		);
		expect(screen.getByRole("radio").closest("label")).toHaveClass("radio_size_sm");
	});

	it("disabled group disables all child radios", () => {
		render(
			<RadioGroup label="g" disabled>
				<Radio value="a" label="A" />
				<Radio value="b" label="B" />
			</RadioGroup>,
		);
		for (const r of screen.getAllByRole("radio")) expect(r).toBeDisabled();
	});

	it("error: sets aria-invalid + links supportingText", () => {
		render(
			<RadioGroup label="g" invalid supportingText="필수 항목">
				<Radio value="a" label="A" />
			</RadioGroup>,
		);
		const group = screen.getByRole("radiogroup");
		expect(group).toHaveAttribute("aria-invalid", "true");
		const helpId = group.getAttribute("aria-describedby");
		expect(helpId).toBeTruthy();
		expect(screen.getByText("필수 항목")).toHaveAttribute("id", helpId as string);
	});

	it("horizontal orientation class", () => {
		const { container } = render(
			<RadioGroup label="g" orientation="horizontal">
				<Radio value="a" label="A" />
			</RadioGroup>,
		);
		expect(container.firstChild).toHaveClass("radio_group_orientation_horizontal");
	});

	it("custom name overrides generated one", () => {
		render(
			<RadioGroup label="g" name="custom">
				<Radio value="a" label="A" />
			</RadioGroup>,
		);
		expect((screen.getByRole("radio") as HTMLInputElement).name).toBe("custom");
	});
});

describe("Radio standalone (no RadioGroup) — 기존 동작 보존", () => {
	it("works with name + defaultChecked outside a group", () => {
		render(<Radio name="t" defaultChecked label="A" />);
		expect(screen.getByRole("radio")).toBeChecked();
	});

	it("fires its own onChange outside a group", () => {
		const onChange = vi.fn();
		render(<Radio name="t" onChange={onChange} label="A" />);
		fireEvent.click(screen.getByRole("radio"));
		expect(onChange).toHaveBeenCalled();
	});

	it("does not mark value-less radios checked while the group is unselected", () => {
		// 회귀: group.value(undefined) === value(undefined) 가 true 로 평가되어
		// value 없는 라디오가 전부 checked 렌더되던 버그
		render(
			<RadioGroup label="g">
				<Radio label="A" />
				<Radio label="B" />
			</RadioGroup>,
		);
		expect(screen.getByRole("radio", { name: "A" })).not.toBeChecked();
		expect(screen.getByRole("radio", { name: "B" })).not.toBeChecked();
	});

	it("keeps a numeric-value radio checked after selecting it", () => {
		// 회귀: handleChange 가 group.onChange(String(value)) 로 문자열을 넘기는데 비교가
		// group.value === value 이면 "1" === 1 → false 라 클릭 직후 선택 해제되던 버그
		render(
			<RadioGroup label="g">
				<Radio value={1} label="One" />
				<Radio value={2} label="Two" />
			</RadioGroup>,
		);
		fireEvent.click(screen.getByRole("radio", { name: "One" }));
		expect(screen.getByRole("radio", { name: "One" })).toBeChecked();
		expect(screen.getByRole("radio", { name: "Two" })).not.toBeChecked();
	});

	it('does not check a value="null" radio when the group value is null', () => {
		// 회귀: group.value 가 null 이면 String(null)==="null" 이라 value=\"null\" Radio 가 선택되던
		// 문제 - group.value != null 로 null/undefined 모두 방어
		render(
			<RadioGroup label="g" value={null as unknown as string}>
				<Radio value="null" label="Null" />
				<Radio value="a" label="A" />
			</RadioGroup>,
		);
		expect(screen.getByRole("radio", { name: "Null" })).not.toBeChecked();
		expect(screen.getByRole("radio", { name: "A" })).not.toBeChecked();
	});

	it("puts consumer aria-* on the radiogroup, not on the wrapper", () => {
		// `{...props}` 가 래퍼에 펼쳐지면 이름 없는 라디오 그룹이 남는다. RadioGroup 에는
		// aria-label 같은 탈출구도 없어서 라벨을 붙일 방법이 아예 사라진다.
		const { container } = render(
			<RadioGroup aria-label="배송 방법" aria-describedby="ship-help">
				<Radio value="a" label="A" />
			</RadioGroup>,
		);

		const group = screen.getByRole("radiogroup");
		expect(group).toHaveAccessibleName("배송 방법");
		expect(group).toHaveAttribute("aria-describedby", "ship-help");
		expect(container.firstElementChild).not.toHaveAttribute("aria-label");
	});

	it("lets the group label and Field win over consumer aria-*", () => {
		render(
			<Field name="ship" label="배송" supportingText="영업일 기준">
				<RadioGroup aria-label="무시됨" aria-describedby="무시됨">
					<Radio value="a" label="A" />
				</RadioGroup>
			</Field>,
		);

		const group = screen.getByRole("radiogroup");
		expect(group).toHaveAccessibleName("배송");
		expect(group).toHaveAccessibleDescription("영업일 기준");
	});

	it("lets an optional, valid Field override consumer aria state", () => {
		render(
			<Field name="ship" label="배송">
				<RadioGroup aria-required="true" aria-invalid="true">
					<Radio value="a" label="A" />
				</RadioGroup>
			</Field>,
		);

		const group = screen.getByRole("radiogroup");
		expect(group).not.toHaveAttribute("aria-required");
		expect(group).not.toHaveAttribute("aria-invalid");
	});

	it("does not let the radios share the Field input id (#757)", () => {
		// Field 가 내려주는 `inputId` 는 컨트롤 하나용이다. 라디오마다 그대로 쓰면 id 가 겹치고
		// `<label for>` 가 첫 라디오를 잡아, 라디오 이름이 옆 문구가 아니라 그룹 라벨이 된다.
		// 라벨 · 설명 · 필수 연결은 `role="radiogroup"` 이 이미 한다.
		const { container } = render(
			<Field name="lang" label="언어" supportingText="고르세요" required>
				<RadioGroup>
					<Radio value="ko" label="한국어" />
					<Radio value="en" label="English" />
				</RadioGroup>
			</Field>,
		);

		const ids = [...container.querySelectorAll("[id]")].map((element) => element.id);
		expect(new Set(ids).size).toBe(ids.length);
		expect(screen.getByRole("radio", { name: "한국어" })).toBeInTheDocument();
		expect(screen.getByRole("radio", { name: "English" })).toBeInTheDocument();
		for (const radio of screen.getAllByRole("radio")) {
			expect(radio).not.toHaveAttribute("aria-describedby");
		}
		const group = screen.getByRole("radiogroup");
		expect(group).toHaveAccessibleName("언어");
		expect(group).toHaveAccessibleDescription("고르세요");
		expect(group).toHaveAttribute("aria-required", "true");
	});

	it("keeps its own error prop ahead of a valid Field", () => {
		// error 는 이 컴포넌트에 직접 준 신호다 - Checkbox 와 같은 순서를 쓴다.
		render(
			<Field name="ship" label="배송">
				<RadioGroup invalid>
					<Radio value="a" label="A" />
				</RadioGroup>
			</Field>,
		);

		expect(screen.getByRole("radiogroup")).toHaveAttribute("aria-invalid", "true");
	});
});
