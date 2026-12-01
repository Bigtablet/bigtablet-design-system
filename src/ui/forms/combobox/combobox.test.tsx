import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Field } from "../field";
import { Combobox, type ComboboxOption } from "./index";

const OPTIONS: ComboboxOption[] = [
	{ value: "1", label: "홍길동" },
	{ value: "2", label: "김민준" },
];

/** 지연을 직접 제어하는 검색 - 응답 경합을 재현하려면 완료 시점을 잡아야 한다. */
const deferred = <T,>() => {
	let resolve!: (value: T) => void;
	const promise = new Promise<T>((r) => {
		resolve = r;
	});
	return { promise, resolve };
};

describe("Combobox", () => {
	beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }));
	afterEach(() => vi.useRealTimers());

	const open = () => fireEvent.focus(screen.getByRole("combobox"));
	const type = (value: string) =>
		fireEvent.change(screen.getByRole("combobox"), { target: { value } });

	it("uses the trigger width as a floor, not a fixed width", async () => {
		// 폭을 못박으면 좁은 트리거에서 패널이 자기 옵션 라벨을 잘라낸다(#596, Dropdown 과 동일).
		const rect = vi
			.spyOn(Element.prototype, "getBoundingClientRect")
			.mockReturnValue({ width: 60, height: 32, top: 10, left: 5 } as DOMRect);

		render(<Combobox onSearch={vi.fn().mockResolvedValue(OPTIONS)} defaultOptions={OPTIONS} />);
		open();

		const panel = await waitFor(() => {
			const found = document.querySelector<HTMLElement>(".combobox_panel");
			if (!found) throw new Error("패널을 못 찾았다 - .combobox_panel 클래스가 바뀌었는지 보라");
			return found;
		});
		expect(panel.style.minWidth).toBe("60px");
		expect(panel.style.width).toBe("");
		// 하한은 뷰포트 가용 폭으로 캡된다 - `min-width` 가 `max-width` 를 이기므로, 풀폭
		// 트리거에서 캡이 없으면 상한이 무력화된다(useAnchoredPosition 이 캡한다).
		expect(Number.parseFloat(panel.style.minWidth)).toBeLessThanOrEqual(
			Number.parseFloat(panel.style.maxWidth),
		);

		rect.mockRestore();
	});

	it("distinguishes not-yet-searched from no-results", async () => {
		// 둘을 같은 문구로 묶으면 검색 전 빈 목록이 실패처럼 읽힌다.
		const onSearch = vi.fn().mockResolvedValue([]);
		render(<Combobox onSearch={onSearch} debounceMs={10} />);

		open();
		expect(screen.getByText("검색어를 입력하세요")).toBeInTheDocument();

		type("없는사람");
		await waitFor(() => expect(screen.getByText("일치하는 항목이 없습니다")).toBeInTheDocument());
	});

	it("waits out the debounce before searching", async () => {
		const onSearch = vi.fn().mockResolvedValue(OPTIONS);
		render(<Combobox onSearch={onSearch} debounceMs={200} />);

		open();
		type("홍");
		type("홍길");
		type("홍길동");

		// 경계 직전까지는 호출되지 않는다. 동기 시점만 보면 0ms 타이머도 통과해버린다.
		await vi.advanceTimersByTimeAsync(150);
		expect(onSearch).not.toHaveBeenCalled();

		await vi.advanceTimersByTimeAsync(60);
		expect(onSearch).toHaveBeenCalledTimes(1);
		expect(onSearch).toHaveBeenCalledWith("홍길동");
	});

	it("drops a stale response that lands after a newer one", async () => {
		// 타이핑이 빠르면 응답 순서가 뒤집힌다. 늦게 온 옛 결과가 최신 목록을 덮으면
		// 방금 친 글자와 무관한 후보가 남는다.
		const first = deferred<ComboboxOption[]>();
		const second = deferred<ComboboxOption[]>();
		const onSearch = vi
			.fn()
			.mockImplementationOnce(() => first.promise)
			.mockImplementationOnce(() => second.promise);

		render(<Combobox onSearch={onSearch} debounceMs={10} />);
		open();

		type("김");
		await vi.advanceTimersByTimeAsync(10);
		type("홍");
		await vi.advanceTimersByTimeAsync(10);

		// 최신(두 번째)이 먼저 도착
		second.resolve([{ value: "2", label: "홍길동" }]);
		await waitFor(() => expect(screen.getByText("홍길동")).toBeInTheDocument());

		// 뒤늦게 도착한 첫 번째 응답은 무시돼야 한다.
		// act 로 감싸 렌더까지 흘려보낸다 - 안 그러면 상태 갱신이 아직 반영되지 않아
		// "없다" 단정이 엉뚱한 이유로 통과한다(실제로 그렇게 통과하는 것을 확인했다).
		await act(async () => {
			first.resolve([{ value: "1", label: "김민준(옛 결과)" }]);
		});

		expect(screen.queryAllByRole("option").map((o) => o.textContent)).toEqual(["홍길동"]);
	});

	it("shows a loading indicator while the search is in flight", async () => {
		const pending = deferred<ComboboxOption[]>();
		render(<Combobox onSearch={() => pending.promise} debounceMs={10} loadingLabel="검색 중" />);

		open();
		type("홍");
		await vi.advanceTimersByTimeAsync(10);

		expect(screen.getByLabelText("검색 중")).toBeInTheDocument();

		pending.resolve(OPTIONS);
		await waitFor(() => expect(screen.queryByLabelText("검색 중")).not.toBeInTheDocument());
	});

	it("treats a failed search as no results rather than leaving stale options", async () => {
		const onSearch = vi
			.fn()
			.mockResolvedValueOnce(OPTIONS)
			.mockRejectedValueOnce(new Error("network"));

		render(<Combobox onSearch={onSearch} debounceMs={10} />);
		open();

		type("홍");
		await vi.advanceTimersByTimeAsync(10);
		await waitFor(() => expect(screen.getByText("홍길동")).toBeInTheDocument());

		type("홍길");
		await vi.advanceTimersByTimeAsync(10);
		await waitFor(() => expect(screen.getByText("일치하는 항목이 없습니다")).toBeInTheDocument());
	});

	it("commits the option the user picks", async () => {
		const onValueChange = vi.fn();
		render(
			<Combobox
				onSearch={vi.fn().mockResolvedValue(OPTIONS)}
				debounceMs={10}
				onValueChange={onValueChange}
			/>,
		);

		open();
		type("홍");
		await vi.advanceTimersByTimeAsync(10);
		await waitFor(() => expect(screen.getByText("홍길동")).toBeInTheDocument());

		fireEvent.click(screen.getByText("홍길동"));
		expect(onValueChange).toHaveBeenCalledWith(OPTIONS[0]);

		// 닫지 않으면 검색어가 비워지면서 effect 가 idle 로 되돌려, 방금 고른 라벨 대신
		// "검색어를 입력하세요" 가 열린 채로 남는다. onValueChange 만 보면 안 잡힌다.
		expect(screen.getByRole("combobox")).toHaveAttribute("aria-expanded", "false");
		expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
	});

	it("keeps focus on the input when the panel closes", async () => {
		// chevron 토글은 tabIndex=-1 인 장식이다. 거기로 포커스를 되돌리면 사용자는
		// 보이지 않는 곳에 서게 되고 이어지는 Tab 이 엉뚱한 데서 출발한다.
		render(<Combobox onSearch={vi.fn().mockResolvedValue(OPTIONS)} debounceMs={10} />);

		const input = screen.getByRole("combobox");
		input.focus();
		fireEvent.focus(input);
		type("홍");
		await vi.advanceTimersByTimeAsync(10);
		await waitFor(() => expect(screen.getByText("홍길동")).toBeInTheDocument());

		fireEvent.keyDown(input, { key: "Escape" });

		expect(document.activeElement).toBe(input);
	});

	it("drops an in-flight response when the query is cleared", async () => {
		// 지워서 빈 문자열로 가는 경로도 경합 대상이다. seq 를 올리지 않으면 나중에 도착한
		// 응답이 가드를 통과해 방금 리셋한 idle 상태를 낡은 결과로 덮는다.
		const pending = deferred<ComboboxOption[]>();
		render(<Combobox onSearch={() => pending.promise} debounceMs={10} />);

		open();
		type("홍");
		await vi.advanceTimersByTimeAsync(10);

		type("");
		await vi.advanceTimersByTimeAsync(10);
		expect(screen.getByText("검색어를 입력하세요")).toBeInTheDocument();

		await act(async () => {
			pending.resolve(OPTIONS);
		});

		expect(screen.getByText("검색어를 입력하세요")).toBeInTheDocument();
		expect(screen.queryAllByRole("option")).toHaveLength(0);
	});

	it("only points aria-controls at a listbox that exists", async () => {
		// 안내 문구만 있는 동안에는 listbox 를 렌더하지 않는다. aria-controls 를 남겨두면
		// 보조기술이 없는 요소를 가리킨다.
		render(<Combobox onSearch={vi.fn().mockResolvedValue(OPTIONS)} debounceMs={10} />);

		open();
		const input = screen.getByRole("combobox");
		expect(screen.getByText("검색어를 입력하세요")).toBeInTheDocument();
		expect(input).not.toHaveAttribute("aria-controls");

		type("홍");
		await vi.advanceTimersByTimeAsync(10);
		await waitFor(() => expect(screen.getByRole("listbox")).toBeInTheDocument());
		expect(document.getElementById(input.getAttribute("aria-controls") as string)).toBe(
			screen.getByRole("listbox"),
		);
	});

	it("points aria-activedescendant at the keyboard-active option", async () => {
		// 포커스는 입력에 남으므로, 스크린리더가 현재 항목을 알 방법은 이것뿐이다.
		render(<Combobox onSearch={vi.fn().mockResolvedValue(OPTIONS)} debounceMs={10} />);

		open();
		type("홍");
		await vi.advanceTimersByTimeAsync(10);
		await waitFor(() => expect(screen.getByText("홍길동")).toBeInTheDocument());

		const input = screen.getByRole("combobox");

		// 목록이 도착하면 훅이 활성 인덱스를 첫 항목으로 되돌린다. 그 effect 가 흐르기 전에
		// ArrowDown 을 보내면 -1 에서 출발해 첫 항목이 활성이 된다 - 실제로 이 테스트가
		// 그렇게 한 번 깜빡였다. 출발점을 먼저 확정하고 나서 이동을 검사한다.
		await waitFor(() =>
			expect(
				document.getElementById(input.getAttribute("aria-activedescendant") ?? ""),
			).toHaveTextContent("홍길동"),
		);

		fireEvent.keyDown(input, { key: "ArrowDown" });

		const active = input.getAttribute("aria-activedescendant");
		expect(active).toBeTruthy();
		expect(document.getElementById(active as string)).toHaveTextContent("김민준");
	});

	it("drops the query on Escape so reopening neither restores it nor searches again", async () => {
		// 닫힌 동안은 value.label 이 가려 줘서 멀쩡해 보이다가, 다시 여는 순간 예전 검색어가
		// 되살아나고 같은 조회가 또 나갔다(#694).
		const onSearch = vi.fn().mockResolvedValue(OPTIONS);
		render(<Combobox onSearch={onSearch} value={OPTIONS[0]} debounceMs={10} />);
		const input = screen.getByRole("combobox");

		open();
		type("xyz");
		await waitFor(() => expect(onSearch).toHaveBeenCalledTimes(1));

		fireEvent.keyDown(input, { key: "Escape" });
		expect(input).toHaveValue(OPTIONS[0]!.label);

		open();
		expect(input).toHaveValue("");
		await act(async () => {
			await vi.advanceTimersByTimeAsync(50);
		});
		expect(onSearch).toHaveBeenCalledTimes(1);
		expect(screen.getByText("검색어를 입력하세요")).toBeInTheDocument();
	});

	it("drops the query on outside click too", async () => {
		const onSearch = vi.fn().mockResolvedValue(OPTIONS);
		render(<Combobox onSearch={onSearch} debounceMs={10} />);
		const input = screen.getByRole("combobox");

		open();
		type("xyz");
		await waitFor(() => expect(onSearch).toHaveBeenCalledTimes(1));

		fireEvent.mouseDown(document.body);
		open();

		expect(input).toHaveValue("");
		await act(async () => {
			await vi.advanceTimersByTimeAsync(50);
		});
		expect(onSearch).toHaveBeenCalledTimes(1);
	});

	it("shows the selected label once the panel is closed", async () => {
		render(
			<Combobox onSearch={vi.fn().mockResolvedValue(OPTIONS)} debounceMs={10} value={OPTIONS[0]} />,
		);

		expect(screen.getByRole("combobox")).toHaveValue("홍길동");
	});
	it("still searches when the parent re-renders faster than the debounce", async () => {
		// 문서에 적힌 사용법이 인라인 화살표라 부모가 리렌더할 때마다 onSearch 의 정체가 바뀐다.
		// 그것을 의존성에 두면 리렌더마다 디바운스가 되감겨, 부모가 debounceMs 보다 자주
		// 리렌더하는 화면에서는 조회가 영영 발화하지 않고 스피너만 남는다.
		const search = vi.fn().mockResolvedValue(OPTIONS);
		const Parent = ({ tick }: { tick: number }) => (
			<>
				<span data-testid="tick">{tick}</span>
				<Combobox onSearch={(q) => search(q)} debounceMs={200} />
			</>
		);

		const { rerender } = render(<Parent tick={0} />);
		open();
		type("홍길동");

		// 조용해지는 구간을 주지 않는다 - 디바운스 경계를 한참 지나도록 계속 리렌더한다.
		for (let i = 1; i <= 8; i++) {
			await vi.advanceTimersByTimeAsync(50);
			rerender(<Parent tick={i} />);
		}

		expect(search).toHaveBeenCalledTimes(1);
		expect(search).toHaveBeenCalledWith("홍길동");
	});

	it("puts consumer aria-* on the input, not on the wrapper", () => {
		const { container } = render(
			<Combobox onSearch={vi.fn()} aria-label="담당자" aria-describedby="owner-help" />,
		);

		const input = screen.getByRole("combobox");
		expect(input).toHaveAccessibleName("담당자");
		expect(input).toHaveAttribute("aria-describedby", "owner-help");
		expect(container.firstElementChild).not.toHaveAttribute("aria-label");
	});

	it("keeps the widget's own aria values when the consumer passes them", () => {
		// 소비자가 aria-expanded 를 덮으면 패널이 열려 있어도 닫힌 것으로 읽힌다.
		render(
			<Combobox
				onSearch={vi.fn()}
				aria-expanded
				aria-activedescendant="consumer-option"
				aria-autocomplete="both"
			/>,
		);

		const input = screen.getByRole("combobox");
		expect(input).toHaveAttribute("aria-expanded", "false");
		expect(input).not.toHaveAttribute("aria-activedescendant");
		expect(input).toHaveAttribute("aria-autocomplete", "list");
	});

	it("lets Field win over consumer aria-*", () => {
		render(
			<Field name="owner" label="담당자" supportingText="이름으로 검색">
				<Combobox onSearch={vi.fn()} aria-label="무시됨" aria-describedby="무시됨" />
			</Field>,
		);

		const input = screen.getByRole("combobox");
		expect(input).toHaveAccessibleName("담당자");
		expect(input).toHaveAccessibleDescription("이름으로 검색");
	});

	it("lets an optional, valid Field override consumer aria state", () => {
		// field.invalid·field.required 는 기본값이 false 다. OR 로 합치면 그 false 뒤로 소비자의
		// true 가 새어 나가 화면과 보조기술이 갈린다.
		render(
			<Field name="owner" label="담당자">
				<Combobox onSearch={vi.fn()} aria-required="true" aria-invalid="true" />
			</Field>,
		);

		const input = screen.getByRole("combobox");
		expect(input).not.toHaveAttribute("aria-required");
		expect(input).not.toHaveAttribute("aria-invalid");
	});

	// ── 뮤테이션 테스트(`pnpm test:mutation`)에서 살아남은 분기 ──────────────────

	const PICKS: ComboboxOption[] = [
		{ value: "1", label: "홍길동" },
		{ value: "2", label: "김민준", disabled: true },
		{ value: "3", label: "이서연" },
	];

	it("renders nothing in the portal and no spinner while closed, with locale defaults", () => {
		render(<Combobox onSearch={vi.fn()} />);
		const input = screen.getByRole("combobox");
		expect(input).toHaveAttribute("placeholder", "검색해서 선택");
		expect(input.id).not.toBe("");
		expect(document.body.querySelector(".combobox_panel")).toBeNull();
		expect(screen.queryByRole("status")).not.toBeInTheDocument();
		expect(screen.queryByLabelText("검색 중")).not.toBeInTheDocument();
	});

	it("labels the spinner with the locale default while searching", async () => {
		render(<Combobox onSearch={() => new Promise(() => {})} debounceMs={10} />);
		open();
		type("홍");
		expect(screen.getByLabelText("검색 중")).toBeInTheDocument();
	});

	it("keeps the first typed character when typing opens the panel", async () => {
		const onSearch = vi.fn().mockResolvedValue(OPTIONS);
		render(<Combobox onSearch={onSearch} debounceMs={10} />);
		// focus 없이 바로 입력 - onChange 가 패널을 연다
		type("홍");
		expect(screen.getByRole("combobox")).toHaveValue("홍");
		await vi.advanceTimersByTimeAsync(10);
		expect(onSearch).toHaveBeenCalledWith("홍");
	});

	it("shows defaultOptions before any search and marks selected, disabled and active options", () => {
		render(
			<Combobox
				onSearch={vi.fn()}
				defaultOptions={PICKS}
				value={PICKS[2]}
				fullWidth
				disabled={false}
			/>,
		);
		open();
		expect(screen.queryByText("검색어를 입력하세요")).not.toBeInTheDocument();
		const [first, second, third] = screen.getAllByRole("option");
		expect(first).toHaveAttribute("aria-selected", "false");
		expect(third).toHaveAttribute("aria-selected", "true");
		expect(second).toHaveAttribute("aria-disabled", "true");
		expect(first).not.toHaveAttribute("aria-disabled");
		expect(first).toHaveAttribute("tabindex", "-1");
		expect(first).toHaveClass("is_active");
		expect(third).not.toHaveClass("is_active");

		// 마우스를 올리면 활성이 따라오고, 비활성 항목은 활성이 되지 않는다
		fireEvent.mouseEnter(third as HTMLElement);
		expect(third).toHaveClass("is_active");
		fireEvent.mouseEnter(second as HTMLElement);
		expect(second).not.toHaveClass("is_active");
		expect(third).toHaveClass("is_active");
	});

	it("applies the fullWidth class only when asked", () => {
		const { container, rerender } = render(<Combobox onSearch={vi.fn()} />);
		expect(container.firstChild).not.toHaveClass("combobox_full_width");
		rerender(<Combobox onSearch={vi.fn()} fullWidth />);
		expect(container.firstChild).toHaveClass("combobox_full_width");
	});

	it("toggles the panel from the chevron, which stays out of the tab order", () => {
		const { container } = render(<Combobox onSearch={vi.fn()} />);
		const toggle = container.querySelector(".combobox_toggle") as HTMLElement;
		expect(toggle).toHaveAttribute("tabindex", "-1");
		fireEvent.click(toggle);
		expect(screen.getByRole("combobox")).toHaveAttribute("aria-expanded", "true");
		fireEvent.click(toggle);
		expect(screen.getByRole("combobox")).toHaveAttribute("aria-expanded", "false");
	});

	it("drops aria-activedescendant once the panel closes", () => {
		render(<Combobox onSearch={vi.fn()} defaultOptions={PICKS} />);
		const input = screen.getByRole("combobox");
		open();
		expect(input).toHaveAttribute("aria-activedescendant");
		fireEvent.keyDown(input, { key: "Escape" });
		expect(input).not.toHaveAttribute("aria-activedescendant");
	});

	it("commits without an onValueChange handler", () => {
		render(<Combobox onSearch={vi.fn()} defaultOptions={PICKS} />);
		open();
		expect(() => fireEvent.click(screen.getByText("홍길동"))).not.toThrow();
		expect(screen.getByRole("combobox")).toHaveAttribute("aria-expanded", "false");
	});

	it("ignores a stale failure and a stale settle while a newer search is in flight", async () => {
		let rejectFirst!: (e: Error) => void;
		const firstFail = new Promise<ComboboxOption[]>((_, reject) => {
			rejectFirst = reject;
		});
		const second = deferred<ComboboxOption[]>();
		const onSearch = vi
			.fn()
			.mockImplementationOnce(() => firstFail)
			.mockImplementationOnce(() => second.promise);

		render(<Combobox onSearch={onSearch} debounceMs={10} />);
		open();
		type("김");
		await vi.advanceTimersByTimeAsync(10);
		type("홍");
		await vi.advanceTimersByTimeAsync(10);

		// 옛 요청이 실패로 끝나도 최신 요청의 스피너와 목록을 건드리지 않는다
		await act(async () => {
			rejectFirst(new Error("late"));
		});
		expect(screen.getByLabelText("검색 중")).toBeInTheDocument();
		expect(screen.queryByText("일치하는 항목이 없습니다")).not.toBeInTheDocument();

		await act(async () => {
			second.resolve(OPTIONS);
		});
		expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["홍길동", "김민준"]);
	});

	it("hides the no-results message while the next search is loading", async () => {
		const next = deferred<ComboboxOption[]>();
		const onSearch = vi
			.fn()
			.mockResolvedValueOnce([])
			.mockImplementationOnce(() => next.promise);
		render(<Combobox onSearch={onSearch} debounceMs={10} />);
		open();
		type("x");
		await vi.advanceTimersByTimeAsync(10);
		await waitFor(() => expect(screen.getByText("일치하는 항목이 없습니다")).toBeInTheDocument());

		type("xy");
		await vi.advanceTimersByTimeAsync(10);
		expect(screen.queryByText("일치하는 항목이 없습니다")).not.toBeInTheDocument();
	});

	// #985 - 디바운스 중 닫기 · 후보 0개 뒤 다시 열기 · 선택 지우기
	it("stops the spinner when closed during the debounce", async () => {
		render(
			<Combobox onSearch={vi.fn().mockResolvedValue([])} debounceMs={200} aria-label="담당자" />,
		);
		const input = screen.getByRole("combobox");
		fireEvent.focus(input);
		fireEvent.change(input, { target: { value: "홍" } });
		expect(document.querySelector(".combobox_spinner")).not.toBeNull();
		fireEvent.keyDown(input, { key: "Escape" });
		expect(document.querySelector(".combobox_spinner")).toBeNull();
	});

	it("reopens on click and ArrowDown after closing with Escape", () => {
		render(<Combobox onSearch={vi.fn().mockResolvedValue([])} aria-label="담당자" />);
		const input = screen.getByRole("combobox");
		fireEvent.focus(input);
		fireEvent.keyDown(input, { key: "Escape" });
		expect(input).toHaveAttribute("aria-expanded", "false");
		fireEvent.click(input);
		expect(input).toHaveAttribute("aria-expanded", "true");
		fireEvent.keyDown(input, { key: "Escape" });
		fireEvent.keyDown(input, { key: "ArrowDown" });
		expect(input).toHaveAttribute("aria-expanded", "true");
	});

	it("clears the selection with Backspace on an empty query", () => {
		const onValueChange = vi.fn();
		render(
			<Combobox
				onSearch={vi.fn().mockResolvedValue([])}
				value={OPTIONS[0]}
				onValueChange={onValueChange}
				aria-label="담당자"
			/>,
		);
		const input = screen.getByRole("combobox");
		fireEvent.focus(input);
		fireEvent.keyDown(input, { key: "Backspace" });
		expect(onValueChange).toHaveBeenCalledWith(null);
	});
});

