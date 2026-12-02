import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LocaleProvider } from "../../system/locale-provider";
import { Field } from "../field";
// `mode="year-month"` 는 MonthPicker 의 내부 구현이라 DateFields 로 직접 검사한다
import { DateFields, DatePicker } from "./index";

describe("DatePicker", () => {
	it("renders with label", () => {
		render(<DatePicker label="Birth Date" onValueChange={() => {}} />);
		expect(screen.getByText("Birth Date")).toBeInTheDocument();
	});

	it("passes size to the field - calendar trigger and the year/month/day dropdowns (#960)", () => {
		const { container, rerender } = render(<DatePicker size="lg" onValueChange={() => {}} />);
		expect(container.querySelectorAll(".dropdown_size_lg")).toHaveLength(3);
		rerender(<DatePicker size="lg" variant="calendar" onValueChange={() => {}} />);
		expect(container.querySelector(".date_picker_size_lg .date_picker_trigger")).not.toBeNull();
		rerender(<DatePicker onValueChange={() => {}} />);
		expect(container.querySelectorAll(".dropdown_size_md")).toHaveLength(3);
	});

	it("clears the value with the clear button or Delete when clearable (#965)", () => {
		const onValueChange = vi.fn();
		const { rerender } = render(
			<DatePicker variant="calendar" value="2026-11-09" onValueChange={onValueChange} />,
		);
		expect(screen.queryByRole("button", { name: "날짜 지우기" })).toBeNull();
		rerender(
			<DatePicker clearable variant="calendar" value="2026-11-09" onValueChange={onValueChange} />,
		);
		fireEvent.click(screen.getByRole("button", { name: "날짜 지우기" }));
		expect(onValueChange).toHaveBeenLastCalledWith("");
		const trigger = document.querySelector(".date_picker_trigger") as HTMLElement;
		expect(trigger).toHaveFocus();
		onValueChange.mockClear();
		fireEvent.keyDown(trigger, { key: "Backspace", metaKey: true }); // 단축키는 지나간다
		expect(onValueChange).not.toHaveBeenCalled();
		fireEvent.keyDown(trigger, { key: "Delete" });
		expect(onValueChange).toHaveBeenCalledWith("");
		// 값이 없거나 비활성이면 버튼이 없다
		rerender(<DatePicker clearable variant="calendar" onValueChange={onValueChange} />);
		expect(screen.queryByRole("button", { name: "날짜 지우기" })).toBeNull();
		rerender(<DatePicker clearable disabled value="2026-11-09" onValueChange={onValueChange} />);
		expect(screen.queryByRole("button", { name: "날짜 지우기" })).toBeNull();
		// 드롭다운형도 지운다
		rerender(<DatePicker clearable value="2026-11-09" onValueChange={onValueChange} />);
		fireEvent.click(screen.getByRole("button", { name: "날짜 지우기" }));
		expect(onValueChange).toHaveBeenLastCalledWith("");
		// 버튼이 사라지기 전에 포커스를 연도 칸으로 돌린다
		expect(document.querySelector(".date_picker_fields button")).toHaveFocus();
	});

	it("renders year/month selects by default", () => {
		render(<DatePicker onValueChange={() => {}} />);
		// label + placeholder 로 각 Dropdown 에 두 번씩 "년"/"월" 나타남
		expect(screen.getAllByText("년").length).toBeGreaterThan(0);
		expect(screen.getAllByText("월").length).toBeGreaterThan(0);
	});

	it("renders day select in year-month-day mode", () => {
		render(<DatePicker onValueChange={() => {}} />);
		expect(screen.getAllByText("일").length).toBeGreaterThan(0);
	});

	it("does not render day select in year-month mode", () => {
		render(<DateFields mode="year-month" onValueChange={() => {}} />);
		expect(screen.queryByText("일")).not.toBeInTheDocument();
	});

	it("renders 3 select buttons in year-month-day mode", () => {
		render(<DatePicker onValueChange={() => {}} />);
		expect(screen.getAllByRole("combobox")).toHaveLength(3);
	});

	it("renders 2 select buttons in year-month mode", () => {
		render(<DateFields mode="year-month" onValueChange={() => {}} />);
		expect(screen.getAllByRole("combobox")).toHaveLength(2);
	});

	it("calls onChange when year is selected (year-month mode)", () => {
		const onChange = vi.fn();
		render(
			<DateFields mode="year-month" min="2020-01-01" max="2025-12-31" onValueChange={onChange} />,
		);

		// 연만 골랐을 때는 값을 확정하지 않는다 - 월을 01 로 채워 내보내면 고르지 않은 달이 저장된다
		const buttons = screen.getAllByRole("combobox");
		fireEvent.click(buttons[0]!);
		fireEvent.click(screen.getByText("2024"));
		expect(onChange).not.toHaveBeenCalled();

		fireEvent.click(screen.getAllByRole("combobox")[1]!);
		fireEvent.click(screen.getByText("03"));
		expect(onChange).toHaveBeenCalledWith("2024-03");
	});

	it("calls onChange when month is changed", () => {
		const onChange = vi.fn();
		render(<DatePicker value="2024" onValueChange={onChange} />);

		const buttons = screen.getAllByRole("combobox");
		// month = buttons[1]
		fireEvent.click(buttons[1]!);
		fireEvent.click(screen.getByText("06"));

		expect(onChange).toHaveBeenCalledWith("2024-06-01");
	});

	it("calls onChange when day is changed", () => {
		const onChange = vi.fn();
		render(<DatePicker value="2024-06" onValueChange={onChange} />);

		const buttons = screen.getAllByRole("combobox");
		fireEvent.click(buttons[2]!);
		fireEvent.click(screen.getByText("15"));

		expect(onChange).toHaveBeenCalledWith("2024-06-15");
	});

	it("shows selected year in button label", () => {
		render(<DatePicker value="2024-06-15" onValueChange={() => {}} />);
		const buttons = screen.getAllByRole("combobox");
		expect(buttons[0]).toHaveTextContent("2024");
	});

	it("shows selected month in button label", () => {
		render(<DatePicker value="2024-06-15" onValueChange={() => {}} />);
		const buttons = screen.getAllByRole("combobox");
		expect(buttons[1]).toHaveTextContent("06");
	});

	it("shows selected day in button label", () => {
		render(<DatePicker value="2024-06-15" onValueChange={() => {}} />);
		const buttons = screen.getAllByRole("combobox");
		expect(buttons[2]).toHaveTextContent("15");
	});

	it("disables all selects when disabled", () => {
		render(<DatePicker disabled onValueChange={() => {}} />);
		const buttons = screen.getAllByRole("combobox");
		buttons.forEach((btn) => {
			expect(btn).toBeDisabled();
		});
	});

	it("disables month select when year is not selected", () => {
		render(<DatePicker onValueChange={() => {}} />);
		const buttons = screen.getAllByRole("combobox");
		expect(buttons[1]).toBeDisabled();
	});

	it("disables day select when month is not selected", () => {
		render(<DatePicker value="2024" onValueChange={() => {}} />);
		const buttons = screen.getAllByRole("combobox");
		expect(buttons[2]).toBeDisabled();
	});

	it("applies fullWidth class by default", () => {
		const { container } = render(<DatePicker onValueChange={() => {}} />);
		expect(container.firstChild).toHaveClass("date_picker_full_width");
	});

	it("does not apply fullWidth class when fullWidth is false", () => {
		const { container } = render(<DatePicker fullWidth={false} onValueChange={() => {}} />);
		expect(container.firstChild).not.toHaveClass("date_picker_full_width");
	});

	it("renders sr-only constraint description when min is set", () => {
		render(<DatePicker min="2020-01-01" onValueChange={() => {}} />);
		expect(screen.getByText(/최소 날짜: 2020년 1월 1일/)).toBeInTheDocument();
	});

	// 숫자 인자 Date 생성자는 0~99 년에 1900 을 더한다 - 안내가 실제 하한과 달라지면 안 된다
	it("keeps years below 100 in the constraint description", () => {
		render(<DatePicker min="0099-01-01" onValueChange={() => {}} />);
		expect(screen.getByText(/최소 날짜: 99년 1월 1일/)).toBeInTheDocument();
	});

	it("renders sr-only constraint description when max is today", () => {
		render(<DatePicker max="today" onValueChange={() => {}} />);
		expect(screen.getByText(/오늘까지 선택 가능/)).toBeInTheDocument();
	});

	it("links group to constraint description via aria-describedby", () => {
		render(<DatePicker min="2020-01-01" onValueChange={() => {}} />);
		const group = document.querySelector("[role='group']") as HTMLElement;
		const descId = group.getAttribute("aria-describedby");

		expect(descId).toBeTruthy();
		expect(document.getElementById(descId ?? "")).toBeInTheDocument();
	});

	it("does not render constraint description when no constraints set", () => {
		render(<DatePicker onValueChange={() => {}} />);
		const group = document.querySelector("[role='group']") as HTMLElement;
		expect(group).not.toHaveAttribute("aria-describedby");
	});

	it("takes constraint wording from LocaleProvider messages", () => {
		render(
			<LocaleProvider
				messages={{
					"datePicker.minDateSr": "{date} 부터",
					"datePicker.rangeUntilTodaySr": "오늘까지만",
				}}
			>
				<DatePicker min="2020-01-01" max="today" onValueChange={() => {}} />
			</LocaleProvider>,
		);
		expect(screen.getByText("2020년 1월 1일 부터. 오늘까지만")).toBeInTheDocument();
	});

	it("calls onValueChange (canonical) when year is selected", () => {
		const onValueChange = vi.fn();
		render(
			<DateFields
				mode="year-month"
				min="2020-01-01"
				max="2025-12-31"
				onValueChange={onValueChange}
			/>,
		);
		const buttons = screen.getAllByRole("combobox");
		fireEvent.click(buttons[0]!);
		fireEvent.click(screen.getByText("2024"));
		expect(onValueChange).not.toHaveBeenCalled();
		fireEvent.click(screen.getAllByRole("combobox")[1]!);
		fireEvent.click(screen.getByText("01"));
		expect(onValueChange).toHaveBeenCalledWith("2024-01");
	});

	it("holds year and month until the day is picked, then emits once", () => {
		const onValueChange = vi.fn();
		render(<DatePicker min="2020-01-01" max="2025-12-31" onValueChange={onValueChange} />);
		fireEvent.click(screen.getAllByRole("combobox")[0]!);
		fireEvent.click(screen.getByText("2024"));
		fireEvent.click(screen.getAllByRole("combobox")[1]!);
		fireEvent.click(screen.getByText("02"));
		expect(onValueChange).not.toHaveBeenCalled();
		// 고르는 중인 연 · 월은 칸에 보인다
		expect(screen.getAllByRole("combobox")[0]).toHaveTextContent("2024");
		expect(screen.getAllByRole("combobox")[1]).toHaveTextContent("02");
		fireEvent.click(screen.getAllByRole("combobox")[2]!);
		fireEvent.click(screen.getByText("29"));
		expect(onValueChange).toHaveBeenCalledTimes(1);
		expect(onValueChange).toHaveBeenCalledWith("2024-02-29");
	});

	it("drops the picked year and month when the surrounding form resets", async () => {
		render(
			<form data-testid="form">
				<DatePicker min="2020-01-01" max="2025-12-31" onValueChange={vi.fn()} />
			</form>,
		);
		fireEvent.click(screen.getAllByRole("combobox")[0]!);
		fireEvent.click(screen.getByText("2024"));
		expect(screen.getAllByRole("combobox")[0]).toHaveTextContent("2024");
		fireEvent.reset(screen.getByTestId("form"));
		// reset 핸들러는 다음 틱에 돈다 (네이티브 값을 되돌린 뒤)
		await act(() => new Promise((r) => setTimeout(r, 0)));
		expect(screen.getAllByRole("combobox")[0]).not.toHaveTextContent("2024");
	});

	it("does not emit an empty value again when clearing a half-picked date", () => {
		const onValueChange = vi.fn();
		render(
			<DatePicker min="2020-01-01" max="2025-12-31" onValueChange={onValueChange} clearable />,
		);
		fireEvent.click(screen.getAllByRole("combobox")[0]!);
		fireEvent.click(screen.getByText("2024"));
		fireEvent.click(screen.getByRole("button", { name: "날짜 지우기" }));
		expect(onValueChange).not.toHaveBeenCalled();
		expect(screen.getAllByRole("combobox")[0]).not.toHaveTextContent("2024");
	});

	it("keeps focus on the year field after clearing", () => {
		render(<DatePicker value="2024-02-29" onValueChange={() => {}} clearable />);
		fireEvent.click(screen.getByRole("button", { name: "날짜 지우기" }));
		expect(document.activeElement).toBe(screen.getAllByRole("combobox")[0]);
	});

	it("keeps years before minDate out of the list", () => {
		// 월·일만 좁히면 minDate 이전 연도가 남는다 - 그 해를 고르는 순간 제약이 무의미해진다
		// (월·일 제한은 `year === min.year` 일 때만 걸린다). 실제로 1950 이 첫 항목이었다.
		render(<DatePicker value="2026-05-01" min="2020-01-01" onValueChange={vi.fn()} />);

		fireEvent.click(screen.getAllByRole("combobox")[0]!);
		const years = screen.getAllByRole("option").map((o) => o.textContent);

		expect(years[0]).toBe("2020");
		expect(years).not.toContain("1950");
	});
	it("keeps the emitted day inside minDate when the year changes", () => {
		// 연도를 바꾸면 월은 minDate 로 당겨지는데 일은 그대로 나갔다. 결과가 minDate 보다
		// 앞선 날짜인데도 onValueChange 로 흘러나간다 - 이 컴포넌트가 막으려는 바로 그 값이다.
		const onValueChange = vi.fn();
		render(<DatePicker value="2030-01-01" min="2020-06-15" onValueChange={onValueChange} />);

		const buttons = screen.getAllByRole("combobox");
		fireEvent.click(buttons[0]!);
		fireEvent.click(screen.getByText("2020"));

		expect(onValueChange).toHaveBeenCalledWith("2020-06-15");
	});
	it("keeps the emitted day inside until-today when the year changes", () => {
		// 같은 결함의 반대쪽 - 연도를 올해로 바꾸면 월은 이번 달로 당겨지는데 일이 그대로
		// 나가 미래 날짜가 emit 됐다. 게다가 그 값은 일 목록에 없어 화면은 빈 칸으로 보인다.
		vi.useFakeTimers();
		vi.setSystemTime(new Date(2026, 8, 15));
		try {
			const onValueChange = vi.fn();
			render(<DatePicker value="2025-12-31" max="today" onValueChange={onValueChange} />);

			const buttons = screen.getAllByRole("combobox");
			fireEvent.click(buttons[0]!);
			fireEvent.click(screen.getByText("2026"));

			expect(onValueChange).toHaveBeenCalledWith("2026-09-15");
		} finally {
			vi.useRealTimers();
		}
	});
	it("offers no day and never emits a future date when minDate and until-today conflict", () => {
		// minDate 가 오늘보다 뒤면 두 제약의 교집합이 비어 있다. 넓은 쪽으로 풀면 미래 날짜가
		// 선택 가능해진다 - 이 컴포넌트가 막으려는 바로 그 값이다.
		vi.useFakeTimers();
		vi.setSystemTime(new Date(2026, 8, 15));
		try {
			const onValueChange = vi.fn();
			render(
				<DatePicker
					value="2026-09-10"
					min="2026-09-20"
					max="today"
					onValueChange={onValueChange}
				/>,
			);

			// 일 목록이 비어 고를 수 있는 날이 없다 - 넓은 쪽으로 풀었다면 20일이 떴을 자리다.
			const buttons = screen.getAllByRole("combobox");
			fireEvent.click(buttons[2]!);
			expect(screen.queryAllByRole("option")).toHaveLength(0);
			expect(onValueChange).not.toHaveBeenCalled();
		} finally {
			vi.useRealTimers();
		}
	});
	it("offers no month when the whole window is empty", () => {
		// 일 목록을 비우는 것만으로는 부족하다 - `min="2026-12-01"` + `until-today` 면
		// 월 목록에 12 가 남고, 그것을 고르면 그 달의 일수만 보고 미래 날짜가 그대로 나갔다.
		vi.useFakeTimers();
		vi.setSystemTime(new Date(2026, 8, 15));
		try {
			const onValueChange = vi.fn();
			render(
				<DatePicker
					value="2026-09-10"
					min="2026-12-01"
					max="today"
					onValueChange={onValueChange}
				/>,
			);

			// 월 목록 자체가 비어야 한다. `Math.max` 로 넓히면 12 가 남고, 그것을 고르는 순간
			// `dayBoundsFor` 는 그 달의 일수만 보므로 미래 날짜가 그대로 나갔다.
			const buttons = screen.getAllByRole("combobox");
			fireEvent.click(buttons[1]!);
			expect(screen.queryAllByRole("option")).toHaveLength(0);
			expect(onValueChange).not.toHaveBeenCalled();
		} finally {
			vi.useRealTimers();
		}
	});
	it("hides a month whose days are all out of range in year-month mode", () => {
		// `min="2026-09-20"` + `until-today`(오늘 2026-09-15) 면 9월에 고를 수 있는 날이
		// 하나도 없다. 월 목록은 일을 보지 않으므로 9월이 그대로 떴고, 고르면 emit 이 조용히
		// 막혀 드롭다운이 반응 없이 멈췄다 - 목록과 emit 이 다른 계산을 쓴 자리다.
		vi.useFakeTimers();
		vi.setSystemTime(new Date(2026, 8, 15));
		try {
			const onValueChange = vi.fn();
			render(
				<DateFields
					mode="year-month"
					value="2026-09"
					min="2026-09-20"
					max="today"
					onValueChange={onValueChange}
				/>,
			);

			const buttons = screen.getAllByRole("combobox");
			fireEvent.click(buttons[1]!);
			expect(screen.queryAllByRole("option")).toHaveLength(0);
		} finally {
			vi.useRealTimers();
		}
	});

	it("passes the Field's required state down to every dropdown", () => {
		// role="group" 에는 aria-required 를 붙일 수 없다(axe aria-allowed-attr) - 안쪽
		// Dropdown 마다 내려보낸다.
		render(
			<Field name="birth" label="생년월일" required>
				<DatePicker onValueChange={vi.fn()} />
			</Field>,
		);

		const controls = screen.getAllByRole("combobox");
		expect(controls.length).toBeGreaterThan(0);
		for (const control of controls) {
			expect(control).toHaveAttribute("aria-required", "true");
		}
		expect(screen.getByRole("group")).not.toHaveAttribute("aria-required");
	});

	it("lets an optional Field override the required prop", () => {
		render(
			<Field name="birth" label="생년월일">
				<DatePicker onValueChange={vi.fn()} required />
			</Field>,
		);

		for (const control of screen.getAllByRole("combobox")) {
			expect(control).not.toHaveAttribute("aria-required");
		}
	});

	it("announces required from the prop outside a Field", () => {
		render(<DatePicker onValueChange={vi.fn()} required />);

		for (const control of screen.getAllByRole("combobox")) {
			expect(control).toHaveAttribute("aria-required", "true");
		}
	});

	it("does not claim required without a Field or the prop", () => {
		render(<DatePicker onValueChange={vi.fn()} />);

		for (const control of screen.getAllByRole("combobox")) {
			expect(control).not.toHaveAttribute("aria-required");
		}
	});
});

