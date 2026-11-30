import { act, fireEvent, render, screen } from "@testing-library/react";
import { Star } from "lucide-react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Field } from "../field";
import { Dropdown } from "./index";

const options = [
	{ value: "1", label: "Option 1" },
	{ value: "2", label: "Option 2" },
	{ value: "3", label: "Option 3", disabled: true },
];

/**
 * 트리거. searchable 이면 열린 뒤 패널의 검색 입력도 `combobox` 라 둘이 잡히므로,
 * 항상 첫 번째(=트리거)를 고른다 - 트리거는 패널보다 앞에 있다.
 */
const trigger = () => screen.getAllByRole("combobox")[0]!;

describe("Dropdown", () => {
	it("renders the list outside the trigger's clipping ancestor", async () => {
		// 트리거 옆에 두면 `overflow: hidden` 인 조상(카드·표 래퍼)이 목록을 잘라내고 `z-index`
		// 로는 넘지 못한다 - 실측으로 카드 안에서 170px 목록 중 46px 만 보였다(#586).
		render(
			<div data-testid="card" style={{ overflow: "hidden" }}>
				<Dropdown options={options} placeholder="선택" />
			</div>,
		);

		fireEvent.click(screen.getByRole("combobox", { name: /선택/ }));

		const list = await screen.findByRole("listbox");
		expect(screen.getByTestId("card")).not.toContainElement(list);
		expect(document.body).toContainElement(list);
	});

	it("uses the trigger width as a floor, not a fixed width", async () => {
		// 트리거 폭을 `width` 로 못박으면 좁은 트리거에서 목록이 자기 옵션 라벨을 ellipsis 로
		// 접는다 - 48px 트리거에서 `02` 가 `0.` 로 보였다(#596). 실제 폭은 `max-content` 가
		// 정하므로 인라인은 하한(min-width)과 상한(max-width)만 준다.
		const rect = vi
			.spyOn(Element.prototype, "getBoundingClientRect")
			.mockReturnValue({ width: 48, height: 32, top: 10, left: 5 } as DOMRect);

		render(<Dropdown options={options} placeholder="선택" />);
		fireEvent.click(screen.getByRole("combobox", { name: /선택/ }));

		await screen.findByRole("listbox");
		const list = document.querySelector<HTMLElement>(".dropdown_list");
		if (!list) throw new Error("패널을 못 찾았다 - .dropdown_list 클래스가 바뀌었는지 보라");
		expect(list.style.minWidth).toBe("48px");
		expect(list.style.width).toBe("");
		// 상한은 남는다 - 트리거가 뷰포트보다 넓으면 패널이 그대로 넘친다.
		expect(list.style.maxWidth).not.toBe("");

		rect.mockRestore();
	});

	it("caps the width floor at the viewport so the ceiling still holds", async () => {
		// `min-width` 와 `max-width` 가 충돌하면 CSS 는 min 을 택한다(CSS2.1 §10.4). 트리거가
		// 뷰포트만큼 넓으면(풀폭 컨트롤) 캡 없이는 상한이 무력화돼 패널이 화면을 넘었다 -
		// 375px 화면에서 오른쪽으로 8px 삐져나갔다.
		const rect = vi
			.spyOn(Element.prototype, "getBoundingClientRect")
			.mockReturnValue({ width: window.innerWidth, height: 32, top: 10, left: 0 } as DOMRect);

		render(<Dropdown options={options} placeholder="선택" />);
		fireEvent.click(screen.getByRole("combobox", { name: /선택/ }));

		await screen.findByRole("listbox");
		const list = document.querySelector<HTMLElement>(".dropdown_list");
		if (!list) throw new Error("패널을 못 찾았다 - .dropdown_list 클래스가 바뀌었는지 보라");
		// 가용 폭 = 뷰포트 - 가장자리 여백(8px) 양쪽.
		expect(list.style.minWidth).toBe(`${window.innerWidth - 16}px`);
		expect(list.style.minWidth).toBe(list.style.maxWidth);

		rect.mockRestore();
	});

	it("renders with placeholder", () => {
		render(<Dropdown options={options} placeholder="Select an option" />);
		expect(screen.getByText("Select an option")).toBeInTheDocument();
	});

	it("renders label always visible", () => {
		const { container } = render(<Dropdown options={options} label="Choose" />);
		expect(screen.getByText("Choose")).toBeInTheDocument();
		expect(container.querySelector("label.dropdown_label")).toBeInTheDocument();
	});

	it("keeps label visible when open", () => {
		render(<Dropdown options={options} label="Choose" />);
		fireEvent.click(trigger());
		expect(screen.getByText("Choose")).toBeInTheDocument();
	});

	it("keeps label visible when value is selected", () => {
		render(<Dropdown options={options} label="Choose" value="1" />);
		expect(screen.getByText("Choose")).toBeInTheDocument();
	});

	it("opens dropdown on click", () => {
		render(<Dropdown options={options} />);
		const button = trigger();
		fireEvent.click(button);
		expect(screen.getByRole("listbox")).toBeInTheDocument();
	});

	it("rotates ChevronDown icon when open", () => {
		render(<Dropdown options={options} />);
		const button = trigger();
		const icon = button.querySelector(".dropdown_icon");

		// 닫힌 상태: rotation 없음
		expect(icon).not.toHaveClass("dropdown_icon_open");

		fireEvent.click(button);

		// 열린 상태: 180도 회전 클래스
		expect(button.querySelector(".dropdown_icon")).toHaveClass("dropdown_icon_open");
	});

	it("selects option on click", () => {
		const onChange = vi.fn();
		render(<Dropdown options={options} onValueChange={onChange} />);

		fireEvent.click(trigger());
		fireEvent.click(screen.getByText("Option 1"));

		expect(onChange).toHaveBeenCalledWith("1", options[0]);
	});

	it("shows selected value", () => {
		render(<Dropdown options={options} value="2" />);
		expect(screen.getByText("Option 2")).toBeInTheDocument();
	});

	it("does not select disabled option", () => {
		const onChange = vi.fn();
		render(<Dropdown options={options} onValueChange={onChange} />);

		fireEvent.click(trigger());
		fireEvent.click(screen.getByText("Option 3"));

		expect(onChange).not.toHaveBeenCalled();
	});

	it("closes on Escape key", () => {
		render(<Dropdown options={options} />);
		const button = trigger();

		fireEvent.click(button);
		expect(screen.getByRole("listbox")).toBeInTheDocument();

		fireEvent.keyDown(button, { key: "Escape" });
		expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
	});

	it("navigates with arrow keys", () => {
		render(<Dropdown options={options} />);
		const button = trigger();

		fireEvent.click(button);
		fireEvent.keyDown(button, { key: "ArrowDown" });

		const activeOption = document.querySelector(".is_active");
		expect(activeOption).toBeInTheDocument();
	});

	it("is disabled when disabled prop is true", () => {
		render(<Dropdown options={options} disabled />);
		expect(trigger()).toBeDisabled();
	});

	it("renders root with .dropdown class (block-level, fills parent width)", () => {
		render(<Dropdown options={options} />);
		const wrapper = trigger().closest(".dropdown");
		expect(wrapper).toHaveClass("dropdown");
	});

	it("opens on Space key when closed", () => {
		render(<Dropdown options={options} />);
		const button = trigger();

		fireEvent.keyDown(button, { key: " " });

		expect(screen.getByRole("listbox")).toBeInTheDocument();
	});

	it("commits active option on Enter key when open", () => {
		const onChange = vi.fn();
		render(<Dropdown options={options} onValueChange={onChange} />);
		const button = trigger();

		fireEvent.click(button);
		fireEvent.keyDown(button, { key: "Enter" });

		expect(onChange).toHaveBeenCalledWith("1", options[0]);
		expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
	});

	it("navigates to first non-disabled option with Home key", () => {
		render(<Dropdown options={options} />);
		const button = trigger();

		fireEvent.click(button);
		fireEvent.keyDown(button, { key: "Home" });

		const firstOption = screen.getByText("Option 1").closest("[role='option']");
		expect(firstOption).toHaveClass("is_active");
	});

	it("navigates to last non-disabled option with End key", () => {
		const allEnabled = [
			{ value: "1", label: "Option 1" },
			{ value: "2", label: "Option 2" },
			{ value: "3", label: "Option 3" },
		];
		render(<Dropdown options={allEnabled} />);
		const button = trigger();

		fireEvent.click(button);
		fireEvent.keyDown(button, { key: "End" });

		const lastOption = screen.getByText("Option 3").closest("[role='option']");
		expect(lastOption).toHaveClass("is_active");
	});

	it("skips disabled options when navigating with End key", () => {
		const endDisabled = [
			{ value: "1", label: "Opt 1" },
			{ value: "2", label: "Opt 2" },
			{ value: "3", label: "Opt 3", disabled: true },
		];
		render(<Dropdown options={endDisabled} />);
		const button = trigger();

		fireEvent.click(button);
		fireEvent.keyDown(button, { key: "End" });

		const secondOption = screen.getByText("Opt 2").closest("[role='option']");
		expect(secondOption).toHaveClass("is_active");
	});

	it("does not change active index on mouse enter over disabled option", () => {
		render(<Dropdown options={options} />);
		const button = trigger();

		fireEvent.click(button);

		const disabledOption = screen.getByText("Option 3").closest("[role='option']")!;
		fireEvent.mouseEnter(disabledOption);

		expect(screen.getByText("Option 1").closest("[role='option']")).toHaveClass("is_active");
		expect(disabledOption).not.toHaveClass("is_active");
	});

	// ── 신규 기능 테스트 ────────────────────────────────────────────────────────

	it("renders supportingText in option", () => {
		const withSub = [{ value: "1", label: "Option 1", supportingText: "Sub text" }];
		render(<Dropdown options={withSub} />);
		fireEvent.click(trigger());
		expect(screen.getByText("Sub text")).toBeInTheDocument();
	});

	it("renders leadingIcon in option", () => {
		const withIcon = [
			{ value: "1", label: "Option 1", leadingIcon: <Star data-testid="lead-icon" /> },
		];
		render(<Dropdown options={withIcon} />);
		fireEvent.click(trigger());
		expect(screen.getByTestId("lead-icon")).toBeInTheDocument();
	});

	it("renders showDivider between options", () => {
		const withDivider = [
			{ value: "1", label: "Option 1", showDivider: true },
			{ value: "2", label: "Option 2" },
		];
		render(<Dropdown options={withDivider} />);
		fireEvent.click(trigger());
		expect(document.querySelector(".dropdown_option_divider")).toBeInTheDocument();
	});

	it("renders custom trailingIcon instead of check", () => {
		const withTrail = [
			{ value: "1", label: "Option 1", trailingIcon: <Star data-testid="trail-icon" /> },
		];
		render(<Dropdown options={withTrail} value="1" />);
		fireEvent.click(trigger());
		expect(screen.getByTestId("trail-icon")).toBeInTheDocument();
	});

	// ── 추가 보강 테스트 ────────────────────────────────────────────────────────

	it("uses default placeholder when none is provided", () => {
		render(<Dropdown options={options} />);
		expect(screen.getByText("선택…")).toBeInTheDocument();
	});

	it("renders defaultValue in uncontrolled mode", () => {
		render(<Dropdown options={options} defaultValue="2" />);
		expect(screen.getByText("Option 2")).toBeInTheDocument();
	});

	it("updates value in uncontrolled mode after selection", () => {
		const onChange = vi.fn();
		render(<Dropdown options={options} defaultValue="1" onValueChange={onChange} />);
		// 선택값이 우선 표시
		expect(screen.getByText("Option 1")).toBeInTheDocument();

		fireEvent.click(trigger());
		fireEvent.click(screen.getByText("Option 2"));

		expect(onChange).toHaveBeenCalledWith("2", options[1]);
		// 비제어형이므로 내부 상태가 바뀌어 라벨이 갱신되어야 함
		expect(screen.getByText("Option 2")).toBeInTheDocument();
	});

	it("does not update internal value in controlled mode without prop change", () => {
		const onChange = vi.fn();
		render(<Dropdown options={options} value="1" onValueChange={onChange} />);
		fireEvent.click(trigger());
		fireEvent.click(screen.getByText("Option 2"));

		expect(onChange).toHaveBeenCalledWith("2", options[1]);
		// 제어형: value prop이 그대로 "1"이므로 표시도 그대로 Option 1
		expect(screen.getByText("Option 1")).toBeInTheDocument();
	});

	it("reflects new value when controlled prop changes", () => {
		const Wrapper = () => {
			const [val, setVal] = useState<string | null>("1");
			return (
				<>
					<Dropdown options={options} value={val} onValueChange={(v) => setVal(v)} />
					<button type="button" onClick={() => setVal("2")}>
						force
					</button>
				</>
			);
		};
		render(<Wrapper />);
		expect(screen.getByText("Option 1")).toBeInTheDocument();
		fireEvent.click(screen.getByRole("button", { name: "force" }));
		expect(screen.getByText("Option 2")).toBeInTheDocument();
	});

	it("navigates up with ArrowUp key (wraps to last enabled)", () => {
		const allEnabled = [
			{ value: "1", label: "Option 1" },
			{ value: "2", label: "Option 2" },
			{ value: "3", label: "Option 3" },
		];
		render(<Dropdown options={allEnabled} />);
		const button = trigger();

		fireEvent.click(button);
		// 열렸을 때 activeIndex가 0이므로 ArrowUp 시 마지막으로 wrap
		fireEvent.keyDown(button, { key: "ArrowUp" });

		const lastOption = screen.getByText("Option 3").closest("[role='option']");
		expect(lastOption).toHaveClass("is_active");
	});

	it("ArrowDown opens dropdown when closed", () => {
		render(<Dropdown options={options} />);
		const button = trigger();

		expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
		fireEvent.keyDown(button, { key: "ArrowDown" });
		expect(screen.getByRole("listbox")).toBeInTheDocument();
	});

	it("ArrowUp opens dropdown when closed", () => {
		render(<Dropdown options={options} />);
		const button = trigger();

		expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
		fireEvent.keyDown(button, { key: "ArrowUp" });
		expect(screen.getByRole("listbox")).toBeInTheDocument();
	});

	it("ArrowDown skips disabled options when navigating", () => {
		const middleDisabled = [
			{ value: "1", label: "Opt 1" },
			{ value: "2", label: "Opt 2", disabled: true },
			{ value: "3", label: "Opt 3" },
		];
		render(<Dropdown options={middleDisabled} />);
		const button = trigger();

		fireEvent.click(button);
		// 열린 직후 activeIndex는 첫 번째 enabled = 0
		fireEvent.keyDown(button, { key: "ArrowDown" });

		// 두 번째는 disabled - 세 번째로 점프
		const skipped = screen.getByText("Opt 3").closest("[role='option']");
		expect(skipped).toHaveClass("is_active");
	});

	it("closes when clicking outside", () => {
		render(
			<div>
				<Dropdown options={options} />
				<button type="button" data-testid="outside">
					outside
				</button>
			</div>,
		);
		fireEvent.click(screen.getByRole("combobox", { name: /선택/ }));
		expect(screen.getByRole("listbox")).toBeInTheDocument();

		fireEvent.mouseDown(screen.getByTestId("outside"));
		expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
	});

	it("does not close when clicking inside the wrapper", () => {
		render(<Dropdown options={options} />);
		const button = trigger();
		fireEvent.click(button);
		expect(screen.getByRole("listbox")).toBeInTheDocument();

		// 내부 옵션에 mousedown - 닫히지 않아야 함
		fireEvent.mouseDown(screen.getByText("Option 1"));
		expect(screen.getByRole("listbox")).toBeInTheDocument();
	});

	it("toggles open/closed on repeated button clicks", () => {
		render(<Dropdown options={options} />);
		const button = trigger();

		fireEvent.click(button);
		expect(screen.getByRole("listbox")).toBeInTheDocument();
		fireEvent.click(button);
		expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
	});

	it("does not respond to keydown when disabled", () => {
		render(<Dropdown options={options} disabled />);
		const button = trigger();

		fireEvent.keyDown(button, { key: "ArrowDown" });
		expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
	});

	it("does not open on click when disabled", () => {
		render(<Dropdown options={options} disabled />);
		fireEvent.click(trigger());
		expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
	});

	it("applies size class based on size prop", () => {
		const { container, rerender } = render(<Dropdown options={options} size="sm" />);
		expect(container.querySelector(".dropdown")).toHaveClass("dropdown_size_sm");

		rerender(<Dropdown options={options} size="lg" />);
		expect(container.querySelector(".dropdown")).toHaveClass("dropdown_size_lg");
	});

	it("uses md as default size", () => {
		const { container } = render(<Dropdown options={options} />);
		expect(container.querySelector(".dropdown")).toHaveClass("dropdown_size_md");
	});

	it("defaults to the outline variant", () => {
		const { container } = render(<Dropdown options={options} />);
		const root = container.querySelector(".dropdown");
		expect(root).toHaveClass("dropdown_variant_outline");
		expect(root).not.toHaveClass("dropdown_variant_filled");
	});

	it("applies variant class based on variant prop", () => {
		const { container, rerender } = render(<Dropdown options={options} variant="filled" />);
		expect(container.querySelector(".dropdown")).toHaveClass("dropdown_variant_filled");

		rerender(<Dropdown options={options} variant="outline" />);
		expect(container.querySelector(".dropdown")).toHaveClass("dropdown_variant_outline");
	});

	it("forwards className to root", () => {
		const { container } = render(<Dropdown options={options} className="my-extra" />);
		expect(container.querySelector(".dropdown")).toHaveClass("my-extra");
	});

	it("uses provided id for the control button", () => {
		render(<Dropdown options={options} id="my-dropdown" label="L" />);
		const button = trigger();
		expect(button).toHaveAttribute("id", "my-dropdown");

		const label = screen.getByText("L");
		expect(label).toHaveAttribute("for", "my-dropdown");
	});

	it("sets aria-haspopup, aria-expanded, aria-controls correctly", () => {
		render(<Dropdown options={options} id="dd-1" />);
		const button = trigger();
		expect(button).toHaveAttribute("aria-haspopup", "listbox");
		expect(button).toHaveAttribute("aria-expanded", "false");
		// 닫힌 상태에서는 listbox 가 unmount 라 aria-controls 를 달지 않는다 (dangling IDREF 방지)
		expect(button).not.toHaveAttribute("aria-controls");

		fireEvent.click(button);
		expect(button).toHaveAttribute("aria-expanded", "true");
		expect(button).toHaveAttribute("aria-controls", "dd-1_listbox");

		const listbox = screen.getByRole("listbox");
		expect(listbox).toHaveAttribute("id", "dd-1_listbox");
	});

	it.skip("sets aria-selected on the currently selected option", () => {
		render(<Dropdown options={options} value="2" />);
		fireEvent.click(trigger());

		const selected = screen.getByText("Option 2").closest("[role='option']");
		expect(selected).toHaveAttribute("aria-selected", "true");

		const other = screen.getByText("Option 1").closest("[role='option']");
		expect(other).toHaveAttribute("aria-selected", "false");
	});

	it("sets aria-disabled on disabled options", () => {
		render(<Dropdown options={options} />);
		fireEvent.click(trigger());

		const disabledOption = screen.getByText("Option 3").closest("[role='option']");
		expect(disabledOption).toHaveAttribute("aria-disabled", "true");

		const enabledOption = screen.getByText("Option 1").closest("[role='option']");
		expect(enabledOption).not.toHaveAttribute("aria-disabled");
	});

	it("does nothing on Enter when no enabled option is active", () => {
		// 모든 옵션 disabled - activeIndex가 결정되지 않을 수 있는 경계 케이스
		const allDisabled = [
			{ value: "1", label: "X", disabled: true },
			{ value: "2", label: "Y", disabled: true },
		];
		const onChange = vi.fn();
		render(<Dropdown options={allDisabled} onValueChange={onChange} />);
		const button = trigger();

		fireEvent.click(button);
		fireEvent.keyDown(button, { key: "Enter" });

		expect(onChange).not.toHaveBeenCalled();
	});

	it("calls onChange with null option when value not in options list", () => {
		const onChange = vi.fn();
		render(<Dropdown options={options} onValueChange={onChange} value="999" />);
		// value="999" 는 옵션에 없음 - placeholder가 보여야 함
		expect(screen.getByText("선택…")).toBeInTheDocument();
	});

	it("calls onValueChange (canonical) on select", () => {
		const onValueChange = vi.fn();
		render(<Dropdown options={options} onValueChange={onValueChange} />);
		fireEvent.click(trigger());
		fireEvent.click(screen.getByText("Option 1"));
		expect(onValueChange).toHaveBeenCalledWith("1", options[0]);
	});

	// ── searchable ──────────────────────────────────────────────────────────────

	it("renders a search input at the top of the panel when searchable", () => {
		render(<Dropdown options={options} searchable searchPlaceholder="Find…" />);
		fireEvent.click(trigger());
		expect(screen.getByPlaceholderText("Find…")).toBeInTheDocument();
	});

	it("does not render a search input when not searchable", () => {
		render(<Dropdown options={options} />);
		fireEvent.click(trigger());
		expect(screen.queryByPlaceholderText("검색…")).not.toBeInTheDocument();
	});

	it("filters options case- and whitespace-insensitively by label", () => {
		render(<Dropdown options={options} searchable />);
		fireEvent.click(trigger());
		fireEvent.change(screen.getByPlaceholderText("검색…"), { target: { value: "  OPTION2 " } });
		expect(screen.getByText("Option 2")).toBeInTheDocument();
		expect(screen.queryByText("Option 1")).not.toBeInTheDocument();
		expect(screen.queryByText("Option 3")).not.toBeInTheDocument();
	});

	it("shows emptyMessage when the filter yields no options", () => {
		render(<Dropdown options={options} searchable emptyMessage="No results" />);
		fireEvent.click(trigger());
		fireEvent.change(screen.getByPlaceholderText("검색…"), { target: { value: "zzz" } });
		expect(screen.getByText("No results")).toBeInTheDocument();
		expect(screen.queryByText("Option 1")).not.toBeInTheDocument();
	});

	it("filters while a Korean syllable is still being composed (IME)", () => {
		const imeOptions = [
			{ value: "seoul", label: "서울" },
			{ value: "busan", label: "부산" },
		];
		render(<Dropdown options={imeOptions} searchable />);
		fireEvent.click(trigger());
		const search = screen.getByPlaceholderText("검색…");

		// 조합 중에도 바로 걸러야 한다 - 초성 하나(`ㅂ`)는 조합이 끝나지 않는다
		fireEvent.compositionStart(search);
		fireEvent.change(search, { target: { value: "ㅂ" } });
		expect(screen.queryByText("서울")).not.toBeInTheDocument();
		expect(screen.getByText("부산")).toBeInTheDocument();

		// `서울` 을 치는 도중의 `성` (받침이 다음 글자의 초성)
		fireEvent.change(search, { target: { value: "성" } });
		expect(screen.getByText("서울")).toBeInTheDocument();
		expect(screen.queryByText("부산")).not.toBeInTheDocument();
	});

	it("keeps active option in range after the filter reduces the list", () => {
		const searchOptions = [
			{ value: "a", label: "Alpha" },
			{ value: "b", label: "Bravo" },
			{ value: "c", label: "Charlie" },
		];
		render(<Dropdown options={searchOptions} searchable />);
		fireEvent.click(trigger());
		const search = screen.getByPlaceholderText("검색…");

		fireEvent.keyDown(search, { key: "ArrowDown" }); // active -> Bravo
		fireEvent.keyDown(search, { key: "ArrowDown" }); // active -> Charlie (idx 2)

		fireEvent.change(search, { target: { value: "Bravo" } }); // 남는 옵션은 Bravo 뿐
		const bravo = screen.getByText("Bravo").closest("[role='option']");
		expect(bravo).toHaveClass("is_active");
	});

	it("selects active option with Enter from the search input (single)", () => {
		const onValueChange = vi.fn();
		render(<Dropdown options={options} searchable onValueChange={onValueChange} />);
		fireEvent.click(trigger());
		const search = screen.getByPlaceholderText("검색…");
		fireEvent.change(search, { target: { value: "Option 2" } });
		fireEvent.keyDown(search, { key: "Enter" });
		expect(onValueChange).toHaveBeenCalledWith("2", options[1]);
		expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
	});

	it("closes on Escape from the search input", () => {
		render(<Dropdown options={options} searchable />);
		fireEvent.click(trigger());
		const search = screen.getByPlaceholderText("검색…");
		expect(screen.getByRole("listbox")).toBeInTheDocument();
		fireEvent.keyDown(search, { key: "Escape" });
		expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
	});

	it("ignores Enter during IME composition, then selects on a normal Enter", () => {
		const onValueChange = vi.fn();
		render(<Dropdown options={options} searchable onValueChange={onValueChange} />);
		fireEvent.click(trigger());
		const search = screen.getByPlaceholderText("검색…");

		// 조합 중 Enter (한글 확정) - 선택/토글·닫기 발생하지 않아야 함
		fireEvent.keyDown(search, { key: "Enter", isComposing: true });
		expect(onValueChange).not.toHaveBeenCalled();
		expect(screen.getByRole("listbox")).toBeInTheDocument();

		// 조합이 끝난 뒤의 일반 Enter - 이제 활성 옵션 선택
		fireEvent.keyDown(search, { key: "Enter" });
		expect(onValueChange).toHaveBeenCalledWith("1", options[0]);
		expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
	});

	// ── multiple ──────────────────────────────────────────────────────────────

	it("toggles selection and keeps the list open in multiple mode", () => {
		const onValueChange = vi.fn();
		render(<Dropdown multiple options={options} onValueChange={onValueChange} />);
		fireEvent.click(trigger());

		fireEvent.click(screen.getByText("Option 1"));
		expect(onValueChange).toHaveBeenLastCalledWith(["1"], [options[0]]);
		expect(screen.getByRole("listbox")).toBeInTheDocument();

		fireEvent.click(screen.getByText("Option 2"));
		expect(onValueChange).toHaveBeenLastCalledWith(["1", "2"], [options[0], options[1]]);
		expect(screen.getByRole("listbox")).toBeInTheDocument();

		// 다시 클릭하면 토글 해제
		fireEvent.click(screen.getByText("Option 1"));
		expect(onValueChange).toHaveBeenLastCalledWith(["2"], [options[1]]);
	});

	it("shows N개 선택 summary in multiple mode", () => {
		render(<Dropdown multiple options={options} defaultValue={["1", "2"]} placeholder="선택" />);
		expect(screen.getByText("2개 선택")).toBeInTheDocument();
	});

	it("uses a custom selectedSummary in multiple mode", () => {
		render(
			<Dropdown
				multiple
				options={options}
				defaultValue={["1", "2"]}
				selectedSummary={(n) => `${n} selected`}
			/>,
		);
		expect(screen.getByText("2 selected")).toBeInTheDocument();
	});

	it("shows placeholder when nothing is selected in multiple mode", () => {
		render(<Dropdown multiple options={options} placeholder="항목 선택" />);
		expect(screen.getByText("항목 선택")).toBeInTheDocument();
	});

	it("renders a left check mark on selected options in multiple mode", () => {
		render(<Dropdown multiple options={options} defaultValue={["1"]} />);
		fireEvent.click(trigger());
		const opt1 = screen.getByText("Option 1").closest("[role='option']");
		expect(opt1?.querySelector(".dropdown_option_check svg")).toBeInTheDocument();
		const opt2 = screen.getByText("Option 2").closest("[role='option']");
		expect(opt2?.querySelector(".dropdown_option_check svg")).not.toBeInTheDocument();
	});

	it("sets aria-multiselectable on the listbox in multiple mode", () => {
		render(<Dropdown multiple options={options} />);
		fireEvent.click(trigger());
		expect(screen.getByRole("listbox")).toHaveAttribute("aria-multiselectable", "true");
	});

	it("does not set aria-multiselectable in single mode", () => {
		render(<Dropdown options={options} />);
		fireEvent.click(trigger());
		expect(screen.getByRole("listbox")).not.toHaveAttribute("aria-multiselectable");
	});

	it("toggles with Enter from the search input in multiple mode (stays open)", () => {
		const onValueChange = vi.fn();
		render(<Dropdown multiple searchable options={options} onValueChange={onValueChange} />);
		fireEvent.click(trigger());
		const search = screen.getByPlaceholderText("검색…");
		fireEvent.change(search, { target: { value: "Option 1" } });
		fireEvent.keyDown(search, { key: "Enter" });
		expect(onValueChange).toHaveBeenLastCalledWith(["1"], [options[0]]);
		expect(screen.getByRole("listbox")).toBeInTheDocument();
	});

	// ── searchable + multiple combined ──────────────────────────────────────────

	it("keeps the active filter after selecting in searchable + multiple mode", () => {
		const onValueChange = vi.fn();
		render(<Dropdown multiple searchable options={options} onValueChange={onValueChange} />);
		fireEvent.click(trigger());
		const search = screen.getByPlaceholderText("검색…");

		fireEvent.change(search, { target: { value: "Option 2" } });
		expect(screen.queryByText("Option 1")).not.toBeInTheDocument();

		fireEvent.click(screen.getByText("Option 2"));
		expect(onValueChange).toHaveBeenLastCalledWith(["2"], [options[1]]);

		// 리스트 유지 + 필터 유지 (Option 1 여전히 숨김)
		expect(screen.getByRole("listbox")).toBeInTheDocument();
		expect(screen.queryByText("Option 1")).not.toBeInTheDocument();
		expect(screen.getByText("Option 2")).toBeInTheDocument();
	});

	// ── 트리거 role 과 이름 (#632) ───────────────────────────────────────────────

	it("exposes the trigger as a combobox so required can be announced", () => {
		// `button` role 은 `aria-required` 를 지원하지 않아, Field 의 필수 여부가 보조기술에
		// 전혀 닿지 않았다 - 화면의 `*` 는 aria-hidden 이다.
		render(
			<Field name="role" label="권한" required>
				<Dropdown options={options} />
			</Field>,
		);

		const control = screen.getByRole("combobox", { name: /권한/ });
		expect(control).toHaveAttribute("aria-required", "true");
		expect(control).toHaveAttribute("aria-haspopup", "listbox");
	});

	it("does not claim required when the Field is optional", () => {
		render(
			<Field name="role" label="권한">
				<Dropdown options={options} />
			</Field>,
		);

		expect(trigger()).not.toHaveAttribute("aria-required");
	});

	it("announces required from the prop outside a Field", () => {
		render(<Dropdown options={options} label="권한" required />);

		expect(trigger()).toHaveAttribute("aria-required", "true");
	});

	it("lets an optional Field override the required prop", () => {
		// 문서가 못박은 우선순위는 "Field 가 이긴다" 다. OR 로 합치면 Field 가 optional 인데도
		// prop 이 true 면 화면엔 * 가 없는 채로 보조기술만 필수라고 읽는다.
		render(
			<Field name="role" label="권한">
				<Dropdown options={options} required />
			</Field>,
		);

		expect(trigger()).not.toHaveAttribute("aria-required");
	});

	it("names a label-less trigger by its value alone, as the button did", () => {
		// 라벨 없는 Dropdown 이 이름 없는 컨트롤이 되면 role 을 바꾼 것이 오히려 손해다.
		render(<Dropdown options={options} placeholder="상태" />);

		expect(screen.getByRole("combobox", { name: "상태" })).toBeInTheDocument();
	});

	it("names the trigger with its label and its current value", () => {
		// `combobox` 는 내용으로 이름이 붙지 않는다 - 값 span 을 직접 가리키지 않으면 무엇을
		// 골랐는지가 이름에서 통째로 빠진다(APG select-only combobox 는 라벨 + 값을 함께 읽는다).
		const { rerender } = render(
			<Dropdown options={options} label="권한" placeholder="선택하세요" />,
		);
		expect(screen.getByRole("combobox", { name: "권한 선택하세요" })).toBeInTheDocument();

		rerender(<Dropdown options={options} label="권한" placeholder="선택하세요" value="2" />);
		expect(screen.getByRole("combobox", { name: /권한/ })).toHaveAccessibleName(
			`권한 ${options[1]!.label}`,
		);
	});

	it("points at the active option while the list is open", () => {
		// 검색 모드가 아니면 포커스가 트리거에 남는다 - 활성 옵션을 트리거가 가리켜야 한다.
		render(<Dropdown options={options} label="권한" />);
		const control = trigger();
		fireEvent.click(control);
		fireEvent.keyDown(control, { key: "ArrowDown" });

		const activeId = control.getAttribute("aria-activedescendant");
		expect(activeId).toBeTruthy();
		expect(document.getElementById(activeId as string)).toHaveAttribute("role", "option");
	});

	it("marks the search input required too - that is where focus sits", () => {
		render(
			<Field name="role" label="권한" required>
				<Dropdown options={options} searchable />
			</Field>,
		);
		fireEvent.click(trigger());

		expect(screen.getByRole("combobox", { name: "검색…" })).toHaveAttribute(
			"aria-required",
			"true",
		);
	});

	it("exposes combobox a11y on the search input pointing at the active option", () => {
		render(<Dropdown options={options} searchable />);
		fireEvent.click(trigger());
		// 열린 searchable 패널에는 combobox 가 둘이다 - 트리거(닫기/열기)와 검색 입력.
		// 검색 규약(`aria-autocomplete`·`aria-activedescendant`)은 입력 쪽이 갖는다.
		const input = screen.getByRole("combobox", { name: "검색…" });
		expect(input).toHaveAttribute("aria-autocomplete", "list");
		expect(input).toHaveAttribute("aria-expanded", "true");
		const activeId = input.getAttribute("aria-activedescendant");
		expect(activeId).toBeTruthy();
		expect(document.getElementById(activeId as string)).toHaveAttribute("role", "option");
	});

	it("closes the listbox on Tab from the control (APG combobox)", () => {
		render(<Dropdown options={options} />);
		const control = trigger();
		fireEvent.click(control);
		expect(screen.getByRole("listbox")).toBeInTheDocument();

		fireEvent.keyDown(control, { key: "Tab" });
		expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
	});

	it("omits aria-controls while closed (no dangling IDREF)", () => {
		render(<Dropdown options={options} />);
		const control = trigger();
		expect(control).not.toHaveAttribute("aria-controls");

		fireEvent.click(control);
		expect(control).toHaveAttribute("aria-controls");
	});

	it("renders hidden input(s) for native form submission when name is given", () => {
		const { container, rerender } = render(
			<Dropdown options={options} name="fruit" value="1" onValueChange={() => {}} />,
		);
		const hidden = container.querySelector('input[type="hidden"][name="fruit"]');
		expect(hidden).toHaveValue("1");

		// multiple: 같은 name 의 hidden input 반복
		rerender(
			<Dropdown
				options={options}
				name="fruit"
				multiple
				value={["1", "2"]}
				onValueChange={() => {}}
			/>,
		);
		const hiddens = container.querySelectorAll('input[type="hidden"][name="fruit"]');
		expect(Array.from(hiddens).map((el) => (el as HTMLInputElement).value)).toEqual(["1", "2"]);
	});

	// ── 뮤테이션 테스트(`pnpm test:mutation`)에서 살아남은 분기 ──────────────────────

	const option = (name: string) => screen.getByRole("option", { name: new RegExp(name) });

	it("starts uncontrolled multiple mode from defaultValue", () => {
		render(<Dropdown multiple options={options} defaultValue={["1", "2"]} />);
		expect(trigger()).toHaveTextContent("2개 선택");
		fireEvent.click(trigger());
		expect(option("Option 1")).toHaveAttribute("aria-selected", "true");
		expect(option("Option 2")).toHaveAttribute("aria-selected", "true");
	});

	it("selects without any change handler in both modes", () => {
		const { unmount } = render(<Dropdown options={options} />);
		fireEvent.click(trigger());
		expect(() => fireEvent.click(option("Option 2"))).not.toThrow();
		expect(trigger()).toHaveTextContent("Option 2");
		unmount();

		render(<Dropdown multiple options={options} />);
		fireEvent.click(trigger());
		expect(() => fireEvent.click(option("Option 1"))).not.toThrow();
		expect(trigger()).toHaveTextContent("1개 선택");
	});

	it("reports the selected options alongside the values in multiple mode", () => {
		const onValueChange = vi.fn();
		render(<Dropdown multiple options={options} value={["2"]} onValueChange={onValueChange} />);
		fireEvent.click(trigger());
		fireEvent.click(option("Option 1"));
		expect(onValueChange).toHaveBeenCalledWith(["2", "1"], [options[1], options[0]]);
	});

	it("opens on the selected option, or the first enabled one when the selection is disabled", () => {
		const { unmount } = render(<Dropdown options={options} defaultValue="2" />);
		fireEvent.click(trigger());
		expect(option("Option 2")).toHaveClass("is_active");
		expect(option("Option 1")).not.toHaveClass("is_active");
		unmount();

		render(<Dropdown options={options} defaultValue="3" />);
		fireEvent.click(trigger());
		expect(option("Option 1")).toHaveClass("is_active");
	});

	it("filters on the very first keystroke and shows the typed text", () => {
		render(<Dropdown searchable options={options} />);
		fireEvent.click(trigger());
		const input = screen.getByPlaceholderText("검색…");
		fireEvent.change(input, { target: { value: "2" } });
		expect(input).toHaveValue("2");
		expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Option 2"]);
	});

	it("clears the search when the panel closes and reopens", () => {
		render(<Dropdown searchable options={options} />);
		fireEvent.click(trigger());
		fireEvent.change(screen.getByPlaceholderText("검색…"), { target: { value: "2" } });
		fireEvent.keyDown(screen.getByPlaceholderText("검색…"), { key: "Escape" });
		fireEvent.click(trigger());
		expect(screen.getByPlaceholderText("검색…")).toHaveValue("");
		expect(screen.getAllByRole("option")).toHaveLength(3);
	});

	it("moves focus into the search input only when searchable", () => {
		const { unmount } = render(<Dropdown searchable options={options} />);
		trigger().focus();
		fireEvent.click(trigger());
		expect(screen.getByPlaceholderText("검색…")).toHaveFocus();
		expect(trigger()).not.toHaveAttribute("aria-activedescendant");
		unmount();

		render(<Dropdown options={options} />);
		trigger().focus();
		fireEvent.click(trigger());
		expect(trigger()).toHaveFocus();
	});

	it("marks the value span as value or placeholder", () => {
		const { container, rerender } = render(<Dropdown options={options} placeholder="선택" />);
		expect(container.querySelector(".dropdown_placeholder")).toHaveTextContent("선택");
		expect(container.querySelector(".dropdown_value")).toBeNull();
		rerender(<Dropdown options={options} placeholder="선택" value="1" />);
		expect(container.querySelector(".dropdown_value")).toHaveTextContent("Option 1");
		expect(container.querySelector(".dropdown_placeholder")).toBeNull();
	});

	it("labels a label-less trigger with exactly its value span", () => {
		const { container } = render(<Dropdown options={options} />);
		const valueId = container.querySelector(".dropdown_placeholder")?.id;
		expect(trigger().getAttribute("aria-labelledby")).toBe(valueId);
	});

	it("points the trigger at the first option when it is active, and at nothing once closed", () => {
		render(<Dropdown options={options} />);
		fireEvent.click(trigger());
		expect(trigger().getAttribute("aria-activedescendant")).toBe(option("Option 1").id);
		fireEvent.keyDown(trigger(), { key: "Escape" });
		expect(trigger()).not.toHaveAttribute("aria-activedescendant");
	});

	it("marks the trigger invalid only inside an invalid Field and required only when asked", () => {
		const { rerender } = render(<Dropdown options={options} />);
		expect(trigger()).not.toHaveAttribute("aria-invalid");
		expect(trigger()).not.toHaveAttribute("aria-required");
		rerender(<Dropdown options={options} required />);
		expect(trigger()).toHaveAttribute("aria-required", "true");
		rerender(
			<Field name="f" label="과일" error="필수">
				<Dropdown options={options} />
			</Field>,
		);
		expect(trigger()).toHaveAttribute("aria-invalid", "true");
	});

	it("follows the mouse onto enabled options and keeps options out of the tab order", () => {
		render(<Dropdown options={options} />);
		fireEvent.click(trigger());
		fireEvent.mouseEnter(option("Option 2"));
		expect(option("Option 2")).toHaveClass("is_active");
		expect(option("Option 1")).toHaveAttribute("tabindex", "-1");
	});

	it("renders option extras only when given, and the check only on a single selection", () => {
		const { unmount } = render(<Dropdown options={options} value="1" />);
		fireEvent.click(trigger());
		expect(document.querySelector(".dropdown_option_icon")).toBeNull();
		expect(document.querySelector(".dropdown_option_supporting")).toBeNull();
		expect(document.querySelector(".dropdown_option_divider")).toBeNull();
		expect(option("Option 1").querySelector(".dropdown_option_trailing")).not.toBeNull();
		expect(option("Option 2").querySelector(".dropdown_option_trailing")).toBeNull();
		unmount();

		render(<Dropdown multiple options={options} value={["1"]} />);
		fireEvent.click(trigger());
		expect(option("Option 1").querySelector(".dropdown_option_trailing")).toBeNull();
	});

	// #985 - Field id 우선 · 구분선 · form.reset
	it("uses the Field id over a consumer id so the label points at it", () => {
		render(
			<Field label="상태" name="status">
				<Dropdown id="mine" options={options} />
			</Field>,
		);
		const label = screen.getByText("상태").closest("label") as HTMLLabelElement;
		expect(document.getElementById(label.htmlFor)).toBe(trigger());
	});

	it("does not put an hr inside the listbox", () => {
		render(
			<Dropdown
				options={[
					{ value: "1", label: "A", showDivider: true },
					{ value: "2", label: "B" },
				]}
			/>,
		);
		fireEvent.click(trigger());
		expect(screen.getByRole("listbox").querySelector("hr")).toBeNull();
	});

	it("returns to the default value on form.reset()", async () => {
		vi.useFakeTimers();
		const { container } = render(
			<form>
				<Dropdown name="s" options={options} defaultValue="1" />
			</form>,
		);
		fireEvent.click(trigger());
		fireEvent.click(screen.getByRole("option", { name: "Option 2" }));
		const hidden = container.querySelector('input[name="s"]') as HTMLInputElement;
		expect(hidden.value).toBe("2");
		(container.querySelector("form") as HTMLFormElement).reset();
		await act(async () => {
			vi.runAllTimers();
		});
		expect(hidden.value).toBe("1");
		vi.useRealTimers();
	});
});