// value 를 주지 않으면 내부 상태로 동작한다 - 예전에는 고른 값이 칸에 남지 않았다 (#1225)
describe("Combobox uncontrolled", () => {
	beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }));
	afterEach(() => vi.useRealTimers());

	it("shows defaultValue and keeps what the user picks", async () => {
		render(
			<Combobox
				aria-label="담당자"
				defaultValue={OPTIONS[0]}
				onSearch={async () => OPTIONS}
				defaultOptions={OPTIONS}
			/>,
		);
		const input = screen.getByRole("combobox") as HTMLInputElement;
		expect(input.value).toBe("홍길동");
		fireEvent.focus(input);
		fireEvent.click(await screen.findByRole("option", { name: "김민준" }));
		expect(input.value).toBe("김민준");
	});

	it("returns to defaultValue when the form resets", async () => {
		const { container } = render(
			<form>
				<Combobox
					aria-label="담당자"
					defaultValue={OPTIONS[0]}
					onSearch={async () => OPTIONS}
					defaultOptions={OPTIONS}
				/>
			</form>,
		);
		const input = screen.getByRole("combobox") as HTMLInputElement;
		fireEvent.focus(input);
		fireEvent.click(await screen.findByRole("option", { name: "김민준" }));
		(container.querySelector("form") as HTMLFormElement).reset();
		await waitFor(() => expect(input.value).toBe("홍길동"));
	});
});