/**
 * `variant="calendar"` - 날짜 칸 하나 + 월 달력 팝오버. 드롭다운 3개와 같은 값 형식(`YYYY-MM-DD`)과 같은
 * 제약(`minDate` · `selectableRange`)을 지키는지, 그리고 APG Date Picker Dialog 키보드 규칙을 잠근다.
 * 오늘은 2026-10-12(월)로 고정한다.
 */

/** 날짜 칸 - 이름이 값에 따라 바뀌어 팝오버를 여는 버튼이라는 점으로 찾는다. */
const open = () => {
	const trigger = screen
		.getAllByRole("button")
		.find((b) => b.getAttribute("aria-haspopup") === "dialog");
	if (!trigger) throw new Error("date trigger not found");
	fireEvent.click(trigger);
};
const grid = () => screen.getByRole("grid");
const day = (n: number) => within(grid()).getByRole("button", { name: new RegExp(`10월 ${n}일`) });

describe("DatePicker variant=calendar", () => {
	beforeEach(() => {
		vi.useFakeTimers({ toFake: ["Date"] });
		vi.setSystemTime(new Date(2026, 9, 12, 9, 0));
	});
	afterEach(() => vi.useRealTimers());

	it("드롭다운 대신 날짜 칸 하나를 그리고, 값이 없으면 안내 문구를 보인다", () => {
		render(<DatePicker variant="calendar" onValueChange={vi.fn()} />);

		expect(screen.queryAllByRole("combobox")).toHaveLength(0);
		expect(screen.getByRole("button", { name: "날짜 선택" })).toHaveAttribute(
			"aria-haspopup",
			"dialog",
		);
	});

	it("값은 요일과 함께 보인다", () => {
		render(<DatePicker variant="calendar" value="2026-10-12" onValueChange={vi.fn()} />);

		expect(screen.getByText("2026년 10월 12일 (월)")).toBeInTheDocument();
	});

	it("열면 고른 달이 보이고, 날을 누르면 YYYY-MM-DD 로 내보낸 뒤 닫힌다", async () => {
		const onValueChange = vi.fn();
		render(<DatePicker variant="calendar" value="2026-10-12" onValueChange={onValueChange} />);

		open();
		expect(screen.getByText("2026년 10월")).toBeInTheDocument();
		expect(day(12)).toHaveAttribute("tabindex", "0");
		expect(day(12).closest("td")).toHaveAttribute("aria-selected", "true");

		fireEvent.click(day(20));

		expect(onValueChange).toHaveBeenCalledWith("2026-10-20");
		await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
	});

	it("열면 포커스가 고른 날에 앉는다 - 1일이나 넘김 버튼이 아니다", async () => {
		render(<DatePicker variant="calendar" value="2026-10-12" onValueChange={vi.fn()} />);
		open();

		await waitFor(() => expect(day(12)).toHaveFocus());
	});

	it("오늘은 aria-current 로 표시하고, 값이 없으면 오늘에서 시작한다", () => {
		render(<DatePicker variant="calendar" onValueChange={vi.fn()} />);

		open();
		expect(day(12)).toHaveAttribute("aria-current", "date");
		expect(day(12)).toHaveAttribute("tabindex", "0");
	});

	it("방향키 · PageDown · Home/End 로 옮기고 Enter 로 고른다", () => {
		const onValueChange = vi.fn();
		render(<DatePicker variant="calendar" value="2026-10-12" onValueChange={onValueChange} />);
		open();

		fireEvent.keyDown(day(12), { key: "ArrowRight" });
		expect(day(13)).toHaveFocus();
		fireEvent.keyDown(day(13), { key: "ArrowDown" });
		expect(day(20)).toHaveFocus();
		fireEvent.keyDown(day(20), { key: "Home" });
		expect(day(18)).toHaveFocus(); // 10-18 은 일요일
		fireEvent.keyDown(day(18), { key: "End" });
		expect(day(24)).toHaveFocus();

		fireEvent.keyDown(day(24), { key: "PageDown" });
		expect(screen.getByText("2026년 11월")).toBeInTheDocument();
		const nov24 = within(grid()).getByRole("button", { name: /11월 24일/ });
		expect(nov24).toHaveFocus();

		fireEvent.click(nov24);
		expect(onValueChange).toHaveBeenCalledWith("2026-11-24");
	});

	it("수식키가 붙은 키는 가로채지 않는다", () => {
		render(<DatePicker variant="calendar" value="2026-10-12" onValueChange={vi.fn()} />);
		open();

		fireEvent.keyDown(day(12), { key: "ArrowRight", ctrlKey: true });
		expect(day(12)).toHaveAttribute("tabindex", "0");
	});

	it("minDate 이전 날은 고를 수 없고, 그 달보다 앞으로 넘어가지 않는다", () => {
		const onValueChange = vi.fn();
		render(
			<DatePicker
				variant="calendar"
				min="2026-10-10"
				value="2026-10-12"
				onValueChange={onValueChange}
			/>,
		);
		open();

		expect(day(9)).toHaveAttribute("aria-disabled", "true");
		fireEvent.click(day(9));
		expect(onValueChange).not.toHaveBeenCalled();
		expect(day(10)).not.toHaveAttribute("aria-disabled");
		expect(screen.getByRole("button", { name: "이전 달" })).toBeDisabled();
	});

	it("selectableRange=until-today 면 내일부터 막고 다음 달로 넘어가지 않는다", () => {
		render(<DatePicker variant="calendar" max="today" onValueChange={vi.fn()} />);
		open();

		expect(day(12)).not.toHaveAttribute("aria-disabled");
		expect(day(13)).toHaveAttribute("aria-disabled", "true");
		expect(screen.getByRole("button", { name: "다음 달" })).toBeDisabled();
	});

	it('max="today" 는 selectableRange=until-today 와 같다 (#1167)', () => {
		render(<DatePicker variant="calendar" max="today" onValueChange={vi.fn()} />);
		open();

		expect(day(12)).not.toHaveAttribute("aria-disabled");
		expect(day(13)).toHaveAttribute("aria-disabled", "true");
		expect(screen.getByRole("button", { name: "다음 달" })).toBeDisabled();
		expect(screen.getByText("오늘까지 선택 가능")).toBeInTheDocument();
	});

	it("isDateDisabled 가 막은 날은 고를 수 없다 (#1167)", () => {
		const onValueChange = vi.fn();
		render(
			<DatePicker
				variant="calendar"
				isDateDisabled={(d) => d === "2026-10-14"}
				onValueChange={onValueChange}
			/>,
		);
		open();

		expect(day(14)).toHaveAttribute("aria-disabled", "true");
		fireEvent.click(day(14));
		expect(onValueChange).not.toHaveBeenCalled();
		fireEvent.click(day(15));
		expect(onValueChange).toHaveBeenCalledWith("2026-10-15");
	});

	it("넘김 버튼으로 달을 바꿔도 포커스는 버튼에 남는다", () => {
		render(<DatePicker variant="calendar" value="2026-10-12" onValueChange={vi.fn()} />);
		open();

		const next = screen.getByRole("button", { name: "다음 달" });
		next.focus();
		act(() => fireEvent.click(next));
		expect(screen.getByText("2026년 11월")).toBeInTheDocument();
		expect(next).toHaveFocus();
	});

	it("Field 안에서는 라벨이 칸을 가리키고, 칸의 이름은 라벨 + 값이다", () => {
		render(
			<Field name="start" label="시작일" error="날짜를 고르세요">
				<DatePicker variant="calendar" value="2026-10-12" onValueChange={vi.fn()} />
			</Field>,
		);

		const trigger = screen.getByRole("button", { name: "시작일 2026년 10월 12일 (월)" });
		expect(screen.getByText("시작일").closest("label")).toHaveAttribute("for", trigger.id);
		expect(trigger).toHaveAttribute("aria-invalid", "true");
	});

	it("disabled 면 열리지 않는다", () => {
		render(<DatePicker variant="calendar" disabled onValueChange={vi.fn()} />);

		const trigger = screen.getByRole("button", { name: "날짜 선택" });
		expect(trigger).toBeDisabled();
		fireEvent.click(trigger);
		expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
	});

	it("mode=year-month 면 고를 날이 없어 드롭다운으로 그린다", () => {
		render(<DateFields variant="calendar" mode="year-month" onValueChange={vi.fn()} />);

		expect(screen.getAllByRole("combobox")).toHaveLength(2);
	});

	it("영어 로캘에서는 영어 날짜와 문구를 쓴다", () => {
		render(
			<LocaleProvider locale="en">
				<DatePicker variant="calendar" value="2026-10-12" onValueChange={vi.fn()} />
			</LocaleProvider>,
		);

		expect(screen.getByText("Mon, Oct 12, 2026")).toBeInTheDocument();
		open();
		expect(screen.getByText("October 2026")).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Previous month" })).toBeInTheDocument();
	});
});

