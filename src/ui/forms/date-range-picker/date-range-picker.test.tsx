import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Field } from "../field";
import { DateRangePicker } from "./index";

// DatePicker 는 Dropdown 3개(연·월·일)를 그린다. 두 벌이니 버튼 6개.
const triggers = () => screen.getAllByRole("combobox");
const pick = (index: number, label: string) => {
	fireEvent.click(triggers()[index]!);
	fireEvent.click(screen.getByRole("option", { name: label }));
};

describe("DateRangePicker", () => {
	it("renders a start and an end picker", () => {
		render(<DateRangePicker value={{ start: "2026-05-01" }} onValueChange={vi.fn()} />);

		expect(screen.getByText("시작일")).toBeInTheDocument();
		expect(screen.getByText("종료일")).toBeInTheDocument();
		expect(triggers()).toHaveLength(6);
	});

	it("locks the end picker until a start is chosen", () => {
		// 순서가 뒤집힌 입력을 애초에 막는다.
		const { rerender } = render(<DateRangePicker onValueChange={vi.fn()} />);
		// 종료일 쪽 세 개(index 3~5)가 잠긴다.
		expect(triggers()[3]).toBeDisabled();

		rerender(<DateRangePicker value={{ start: "2026-05-01" }} onValueChange={vi.fn()} />);
		expect(triggers()[3]).not.toBeDisabled();
	});

	it("min · max · isDateDisabled 를 두 칸 모두에 건다 (#1167)", () => {
		render(
			<DateRangePicker
				value={{ start: "2024-05-10" }}
				min="2023-01-01"
				max="2025-12-31"
				isDateDisabled={(d) => d === "2024-05-11"}
				onValueChange={vi.fn()}
			/>,
		);
		const years = (index: number) => {
			fireEvent.click(triggers()[index]!);
			const list = screen.getAllByRole("option").map((o) => o.textContent);
			fireEvent.click(triggers()[index]!);
			return list;
		};
		expect(years(0)).toEqual(["2023", "2024", "2025"]);
		// 종료일은 시작일이 하한
		expect(years(3)).toEqual(["2024", "2025"]);
	});

	it("keeps dates before the start out of the end options", () => {
		// 거꾸로 된 범위는 목록에 아예 없어야 한다.
		render(<DateRangePicker value={{ start: "2026-05-10" }} onValueChange={vi.fn()} />);

		// 종료일의 연 목록을 열면 2026 이 첫 항목이다 (그 이전 연도가 없다).
		fireEvent.click(triggers()[3]!);
		const years = screen.getAllByRole("option").map((o) => o.textContent);
		expect(years[0]).toBe("2026");
	});

	it("clears only the end, or both dates when the start is cleared (#965)", () => {
		const onValueChange = vi.fn();
		render(
			<DateRangePicker
				clearable
				value={{ start: "2026-11-03", end: "2026-11-05" }}
				onValueChange={onValueChange}
			/>,
		);
		const [clearStart, clearEnd] = screen.getAllByRole("button", { name: "날짜 지우기" });
		fireEvent.click(clearEnd as HTMLElement);
		expect(onValueChange).toHaveBeenLastCalledWith({ start: "2026-11-03", end: undefined });
		fireEvent.click(clearStart as HTMLElement);
		expect(onValueChange).toHaveBeenLastCalledWith({ start: undefined, end: undefined });
	});

	it("clears the end date when the start moves past it", () => {
		// 시작일로 맞춰 버리면 사용자가 고르지 않은 날짜가 그대로 조회·저장된다.
		const onValueChange = vi.fn();
		render(
			<DateRangePicker
				value={{ start: "2026-05-01", end: "2026-05-10" }}
				onValueChange={onValueChange}
			/>,
		);

		// 시작일의 월을 6월로 → 2026-06-01 > 2026-05-10
		pick(1, "06");

		expect(onValueChange).toHaveBeenCalledWith({ start: "2026-06-01", end: undefined });
	});

	it("keeps the end date when it is still after the start", () => {
		const onValueChange = vi.fn();
		render(
			<DateRangePicker
				value={{ start: "2026-05-01", end: "2026-08-10" }}
				onValueChange={onValueChange}
			/>,
		);

		pick(1, "06");

		expect(onValueChange).toHaveBeenCalledWith({ start: "2026-06-01", end: "2026-08-10" });
	});

	it("reports the end date without touching the start", () => {
		// 종료일의 일 목록은 연·월이 정해진 뒤에 열린다 (DatePicker 규약) - 값을 준 상태에서 고른다.
		const onValueChange = vi.fn();
		render(
			<DateRangePicker
				value={{ start: "2026-05-01", end: "2026-05-01" }}
				onValueChange={onValueChange}
			/>,
		);

		pick(5, "20");

		expect(onValueChange).toHaveBeenCalledWith({ start: "2026-05-01", end: "2026-05-20" });
	});

	it("nests the two pickers in an outer group", () => {
		// 바깥 그룹 하나 + 안쪽 DatePicker 둘. 구분자("~")는 두지 않는다 - 라벨이 이미 어느
		// 쪽인지 말하고, 좁은 칸에서 줄바꿈되면 구분자만 어중간한 자리에 남는다.
		const { container } = render(<DateRangePicker onValueChange={vi.fn()} />);

		expect(screen.getAllByRole("group")).toHaveLength(3);
		expect(container.querySelector(".date_range_picker_separator")).toBeNull();
	});

	it("points aria-labelledby only at a label that exists", () => {
		// Field 밖에서는 이름 소유자가 없다. 없는 id 를 가리키면 보조기술이 존재하지 않는
		// 요소를 참조한다 (#556 의 aria-controls 와 같은 유형).
		const { container } = render(<DateRangePicker onValueChange={vi.fn()} />);

		const group = container.querySelector(".date_range_picker_fields");
		expect(group).not.toHaveAttribute("aria-labelledby");
	});

	it("takes its group name from a surrounding Field", () => {
		render(
			<Field name="period" label="조회 기간">
				<DateRangePicker onValueChange={vi.fn()} />
			</Field>,
		);

		expect(screen.getAllByRole("group")[0]).toHaveAccessibleName("조회 기간");
	});

	it("passes the Field's required state down through both date pickers", () => {
		render(
			<Field name="period" label="표시 기간" required>
				<DateRangePicker onValueChange={vi.fn()} />
			</Field>,
		);

		const controls = screen.getAllByRole("combobox");
		expect(controls.length).toBeGreaterThan(0);
		for (const control of controls) {
			expect(control).toHaveAttribute("aria-required", "true");
		}
	});

	// ── 뮤테이션 테스트(`pnpm test:mutation`)에서 살아남은 분기 ──────────────────────

	it("keeps an end date equal to the new start", () => {
		const onValueChange = vi.fn();
		render(
			<DateRangePicker
				value={{ start: "2026-05-01", end: "2026-05-10" }}
				onValueChange={onValueChange}
			/>,
		);
		// 시작일의 일(index 2)을 10 으로 - 종료일과 같은 날이면 범위가 유효하다
		pick(2, "10");
		expect(onValueChange).toHaveBeenCalledWith({ start: "2026-05-10", end: "2026-05-10" });
	});

	it("marks required from the prop, invalid only inside an invalid Field, and full width by default", () => {
		const { container, rerender } = render(<DateRangePicker onValueChange={vi.fn()} />);
		expect(triggers()[0]).not.toHaveAttribute("aria-required");
		expect(container.querySelector(".date_range_picker_fields")).not.toHaveAttribute(
			"aria-invalid",
		);
		expect(container.firstChild).toHaveClass("date_range_picker_full_width");

		rerender(<DateRangePicker onValueChange={vi.fn()} required fullWidth={false} />);
		expect(triggers()[0]).toHaveAttribute("aria-required", "true");
		expect(container.firstChild).not.toHaveClass("date_range_picker_full_width");

		rerender(
			<Field name="r" label="기간" error="필수">
				<DateRangePicker onValueChange={vi.fn()} />
			</Field>,
		);
		const outer = container.querySelector(".date_range_picker_fields");
		expect(outer).toHaveAttribute("aria-invalid", "true");
	});

	it("says so when moving the start past the end clears the end date", () => {
		const onValueChange = vi.fn();
		const { rerender } = render(
			<DateRangePicker
				value={{ start: "2026-01-01", end: "2026-03-01" }}
				onValueChange={onValueChange}
				min="2026-01-01"
				max="2026-12-31"
			/>,
		);
		expect(screen.getByRole("status")).toHaveTextContent("");
		// 시작 월을 5월로 - 종료일(3월)보다 늦다
		pick(1, "05");
		expect(onValueChange).toHaveBeenLastCalledWith({ start: "2026-05-01", end: undefined });
		rerender(
			<DateRangePicker
				value={{ start: "2026-05-01" }}
				onValueChange={onValueChange}
				min="2026-01-01"
				max="2026-12-31"
			/>,
		);
		expect(screen.getByRole("status")).toHaveTextContent("종료일을 비웠어요");
		// 종료일이 다시 채워지면 안내를 거둔다
		rerender(
			<DateRangePicker
				value={{ start: "2026-05-01", end: "2026-05-20" }}
				onValueChange={onValueChange}
				min="2026-01-01"
				max="2026-12-31"
			/>,
		);
		expect(screen.getByRole("status")).toHaveTextContent("");
	});
});