describe("Dropdown typeahead", () => {
	const years = Array.from({ length: 77 }, (_, i) => {
		const y = String(1950 + i);
		return { value: y, label: y };
	});
	const activeLabel = () => {
		const trigger = screen.getByRole("combobox");
		const id = trigger.getAttribute("aria-activedescendant");
		return id ? document.getElementById(id)?.textContent : null;
	};

	it("jumps to the option whose label starts with the typed text, opening the list", () => {
		render(<Dropdown label="년" options={years} />);
		const trigger = screen.getByRole("combobox");
		for (const key of ["2", "0", "0", "0"]) fireEvent.keyDown(trigger, { key });
		expect(trigger).toHaveAttribute("aria-expanded", "true");
		expect(activeLabel()).toBe("2000");
	});

	it("cycles through options starting with the same letter when it is typed again", () => {
		const fruits = ["Apple", "Banana", "Blueberry", "Cherry"].map((label) => ({
			value: label,
			label,
		}));
		render(<Dropdown label="과일" options={fruits} />);
		const trigger = screen.getByRole("combobox");
		fireEvent.keyDown(trigger, { key: "b" });
		expect(activeLabel()).toBe("Banana");
		fireEvent.keyDown(trigger, { key: "b" });
		expect(activeLabel()).toBe("Blueberry");
	});
});