// ── 뮤테이션 테스트(`pnpm test:mutation`)에서 살아남은 분기 ──────────────────────
// 오늘은 2026-09-15 로 고정한다(드롭다운) / 2026-10-12 (달력, 위 describe 와 같은 날).

/** n 번째 드롭다운을 열어 옵션 글자를 읽고 닫는다. */
const optionsOf = (index: number) => {
	const trigger = screen.getAllByRole("combobox")[index] as HTMLElement;
	fireEvent.click(trigger);
	const labels = screen.queryAllByRole("option").map((o) => o.textContent);
	fireEvent.keyDown(trigger, { key: "Escape" });
	return labels;
};
const pick = (index: number, label: string) => {
	fireEvent.click(screen.getAllByRole("combobox")[index] as HTMLElement);
	fireEvent.click(screen.getByRole("option", { name: label }));
};

describe("DatePicker 범위 분기", () => {
	beforeEach(() => {
		vi.useFakeTimers({ toFake: ["Date"] });
		vi.setSystemTime(new Date(2026, 8, 15, 9, 0));
	});
	afterEach(() => vi.useRealTimers());

	it("ends the year list at today + 10 by default and at today for until-today", () => {
		const { rerender } = render(<DatePicker min="2020-01-01" onValueChange={vi.fn()} />);
		expect(optionsOf(0).at(-1)).toBe("2036");
		rerender(<DatePicker min="2020-01-01" max="today" onValueChange={vi.fn()} />);
		expect(optionsOf(0).at(-1)).toBe("2026");
	});

	it("starts the month list at minDate's month only in minDate's year", () => {
		const { rerender } = render(
			<DatePicker value="2020-07-01" min="2020-06-15" onValueChange={vi.fn()} />,
		);
		expect(optionsOf(1)[0]).toBe("06");
		expect(optionsOf(1)).toHaveLength(7);
		rerender(<DatePicker value="2021-07-01" min="2020-06-15" onValueChange={vi.fn()} />);
		expect(optionsOf(1)).toHaveLength(12);
	});

	it("ends the month list at this month only for until-today in this year", () => {
		const { rerender } = render(
			<DatePicker value="2026-03-01" max="today" onValueChange={vi.fn()} />,
		);
		expect(optionsOf(1).at(-1)).toBe("09");
		rerender(<DatePicker value="2025-03-01" max="today" onValueChange={vi.fn()} />);
		expect(optionsOf(1).at(-1)).toBe("12");
		rerender(<DatePicker value="2026-03-01" onValueChange={vi.fn()} />);
		expect(optionsOf(1).at(-1)).toBe("12");
	});

	it("narrows the day list only in minDate's month and in this month for until-today", () => {
		const { rerender } = render(
			<DatePicker value="2020-06-20" min="2020-06-15" onValueChange={vi.fn()} />,
		);
		expect(optionsOf(2)[0]).toBe("15");
		rerender(<DatePicker value="2020-07-20" min="2020-06-15" onValueChange={vi.fn()} />);
		expect(optionsOf(2)[0]).toBe("01");
		rerender(<DatePicker value="2021-06-20" min="2020-06-15" onValueChange={vi.fn()} />);
		expect(optionsOf(2)[0]).toBe("01");

		rerender(<DatePicker value="2026-09-01" max="today" onValueChange={vi.fn()} />);
		expect(optionsOf(2).at(-1)).toBe("15");
		rerender(<DatePicker value="2026-08-01" max="today" onValueChange={vi.fn()} />);
		expect(optionsOf(2).at(-1)).toBe("31");
		rerender(<DatePicker value="2026-09-01" onValueChange={vi.fn()} />);
		expect(optionsOf(2).at(-1)).toBe("30");
	});

	it("keeps a month and a day whose window is exactly one day", () => {
		// minDate 와 오늘이 같은 날 - 고를 수 있는 날이 하나뿐이어도 비우면 안 된다
		const onValueChange = vi.fn();
		render(
			<DatePicker value="2026-08-10" min="2026-09-15" max="today" onValueChange={onValueChange} />,
		);
		expect(optionsOf(1)).toEqual(["09"]);
		pick(1, "09");
		expect(onValueChange).toHaveBeenCalledWith("2026-09-15");
	});

	it("emits a one-day month in year-month mode", () => {
		const onValueChange = vi.fn();
		render(
			<DateFields
				mode="year-month"
				value="2026-08"
				min="2026-09-15"
				max="today"
				onValueChange={onValueChange}
			/>,
		);
		pick(1, "09");
		expect(onValueChange).toHaveBeenCalledWith("2026-09");
	});

	it("emits nothing when a year change lands before minDate", () => {
		// 2026 으로 바꾸면 월은 오늘(9월)로 당겨지지만 minDate 는 12월 - 일 범위만으로는 못 거른다
		const onValueChange = vi.fn();
		render(
			<DatePicker value="2025-12-10" min="2026-12-01" max="today" onValueChange={onValueChange} />,
		);
		pick(0, "2026");
		expect(onValueChange).not.toHaveBeenCalled();
	});

	it("keeps the month on a year change outside minDate's year and below until-today's year", () => {
		const onValueChange = vi.fn();
		const { rerender } = render(
			<DatePicker value="2030-03-10" min="2020-06-15" onValueChange={onValueChange} />,
		);
		pick(0, "2021");
		expect(onValueChange).toHaveBeenLastCalledWith("2021-03-10");

		rerender(<DatePicker value="2025-11-10" max="today" onValueChange={onValueChange} />);
		pick(0, "2024");
		expect(onValueChange).toHaveBeenLastCalledWith("2024-11-10");
	});

	it("keeps the chosen day when the month changes", () => {
		const onValueChange = vi.fn();
		render(<DatePicker value="2024-05-20" onValueChange={onValueChange} />);
		pick(1, "06");
		expect(onValueChange).toHaveBeenCalledWith("2024-06-20");
	});

	it("marks the group invalid only inside an invalid Field", () => {
		const { rerender } = render(<DatePicker onValueChange={vi.fn()} />);
		expect(screen.getByRole("group")).not.toHaveAttribute("aria-invalid");
		rerender(
			<Field name="d" label="날짜" error="필수">
				<DatePicker onValueChange={vi.fn()} />
			</Field>,
		);
		expect(screen.getByRole("group")).toHaveAttribute("aria-invalid", "true");
	});
});