// 같은 폼의 다른 입력과 높이를 맞추려면 크기를 받아야 한다 (#1223)
describe("DateRangePicker size", () => {
	it.each(["sm", "md", "lg"] as const)("passes %s to both date pickers", (size) => {
		const { container } = render(<DateRangePicker size={size} onValueChange={() => {}} />);
		expect(container.querySelectorAll(`.date_picker_size_${size}`)).toHaveLength(2);
	});
});

// value 를 주지 않으면 내부 상태로 동작한다 (#1225)
describe("DateRangePicker uncontrolled", () => {
	it("starts from defaultValue and keeps what the user picks", () => {
		render(<DateRangePicker defaultValue={{ start: "2026-01-02" }} />);
		// 시작일이 있으니 종료일 연 칸이 열린다
		expect(triggers()[3]).not.toBeDisabled();
		expect(triggers()[2]).toHaveTextContent("02");
		pick(2, "15");
		expect(triggers()[2]).toHaveTextContent("15");
	});

	it("returns to defaultValue when the form resets", async () => {
		const { container } = render(
			<form>
				<DateRangePicker defaultValue={{ start: "2026-01-02" }} />
			</form>,
		);
		pick(2, "15");
		(container.querySelector("form") as HTMLFormElement).reset();
		await waitFor(() => expect(triggers()[2]).toHaveTextContent("02"));
	});
});
