import { act, fireEvent, render, screen } from "@testing-library/react";
import { useEffect } from "react";
import { describe, expect, it, vi } from "vitest";
import { useListboxPopup } from "./use-listbox-popup";

interface Item {
	value: string;
	disabled?: boolean;
}

const ITEMS: Item[] = [{ value: "a" }, { value: "b", disabled: true }, { value: "c" }];

/** 훅의 거동만 드러내는 최소 컴포넌트. Dropdown 의 렌더는 여기 관심사가 아니다. */
const Probe = ({
	items = ITEMS,
	onCommit = vi.fn(),
	returnFocusOnClose,
	disabled = false,
	initialActiveIndex,
	expose,
}: {
	items?: Item[];
	onCommit?: (item: Item) => void;
	/** 기본값은 넘기지 않는다 - 훅의 기본값(false)을 그대로 검증한다 */
	returnFocusOnClose?: boolean;
	disabled?: boolean;
	initialActiveIndex?: (items: Item[]) => number;
	/** 공개 API 를 직접 부르는 테스트용 - Dropdown 경로로는 닿지 않는 분기를 덮는다 */
	expose?: (popup: ReturnType<typeof useListboxPopup<Item>>) => void;
}) => {
	const popup = useListboxPopup<Item>({
		items,
		onCommit,
		returnFocusOnClose,
		disabled,
		initialActiveIndex,
	});
	// 렌더 중에 부르면 React 가 버린 렌더의 popup 이 테스트로 새어 나간다.
	useEffect(() => {
		expose?.(popup);
	}, [expose, popup]);
	return (
		<div ref={popup.wrapperRef}>
			<button
				type="button"
				ref={popup.triggerRef}
				onKeyDown={popup.onTriggerKeyDown}
				onClick={() => popup.setIsOpen(true)}
			>
				trigger
			</button>
			{popup.isOpen && (
				<div ref={popup.panelRef}>
					<input aria-label="filter" onKeyDown={popup.onInputKeyDown} />
					{/* 실제 소비자(Dropdown·Combobox)와 같은 모양 - 스크롤 컨테이너 = listbox */}
					<div ref={popup.listRef} role="listbox">
						{items.map((item, i) => (
							/* biome-ignore lint/a11y/useFocusableInteractive: aria-activedescendant 패턴 - option 은 포커스를 받지 않는다 */
							<div
								key={item.value}
								role="option"
								aria-selected={i === popup.activeIndex}
								data-active={i === popup.activeIndex ? "true" : "false"}
								onMouseEnter={() => popup.hoverActive(i)}
							>
								{item.value}
							</div>
						))}
					</div>
				</div>
			)}
		</div>
	);
};

const activeValue = () =>
	screen.queryAllByRole("option").find((li) => li.dataset.active === "true")?.textContent;