describe("DatePicker variant=calendar 분기", () => {
	beforeEach(() => {
		vi.useFakeTimers({ toFake: ["Date"] });
		vi.setSystemTime(new Date(2026, 9, 12, 9, 0));
	});
	afterEach(() => vi.useRealTimers());

	const title = () => document.querySelector(".date_calendar_title")?.textContent;
	const focusedDay = () => grid().querySelector('button[tabindex="0"]')?.textContent;

	it("starts closed, names the dialog, and links label, value and constraint", () => {
		const { rerender } = render(<DatePicker variant="calendar" onValueChange={vi.fn()} />);
		expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
		const trigger = () => screen.getAllByRole("button")[0] as HTMLElement;
		const valueSpan = () => trigger().querySelector("span") as HTMLElement;
		// 라벨 없으면 값 칸 하나만 가리킨다
		expect(trigger()).toHaveAttribute("aria-labelledby", valueSpan().id);
		expect(trigger()).not.toHaveAttribute("aria-describedby");
		expect(trigger()).not.toHaveAttribute("aria-invalid");
		expect(document.querySelector(".date_picker_label")).toBeNull();
		expect(document.querySelector(".date_picker_sr_only")).toBeNull();
		open();
		expect(screen.getByRole("dialog", { name: "달력" })).toBeInTheDocument();

		rerender(
			<DatePicker variant="calendar" label="시작일" min="2026-10-01" onValueChange={vi.fn()} />,
		);
		expect(screen.getByRole("dialog", { name: "시작일" })).toBeInTheDocument();
		const constraint = document.querySelector(".date_picker_sr_only") as HTMLElement;
		expect(constraint).toHaveTextContent("최소 날짜: 2026년 10월 1일");
		expect(trigger()).toHaveAttribute("aria-describedby", constraint.id);
		expect(document.querySelector(".date_picker_label")).toHaveTextContent("시작일");
	});

	it("joins the Field description and the constraint", () => {
		render(
			<Field name="d" label="날짜" supportingText="도움말">
				<DatePicker variant="calendar" min="2026-10-01" onValueChange={vi.fn()} />
			</Field>,
		);
		const trigger = screen.getAllByRole("button")[0] as HTMLElement;
		expect(trigger.getAttribute("aria-describedby")?.split(" ")).toHaveLength(2);
	});

	it("treats a value without a day as no selection", () => {
		render(<DatePicker variant="calendar" value="2026-10" onValueChange={vi.fn()} />);
		expect(screen.getByRole("button", { name: "날짜 선택" })).toBeInTheDocument();
	});

	it("lays out October 2026 from Thursday with 31 days and Sunday-first headers", () => {
		render(<DatePicker variant="calendar" value="2026-10-12" onValueChange={vi.fn()} />);
		open();
		const headers = Array.from(grid().querySelectorAll("th"), (th) => th.getAttribute("abbr"));
		expect(headers.slice(0, 2)).toEqual(["일요일", "월요일"]);
		const rows = Array.from(grid().querySelectorAll("tbody tr"), (tr) =>
			Array.from(tr.querySelectorAll("td"), (td) => td.textContent),
		);
		expect(rows).toHaveLength(6);
		expect(rows[0]).toEqual(["", "", "", "", "1", "2", "3"]);
		expect(rows[4]).toEqual(["25", "26", "27", "28", "29", "30", "31"]);
		expect(rows[5]?.every((c) => c === "")).toBe(true);
		expect(day(13)).toHaveAttribute("tabindex", "-1");
	});

	it("moves left, up, to the week ends and by month or year with PageUp", () => {
		render(<DatePicker variant="calendar" value="2026-10-13" onValueChange={vi.fn()} />);
		open();
		fireEvent.keyDown(day(13), { key: "Home" });
		expect(focusedDay()).toBe("11");
		fireEvent.keyDown(day(11), { key: "ArrowRight" });
		fireEvent.keyDown(day(12), { key: "ArrowRight" });
		fireEvent.keyDown(day(13), { key: "End" });
		expect(focusedDay()).toBe("17");
		fireEvent.keyDown(day(17), { key: "ArrowLeft" });
		expect(focusedDay()).toBe("16");
		fireEvent.keyDown(day(16), { key: "ArrowUp" });
		expect(focusedDay()).toBe("9");

		fireEvent.keyDown(day(9), { key: "PageUp" });
		expect(title()).toBe("2026년 9월");
		const sep9 = within(grid()).getByRole("button", { name: /9월 9일/ });
		fireEvent.keyDown(sep9, { key: "PageUp", shiftKey: true });
		expect(title()).toBe("2025년 9월");
	});

	it("prevents the default action only for navigation keys", () => {
		render(<DatePicker variant="calendar" value="2026-10-12" onValueChange={vi.fn()} />);
		open();
		expect(fireEvent.keyDown(day(12), { key: "a" })).toBe(true);
		expect(fireEvent.keyDown(day(12), { key: "ArrowRight" })).toBe(false);
	});

	it("goes back a month from the previous button, which is enabled without a lower bound", () => {
		render(<DatePicker variant="calendar" value="2026-10-12" onValueChange={vi.fn()} />);
		open();
		const prev = screen.getByRole("button", { name: "이전 달" });
		expect(prev).toBeEnabled();
		fireEvent.click(prev);
		expect(title()).toBe("2026년 9월");
	});

	it("keeps focus on the nav button after an earlier keyboard move", () => {
		render(<DatePicker variant="calendar" value="2026-10-12" onValueChange={vi.fn()} />);
		open();
		fireEvent.keyDown(day(12), { key: "ArrowRight" });
		const next = screen.getByRole("button", { name: "다음 달" });
		next.focus();
		act(() => fireEvent.click(next));
		expect(next).toHaveFocus();
	});

	it("moves the focus marker to a clicked day even when it cannot be picked", () => {
		const onValueChange = vi.fn();
		render(
			<DatePicker
				variant="calendar"
				value="2026-10-12"
				isDateDisabled={(iso) => iso === "2026-10-09"}
				onValueChange={onValueChange}
			/>,
		);
		open();
		fireEvent.click(day(9));
		expect(onValueChange).not.toHaveBeenCalled();
		expect(day(9)).toHaveAttribute("tabindex", "0");
	});

	it("draws days blocked by isDateDisabled differently from days outside min", () => {
		render(
			<DatePicker
				variant="calendar"
				min="2026-10-10"
				value="2026-10-12"
				isDateDisabled={(iso) => iso === "2026-10-17"}
				onValueChange={vi.fn()}
			/>,
		);
		open();
		// 9일은 범위 밖, 17일은 범위 안에서 막은 날 - 둘 다 못 누르지만 막은 날만 취소선 표시가 붙는다
		expect(day(9)).toHaveAttribute("aria-disabled", "true");
		expect(day(9)).not.toHaveClass("date_calendar_day_blocked");
		expect(day(17)).toHaveAttribute("aria-disabled", "true");
		expect(day(17)).toHaveClass("date_calendar_day_blocked");
	});

	it("starts on the selected day inside the bounding months and clamps outside ones", () => {
		const { unmount } = render(
			<DatePicker variant="calendar" min="2026-10-10" value="2026-10-12" onValueChange={vi.fn()} />,
		);
		open();
		expect(focusedDay()).toBe("12");
		unmount();

		const second = render(
			<DatePicker variant="calendar" max="today" value="2026-10-05" onValueChange={vi.fn()} />,
		);
		open();
		expect(focusedDay()).toBe("5");
		second.unmount();

		const third = render(
			<DatePicker variant="calendar" min="2026-10-10" value="2026-08-01" onValueChange={vi.fn()} />,
		);
		open();
		// 범위 앞의 값은 고를 수 있는 첫날(min)로 붙인다 - DateCalendar 단독과 같다
		expect(title()).toBe("2026년 10월");
		expect(focusedDay()).toBe("10");
		third.unmount();

		render(
			<DatePicker variant="calendar" max="today" value="2026-12-01" onValueChange={vi.fn()} />,
		);
		open();
		// 범위 뒤의 값은 고를 수 있는 마지막 날(오늘)로 붙인다
		expect(title()).toBe("2026년 10월");
		expect(focusedDay()).toBe("12");
	});
});

describe("DatePicker min · max · isDateDisabled (#1167)", () => {
	beforeEach(() => {
		vi.useFakeTimers({ toFake: ["Date"] });
		vi.setSystemTime(new Date(2026, 8, 15));
	});
	afterEach(() => vi.useRealTimers());

	const openList = (index: number) => fireEvent.click(screen.getAllByRole("combobox")[index]!);
	const optionTexts = () => screen.getAllByRole("option").map((o) => o.textContent);

	it("min · max 가 연 목록의 처음과 끝이 된다", () => {
		render(<DatePicker min="2020-03-10" max="2022-11-20" onValueChange={vi.fn()} />);
		openList(0);
		expect(optionTexts()).toEqual(["2020", "2021", "2022"]);
	});

	it("경계 달에서는 월 · 일도 좁힌다", () => {
		const picker = (
			<DatePicker value="2022-11-01" min="2020-03-10" max="2022-11-20" onValueChange={vi.fn()} />
		);
		const { unmount } = render(picker);
		openList(1);
		expect(optionTexts().at(-1)).toBe("11");
		unmount();
		render(picker);
		openList(2);
		expect(optionTexts().at(-1)).toBe("20");
	});

	it("연도를 바꾸면 일이 min 안으로 들어온다 - minDate 와 같다", () => {
		const onValueChange = vi.fn();
		render(<DatePicker value="2030-01-01" min="2020-06-15" onValueChange={onValueChange} />);
		openList(0);
		fireEvent.click(screen.getByText("2020"));
		expect(onValueChange).toHaveBeenCalledWith("2020-06-15");
	});

	it('max="today" 면 오늘 뒤를 내보내지 않는다', () => {
		const onValueChange = vi.fn();
		render(<DatePicker value="2025-12-31" max="today" onValueChange={onValueChange} />);
		openList(0);
		expect(optionTexts().at(-1)).toBe("2026");
		fireEvent.click(screen.getByText("2026"));
		expect(onValueChange).toHaveBeenCalledWith("2026-09-15");
	});

	it("max 를 스크린리더에 알린다", () => {
		render(<DatePicker max="2030-12-31" onValueChange={vi.fn()} />);
		expect(screen.getByText("최대 날짜: 2030년 12월 31일")).toBeInTheDocument();
	});

	it("isDateDisabled 가 막은 날은 일 목록에서 빠지고, 다 막힌 달은 월 목록에서 빠진다", () => {
		// 2026년 2월 전체와 3월 1일을 막는다
		const blocked = (d: string) => d.startsWith("2026-02") || d === "2026-03-01";
		const picker = (
			<DatePicker value="2026-03-02" isDateDisabled={blocked} onValueChange={vi.fn()} />
		);
		const { unmount } = render(picker);
		openList(1);
		expect(optionTexts()).not.toContain("02");
		unmount();
		render(picker);
		openList(2);
		expect(optionTexts()[0]).toBe("02");
	});

	it("달을 옮겨 예전 일이 막혔으면 그 뒤의 가장 가까운 날을 내보낸다", () => {
		const onValueChange = vi.fn();
		render(
			<DatePicker
				value="2026-03-05"
				isDateDisabled={(d) => d === "2026-04-05" || d === "2026-04-06"}
				onValueChange={onValueChange}
			/>,
		);
		openList(1);
		fireEvent.click(screen.getByText("04"));
		expect(onValueChange).toHaveBeenCalledWith("2026-04-07");
	});
});