describe("useListboxPopup", () => {
	it("opens on ArrowDown and lands on the first enabled item", () => {
		render(<Probe />);
		const trigger = screen.getByRole("button", { name: "trigger" });

		fireEvent.keyDown(trigger, { key: "ArrowDown" });
		expect(activeValue()).toBe("a");
	});

	it("wraps to the last item when moving up from no active item", () => {
		// -1 에서 위로 갈 때 보정하지 않으면 (-1-1+len)%len = len-2 라 마지막을 건너뛴다.
		render(<Probe />);
		const trigger = screen.getByRole("button", { name: "trigger" });

		fireEvent.click(trigger); // 열되 활성은 첫 항목
		fireEvent.keyDown(trigger, { key: "ArrowUp" });

		expect(activeValue()).toBe("c");
	});

	it("skips disabled items in both directions", () => {
		render(<Probe />);
		const trigger = screen.getByRole("button", { name: "trigger" });
		fireEvent.click(trigger);

		fireEvent.keyDown(trigger, { key: "ArrowDown" });
		expect(activeValue()).toBe("c"); // b 는 disabled

		fireEvent.keyDown(trigger, { key: "ArrowUp" });
		expect(activeValue()).toBe("a");
	});

	it("never commits a disabled item", () => {
		const onCommit = vi.fn();
		render(<Probe items={[{ value: "only", disabled: true }]} onCommit={onCommit} />);
		const trigger = screen.getByRole("button", { name: "trigger" });

		fireEvent.click(trigger);
		fireEvent.keyDown(trigger, { key: "Enter" });

		expect(onCommit).not.toHaveBeenCalled();
	});

	it("returns focus to the trigger on close when asked", () => {
		// 포커스가 패널 안(검색 입력)에 있는 형태에서 필요하다. 안 되돌리면 닫는 순간
		// 포커스가 body 로 유실돼 이후 Tab 이 문서 처음부터 다시 돈다.
		render(<Probe returnFocusOnClose />);
		const trigger = screen.getByRole("button", { name: "trigger" });
		fireEvent.click(trigger);

		const input = screen.getByLabelText("filter");
		input.focus();
		fireEvent.keyDown(input, { key: "Escape" });

		expect(document.activeElement).toBe(trigger);
	});

	it("loses focus to the document when not asked to return it", () => {
		// 이 테스트는 플래그가 무엇을 막는지 고정한다 - 패널이 unmount 되면 그 안에 있던
		// 포커스는 body 로 떨어지고, 이후 Tab 이 문서 처음부터 다시 돈다.
		render(<Probe />);
		fireEvent.click(screen.getByRole("button", { name: "trigger" }));

		const input = screen.getByLabelText("filter");
		input.focus();
		fireEvent.keyDown(input, { key: "Escape" });

		expect(document.activeElement).toBe(document.body);
	});

	// ── 공개 API 직접 호출 ──────────────────────────────────────────────────
	// moveActive·setActiveIndex 는 훅이 내보내는 API 다. Dropdown 은 항상 유효한 인덱스를
	// 유지하지만, 다른 소비자가 그러리라는 보장은 없다.

	it("wraps to the last item when moveActive runs with no active index", () => {
		// -1 에서 위로 갈 때 보정하지 않으면 (-1-1+len)%len = len-2 라 마지막을 건너뛴다.
		let api: ReturnType<typeof useListboxPopup<Item>> | undefined;
		render(
			<Probe
				expose={(p) => {
					api = p;
				}}
			/>,
		);

		fireEvent.click(screen.getByRole("button", { name: "trigger" }));
		act(() => api?.setActiveIndex(-1));
		act(() => api?.moveActive(-1));

		expect(activeValue()).toBe("c");
	});

	it("refuses to commit when the active index points at a disabled item", () => {
		const onCommit = vi.fn();
		let api: ReturnType<typeof useListboxPopup<Item>> | undefined;
		render(
			<Probe
				onCommit={onCommit}
				expose={(p) => {
					api = p;
				}}
			/>,
		);

		fireEvent.click(screen.getByRole("button", { name: "trigger" }));
		act(() => api?.setActiveIndex(1)); // ITEMS[1] 은 disabled
		act(() => api?.commitActive());

		expect(onCommit).not.toHaveBeenCalled();
	});

	it("ignores keys while an IME composition is in flight", () => {
		// 조합 중 Enter 는 조합 확정용이다. 여기서 선택하면 한글 입력이 첫 글자에서 끊긴다.
		const onCommit = vi.fn();
		render(<Probe onCommit={onCommit} />);
		const trigger = screen.getByRole("button", { name: "trigger" });
		fireEvent.click(trigger);

		const input = screen.getByLabelText("filter");
		fireEvent.keyDown(input, { key: "Enter", isComposing: true });

		expect(onCommit).not.toHaveBeenCalled();
	});

	it("closes on outside click", () => {
		render(<Probe />);
		fireEvent.click(screen.getByRole("button", { name: "trigger" }));
		expect(screen.getByLabelText("filter")).toBeInTheDocument();

		fireEvent.mouseDown(document.body);
		expect(screen.queryByLabelText("filter")).not.toBeInTheDocument();
	});

	const rect = (r: Partial<DOMRect>) =>
		({ top: 0, left: 0, right: 0, bottom: 0, width: 0, height: 0, ...r }) as DOMRect;

	/** scroll → rAF 배칭까지 흘려보낸다. 훅이 프레임당 한 번만 재계산한다. */
	const flushScroll = async () => {
		await act(async () => {
			fireEvent.scroll(window);
			await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));
		});
	};

	it("closes when the trigger scrolls out of the viewport (#624)", async () => {
		const { container } = render(<Probe />);
		fireEvent.click(screen.getByRole("button", { name: "trigger" }));
		expect(screen.getByLabelText("filter")).toBeInTheDocument();

		const wrapper = container.firstChild as HTMLElement;
		// 트리거가 위로 완전히 벗어난 상태.
		vi.spyOn(wrapper, "getBoundingClientRect").mockReturnValue(
			rect({ top: -80, bottom: -40, right: 200, width: 200, height: 40 }),
		);
		await flushScroll();

		expect(screen.queryByLabelText("filter")).not.toBeInTheDocument();
	});

	it("stays open while the trigger is still partly visible", async () => {
		const { container } = render(<Probe />);
		fireEvent.click(screen.getByRole("button", { name: "trigger" }));

		const wrapper = container.firstChild as HTMLElement;
		// 위로 걸쳐 있지만 아직 1px 보인다 - 닫으면 안 된다.
		vi.spyOn(wrapper, "getBoundingClientRect").mockReturnValue(
			rect({ top: -39, bottom: 1, right: 200, width: 200, height: 40 }),
		);
		await flushScroll();

		expect(screen.getByLabelText("filter")).toBeInTheDocument();
	});

	it("does not read a zero-sized anchor as off screen", async () => {
		// jsdom 처럼 rect 가 전부 0 인 환경에서 `bottom <= 0` 이 참이 된다. 그걸 화면 밖으로
		// 읽으면 열자마자 닫힌다.
		render(<Probe />);
		fireEvent.click(screen.getByRole("button", { name: "trigger" }));
		await flushScroll();

		expect(screen.getByLabelText("filter")).toBeInTheDocument();
	});

	it("returns focus to the trigger without scrolling back to it", async () => {
		// 포커스가 패널 안(검색 입력)에 있으면 닫을 때 트리거로 되돌려야 포커스가 body 로
		// 떨어지지 않는다. 다만 그냥 focus() 하면 브라우저가 방금 벗어난 트리거로 화면을 되감는다.
		const { container } = render(<Probe returnFocusOnClose />);
		const trigger = screen.getByRole("button", { name: "trigger" });
		fireEvent.click(trigger);
		screen.getByLabelText("filter").focus();
		const focusSpy = vi.spyOn(trigger, "focus");

		const wrapper = container.firstChild as HTMLElement;
		vi.spyOn(wrapper, "getBoundingClientRect").mockReturnValue(
			rect({ top: -80, bottom: -40, right: 200, width: 200, height: 40 }),
		);
		await flushScroll();

		expect(focusSpy).toHaveBeenCalledWith({ preventScroll: true });
	});

	it("reopens after the trigger scrolls back into view", async () => {
		// 닫힐 때 `anchorHidden` 이 true 로 남으면, 다시 열자마자 그 낡은 값으로 또 닫힌다.
		const { container } = render(<Probe />);
		const trigger = screen.getByRole("button", { name: "trigger" });
		const wrapper = container.firstChild as HTMLElement;
		const rectSpy = vi.spyOn(wrapper, "getBoundingClientRect");

		fireEvent.click(trigger);
		rectSpy.mockReturnValue(rect({ top: -80, bottom: -40, right: 200, width: 200, height: 40 }));
		await flushScroll();
		expect(screen.queryByLabelText("filter")).not.toBeInTheDocument();

		// 트리거가 화면 안으로 돌아온 뒤 다시 연다.
		rectSpy.mockReturnValue(rect({ top: 100, bottom: 140, right: 200, width: 200, height: 40 }));
		fireEvent.click(trigger);
		await flushScroll();

		expect(screen.getByLabelText("filter")).toBeInTheDocument();
	});

	it("honors returnFocusOnClose on the scroll-away close, like close() does", async () => {
		// 닫힘 경로가 둘로 갈리면 안 된다 - `close()` 가 옵션을 존중하므로 여기서도 존중한다.
		const { container } = render(<Probe returnFocusOnClose={false} />);
		const trigger = screen.getByRole("button", { name: "trigger" });
		fireEvent.click(trigger);
		screen.getByLabelText("filter").focus();
		const focusSpy = vi.spyOn(trigger, "focus");

		const wrapper = container.firstChild as HTMLElement;
		vi.spyOn(wrapper, "getBoundingClientRect").mockReturnValue(
			rect({ top: -80, bottom: -40, right: 200, width: 200, height: 40 }),
		);
		await flushScroll();

		expect(screen.queryByLabelText("filter")).not.toBeInTheDocument();
		expect(focusSpy).not.toHaveBeenCalled();
	});

	it("keeps an anchor with no visible area from reading as off screen", async () => {
		// 한 축이 0 이면 보이는 영역이 없다 - 측정 실패와 구분되지 않으므로 닫지 않는다.
		const { container } = render(<Probe />);
		fireEvent.click(screen.getByRole("button", { name: "trigger" }));

		const wrapper = container.firstChild as HTMLElement;
		vi.spyOn(wrapper, "getBoundingClientRect").mockReturnValue(
			rect({ top: -40, bottom: -40, right: 200, width: 200, height: 0 }),
		);
		await flushScroll();

		expect(screen.getByLabelText("filter")).toBeInTheDocument();
	});

	it("stops handling input keys once disabled", () => {
		// 열린 채로 런타임에 비활성화될 수 있다(예: 저장 중). 그때 Enter 가 통과하면
		// 사용자가 볼 수 없는 목록의 활성 항목이 커밋된다.
		const onCommit = vi.fn();
		const { rerender } = render(<Probe onCommit={onCommit} />);

		fireEvent.click(screen.getByText("trigger"));
		const input = screen.getByRole("textbox");
		fireEvent.keyDown(input, { key: "ArrowDown" });

		rerender(<Probe onCommit={onCommit} disabled />);
		fireEvent.keyDown(input, { key: "Enter" });

		expect(onCommit).not.toHaveBeenCalled();
	});

	it("scrolls the active item into view", () => {
		// 포커스는 트리거·입력에 남으므로(APG) 브라우저가 알아서 스크롤해 주지 않는다.
		// 옵션이 많은 목록에서 아래로 내려가면 활성 표시가 보이지 않는 채로 움직였다.
		const calls: unknown[] = [];
		const spy = vi.spyOn(Element.prototype, "scrollIntoView").mockImplementation(function (
			this: Element,
			arg,
		) {
			calls.push({ text: this.textContent, arg });
		});

		render(<Probe />);
		fireEvent.click(screen.getByRole("button", { name: "trigger" }));
		fireEvent.keyDown(screen.getByRole("textbox"), { key: "ArrowDown" });

		// 마지막 호출이 지금 활성인 항목이어야 한다 (b 는 disabled 라 건너뛰고 c)
		expect(calls.at(-1)).toEqual({ text: "c", arg: { block: "nearest" } });
		spy.mockRestore();
	});

	/*
	 * 호버는 따라 스크롤하지 않는다(#1262). 커서가 이미 그 옵션 위에 있는데 반쯤 잘린 옵션을 가리키면
	 * 목록이 커서 밑에서 움직였다(실측 scrollTop 224 → 204). 키보드 이동의 스크롤은 그대로여야 한다.
	 */
	it("does not scroll to an item the mouse points at, but still follows the keyboard", () => {
		const calls: string[] = [];
		const spy = vi.spyOn(Element.prototype, "scrollIntoView").mockImplementation(function (
			this: Element,
		) {
			calls.push(this.textContent ?? "");
		});
		const items = [{ value: "a" }, { value: "b" }, { value: "c" }];

		render(<Probe items={items} />);
		fireEvent.click(screen.getByRole("button", { name: "trigger" }));
		calls.length = 0;

		fireEvent.mouseEnter(screen.getByRole("option", { name: "c" }));
		expect(activeValue()).toBe("c");
		expect(calls).toEqual([]);

		// 호버 다음의 방향키는 다시 스크롤한다 - 호버 표시가 남아 다음 스크롤을 삼키면 안 된다.
		fireEvent.keyDown(screen.getByRole("textbox"), { key: "ArrowUp" });
		expect(calls).toEqual(["b"]);
		spy.mockRestore();
	});

	it("re-hovering the active item does not swallow the next keyboard scroll", () => {
		const calls: string[] = [];
		const spy = vi.spyOn(Element.prototype, "scrollIntoView").mockImplementation(function (
			this: Element,
		) {
			calls.push(this.textContent ?? "");
		});
		const items = [{ value: "a" }, { value: "b" }, { value: "c" }];

		render(<Probe items={items} />);
		fireEvent.click(screen.getByRole("button", { name: "trigger" }));
		fireEvent.mouseEnter(screen.getByRole("option", { name: "b" }));
		fireEvent.mouseEnter(screen.getByRole("option", { name: "b" }));
		calls.length = 0;

		fireEvent.keyDown(screen.getByRole("textbox"), { key: "ArrowDown" });
		expect(calls).toEqual(["c"]);
		// 방향키로 재호버한 항목에 돌아와도 스크롤한다 - 재호버가 남긴 값이 여기서 삼키던 경로다.
		fireEvent.keyDown(screen.getByRole("textbox"), { key: "ArrowUp" });
		expect(calls).toEqual(["c", "b"]);
		spy.mockRestore();
	});

	it("hovering the item already active on open does not swallow a later keyboard return to it", () => {
		const calls: string[] = [];
		const spy = vi.spyOn(Element.prototype, "scrollIntoView").mockImplementation(function (
			this: Element,
		) {
			calls.push(this.textContent ?? "");
		});

		render(<Probe items={[{ value: "a" }, { value: "b" }]} />);
		fireEvent.click(screen.getByRole("button", { name: "trigger" }));
		// 열면 a 가 이미 활성이다 - 그 a 를 가리킨다.
		fireEvent.mouseEnter(screen.getByRole("option", { name: "a" }));
		fireEvent.keyDown(screen.getByRole("textbox"), { key: "ArrowDown" });
		calls.length = 0;

		fireEvent.keyDown(screen.getByRole("textbox"), { key: "ArrowUp" });
		expect(calls).toEqual(["a"]);
		spy.mockRestore();
	});

	it("keeps the last hover when the pointer passes another item and returns before a render", () => {
		render(<Probe items={[{ value: "a" }, { value: "b" }]} />);
		fireEvent.click(screen.getByRole("button", { name: "trigger" }));
		// 열면 a 가 활성이다. 한 번의 커밋 안에서 b 를 지나 a 로 돌아온다 - 포인터 아래의 a 가 남아야 한다.
		act(() => {
			fireEvent.mouseEnter(screen.getByRole("option", { name: "b" }));
			fireEvent.mouseEnter(screen.getByRole("option", { name: "a" }));
		});
		expect(activeValue()).toBe("a");
	});

	it("scrolls to the active item on the next open even if the mouse last pointed at it", () => {
		const calls: string[] = [];
		const spy = vi.spyOn(Element.prototype, "scrollIntoView").mockImplementation(function (
			this: Element,
		) {
			calls.push(this.textContent ?? "");
		});

		render(<Probe items={[{ value: "a" }, { value: "b" }]} />);
		const trigger = screen.getByRole("button", { name: "trigger" });
		fireEvent.click(trigger);
		// 열면 a 가 활성이다. 그 a 를 가리킨 채로 닫는다.
		fireEvent.mouseEnter(screen.getByRole("option", { name: "a" }));
		fireEvent.mouseDown(document.body);
		calls.length = 0;

		fireEvent.click(trigger);
		expect(calls.at(-1)).toBe("a");
		spy.mockRestore();
	});

	it("does not require listRef to work", () => {
		// ref 를 붙이지 않은 소비자(스크롤이 없는 짧은 목록)에서도 이동은 그대로다.
		const Bare = () => {
			const popup = useListboxPopup<Item>({ items: ITEMS, onCommit: vi.fn() });
			return (
				<div ref={popup.wrapperRef}>
					<button type="button" ref={popup.triggerRef} onClick={() => popup.setIsOpen(true)}>
						trigger
					</button>
					{popup.isOpen && <input aria-label="filter" onKeyDown={popup.onInputKeyDown} />}
					<span data-testid="active">{popup.activeIndex}</span>
				</div>
			);
		};

		render(<Bare />);
		fireEvent.click(screen.getByRole("button", { name: "trigger" }));
		fireEvent.keyDown(screen.getByRole("textbox"), { key: "ArrowDown" });

		expect(screen.getByTestId("active").textContent).toBe("2");
	});

	it("rescrolls when the item at the active index is replaced", () => {
		// 검색 필터·비동기 검색은 **같은 인덱스에 다른 항목**을 그린다. `items` 를 의존성에서
		// 빼면 인덱스 숫자가 그대로라 effect 가 다시 돌지 않고, 새 활성 항목이 화면 밖에 남는다.
		const calls: string[] = [];
		const spy = vi.spyOn(Element.prototype, "scrollIntoView").mockImplementation(function (
			this: Element,
		) {
			calls.push(this.textContent ?? "");
		});

		const { rerender } = render(<Probe items={[{ value: "a" }, { value: "b" }]} />);
		fireEvent.click(screen.getByRole("button", { name: "trigger" }));
		// 열면 훅이 첫 항목을 활성으로 잡는다 (인덱스 0)
		expect(calls.at(-1)).toBe("a");

		// 인덱스 0 의 항목만 바꾼다 - 활성 인덱스는 계속 0 이다
		rerender(<Probe items={[{ value: "바뀐항목" }, { value: "b" }]} />);

		expect(calls.at(-1)).toBe("바뀐항목");
		spy.mockRestore();
	});
	it("only listens for outside clicks while the popup is open", () => {
		// 목록 화면은 행마다 Dropdown 을 둔다. 닫힌 팝업까지 상시 등록하면 클릭 한 번에 화면에
		// 있는 팝업 수만큼 핸들러가 돈다. Menu·Popover 와 같은 규칙으로 열렸을 때만 건다.
		const add = vi.spyOn(document, "addEventListener");
		const remove = vi.spyOn(document, "removeEventListener");
		const mousedownAdds = () => add.mock.calls.filter(([type]) => type === "mousedown").length;
		const mousedownRemoves = () =>
			remove.mock.calls.filter(([type]) => type === "mousedown").length;

		try {
			render(<Probe />);
			expect(mousedownAdds()).toBe(0);

			fireEvent.click(screen.getByRole("button"));
			expect(mousedownAdds()).toBe(1);

			fireEvent.mouseDown(document.body);
			expect(mousedownRemoves()).toBe(1);
		} finally {
			add.mockRestore();
			remove.mockRestore();
		}
	});
	it("honors End pressed on a closed popup", () => {
		// 닫힌 상태의 Home/End 는 열기와 활성 지정을 한 배치에 담는데, "열릴 때" 효과가
		// isOpen 변화에 반응해 그 값을 첫 항목으로 덮어썼다. 그대로 Enter 를 치면 APG 가
		// 요구하는 마지막 항목이 아니라 첫 항목이 커밋된다.
		const onCommit = vi.fn();
		render(<Probe onCommit={onCommit} />);

		const trigger = screen.getByRole("button");
		fireEvent.keyDown(trigger, { key: "End" });
		fireEvent.keyDown(trigger, { key: "Enter" });

		expect(onCommit).toHaveBeenCalledWith(ITEMS[2]);
	});

	it("keeps the active option when the items array is a new identity with the same content", () => {
		// options 를 인라인 배열로 주는 소비자가 흔하다. 부모가 리렌더할 때마다 활성 표시가
		// 첫 항목으로 튀면, 방향키로 골라 둔 자리에서 Enter 가 엉뚱한 항목을 커밋한다.
		const onCommit = vi.fn();
		const { rerender } = render(<Probe items={[...ITEMS]} onCommit={onCommit} />);

		fireEvent.click(screen.getByRole("button"));
		// a(활성) → ArrowDown → b 는 disabled 라 건너뛰고 c
		fireEvent.keyDown(screen.getByRole("button"), { key: "ArrowDown" });

		rerender(<Probe items={[...ITEMS]} onCommit={onCommit} />);
		fireEvent.keyDown(screen.getByRole("button"), { key: "Enter" });

		expect(onCommit).toHaveBeenCalledWith(ITEMS[2]);
	});
	it("does not carry a Home/End position into the next open", () => {
		// 열려 있을 때 누른 Home/End 는 "열릴 때" 효과를 다시 돌리지 못해 ref 가 비워지지 않는다.
		// 그 상태로 닫았다가 클릭으로 열면 남은 값이 initialActiveIndex 를 덮어쓴다.
		const onCommit = vi.fn();
		render(<Probe onCommit={onCommit} initialActiveIndex={() => 2} />);

		const trigger = screen.getByRole("button");
		fireEvent.click(trigger);
		fireEvent.keyDown(trigger, { key: "Home" });
		fireEvent.keyDown(trigger, { key: "Escape" });

		fireEvent.click(trigger);
		fireEvent.keyDown(trigger, { key: "Enter" });

		expect(onCommit).toHaveBeenCalledWith(ITEMS[2]);
	});

	// ── 뮤테이션 테스트에서 살아남은 분기 ──────────────────────────────────────

	it("prevents the default action of every handled key except Tab", () => {
		render(<Probe />);
		const trigger = screen.getByRole("button", { name: "trigger" });
		// 닫힌 상태의 Enter·Space 는 열기, 열린 뒤 방향키·Home·End
		expect(fireEvent.keyDown(trigger, { key: "Enter" })).toBe(false);
		for (const key of ["ArrowDown", "ArrowUp", "Home", "End", " "]) {
			expect(fireEvent.keyDown(trigger, { key })).toBe(false);
		}
		fireEvent.click(trigger);
		const input = screen.getByLabelText("filter");
		for (const key of ["ArrowDown", "ArrowUp", "Enter"]) {
			expect(fireEvent.keyDown(input, { key })).toBe(false);
		}
		// Tab 은 닫기만 하고 브라우저 기본 이동을 막지 않는다 (APG)
		expect(fireEvent.keyDown(input, { key: "Tab" })).toBe(true);
		expect(screen.queryByLabelText("filter")).not.toBeInTheDocument();
	});

	it("closes on Tab from the trigger without blocking focus movement", () => {
		render(<Probe />);
		const trigger = screen.getByRole("button", { name: "trigger" });
		fireEvent.click(trigger);
		expect(fireEvent.keyDown(trigger, { key: "Tab" })).toBe(true);
		expect(screen.queryByLabelText("filter")).not.toBeInTheDocument();
	});

	it("does not open on arrow keys when there are no items", () => {
		render(<Probe items={[]} />);
		fireEvent.keyDown(screen.getByRole("button", { name: "trigger" }), { key: "ArrowDown" });
		expect(screen.queryByLabelText("filter")).not.toBeInTheDocument();
	});

	it("moves down from no active item to the first enabled item", () => {
		let api: ReturnType<typeof useListboxPopup<Item>> | undefined;
		render(
			<Probe
				expose={(p) => {
					api = p;
				}}
			/>,
		);
		fireEvent.click(screen.getByRole("button", { name: "trigger" }));
		act(() => api?.setActiveIndex(-1));
		act(() => api?.moveActive(1));
		expect(activeValue()).toBe("a");
	});

	it("stops after one lap when every item is disabled", () => {
		let api: ReturnType<typeof useListboxPopup<Item>> | undefined;
		render(
			<Probe
				items={[
					{ value: "x", disabled: true },
					{ value: "y", disabled: true },
				]}
				expose={(p) => {
					api = p;
				}}
			/>,
		);
		fireEvent.click(screen.getByRole("button", { name: "trigger" }));
		act(() => api?.moveActive(1));
		expect(activeValue()).toBeUndefined();
	});

	it("Home/End skip disabled ends, also while open", () => {
		const items = [
			{ value: "x", disabled: true },
			{ value: "a" },
			{ value: "b" },
			{ value: "y", disabled: true },
		];
		render(<Probe items={items} />);
		const trigger = screen.getByRole("button", { name: "trigger" });

		fireEvent.keyDown(trigger, { key: "End" });
		expect(activeValue()).toBe("b");
		fireEvent.keyDown(trigger, { key: "Home" });
		expect(activeValue()).toBe("a");
		fireEvent.keyDown(trigger, { key: "End" });
		expect(activeValue()).toBe("b");
	});

	it("End finds an enabled item at index 0", () => {
		render(<Probe items={[{ value: "a" }, { value: "b", disabled: true }]} />);
		fireEvent.keyDown(screen.getByRole("button", { name: "trigger" }), { key: "End" });
		expect(activeValue()).toBe("a");
	});

	it("does not carry an End pressed while open into the next open", () => {
		const onCommit = vi.fn();
		render(<Probe onCommit={onCommit} initialActiveIndex={() => 0} />);
		const trigger = screen.getByRole("button");
		fireEvent.click(trigger);
		fireEvent.keyDown(trigger, { key: "End" });
		fireEvent.keyDown(trigger, { key: "Escape" });

		fireEvent.click(trigger);
		fireEvent.keyDown(trigger, { key: "Enter" });
		expect(onCommit).toHaveBeenCalledWith(ITEMS[0]);
	});

	it("lets Home on a closed popup win over initialActiveIndex even at index 0", () => {
		render(<Probe initialActiveIndex={() => 2} />);
		fireEvent.keyDown(screen.getByRole("button", { name: "trigger" }), { key: "Home" });
		expect(activeValue()).toBe("a");
	});

	it("opens on the first enabled item when the first item is disabled", () => {
		render(<Probe items={[{ value: "x", disabled: true }, { value: "a" }]} />);
		fireEvent.click(screen.getByRole("button", { name: "trigger" }));
		expect(activeValue()).toBe("a");
	});

	it("keeps an active index of 0 across a new items identity even with initialActiveIndex", () => {
		const { rerender } = render(<Probe items={[...ITEMS]} initialActiveIndex={() => 2} />);
		const trigger = screen.getByRole("button", { name: "trigger" });
		fireEvent.click(trigger);
		fireEvent.keyDown(trigger, { key: "Home" });
		expect(activeValue()).toBe("a");

		rerender(<Probe items={[...ITEMS]} initialActiveIndex={() => 2} />);
		expect(activeValue()).toBe("a");
	});

	it("resets to initialActiveIndex when the items shrink past the active index", () => {
		const { rerender } = render(<Probe items={ITEMS} initialActiveIndex={() => 0} />);
		const trigger = screen.getByRole("button", { name: "trigger" });
		fireEvent.click(trigger);
		fireEvent.keyDown(trigger, { key: "End" });
		expect(activeValue()).toBe("c");

		const shrunk = [{ value: "a" }, { value: "b" }];
		rerender(<Probe items={shrunk} initialActiveIndex={(items) => items.length - 1} />);
		expect(activeValue()).toBe("b");
	});
});