// value 를 주지 않으면 내부 상태로 동작한다. value={undefined} 는 지금처럼 "제어형 · 빈 값" 이다 (#1225)
describe("DatePicker uncontrolled", () => {
	const triggers = () => screen.getAllByRole("combobox");

	it("starts from defaultValue and keeps what the user picks", () => {
		render(<DatePicker defaultValue="2026-01-02" />);
		expect(triggers().map((t) => t.textContent)).toEqual(
			expect.arrayContaining([expect.stringContaining("2026")]),
		);
		fireEvent.click(triggers()[2]!);
		fireEvent.click(screen.getByRole("option", { name: "15" }));
		expect(triggers()[2]).toHaveTextContent("15");
	});

	it("stays controlled when value is passed as undefined", () => {
		const onValueChange = vi.fn();
		render(<DatePicker value={undefined} onValueChange={onValueChange} variant="calendar" />);
		expect(screen.queryByText(/2026-/)).toBeNull();
		expect(onValueChange).not.toHaveBeenCalled();
	});

	it("returns to defaultValue when the form resets", async () => {
		const { container } = render(
			<form>
				<DatePicker defaultValue="2026-01-02" />
			</form>,
		);
		fireEvent.click(triggers()[2]!);
		fireEvent.click(screen.getByRole("option", { name: "15" }));
		(container.querySelector("form") as HTMLFormElement).reset();
		await waitFor(() => expect(triggers()[2]).toHaveTextContent("02"));
	});
});
