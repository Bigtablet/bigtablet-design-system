import { act, fireEvent, render, screen } from "@testing-library/react";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { Textarea } from "./index";

describe("Textarea", () => {
	it("renders label + textarea", () => {
		render(<Textarea label="내용" />);
		expect(screen.getByText("내용")).toBeInTheDocument();
		expect(screen.getByRole("textbox")).toBeInTheDocument();
	});

	it("calls onValueChange on input (uncontrolled)", () => {
		const onChange = vi.fn();
		render(<Textarea label="내용" onValueChange={onChange} />);
		fireEvent.change(screen.getByRole("textbox"), { target: { value: "hello" } });
		expect(onChange).toHaveBeenCalledWith("hello");
	});

	it("controlled value reflects prop", () => {
		const { rerender } = render(<Textarea value="a" onValueChange={() => {}} />);
		expect(screen.getByRole("textbox")).toHaveValue("a");
		rerender(<Textarea value="ab" onValueChange={() => {}} />);
		expect(screen.getByRole("textbox")).toHaveValue("ab");
	});

	it("applies error class + aria-invalid", () => {
		const { container } = render(<Textarea label="내용" invalid />);
		expect(container.firstChild).toHaveClass("textarea_error");
		expect(screen.getByRole("textbox")).toHaveAttribute("aria-invalid", "true");
	});

	it("links supportingText via aria-describedby", () => {
		render(<Textarea label="내용" supportingText="도움말" />);
		const ta = screen.getByRole("textbox");
		const helpId = ta.getAttribute("aria-describedby");
		expect(helpId).toBeTruthy();
		expect(screen.getByText("도움말")).toHaveAttribute("id", helpId as string);
	});

	it("renders counter when showCounter + maxLength", () => {
		render(<Textarea label="내용" showCounter maxLength={100} defaultValue="abc" />);
		expect(screen.getByText("3/100")).toBeInTheDocument();
	});

	it("counter updates on input", () => {
		render(<Textarea label="내용" showCounter maxLength={10} />);
		fireEvent.change(screen.getByRole("textbox"), { target: { value: "hey" } });
		expect(screen.getByText("3/10")).toBeInTheDocument();
	});

	it("respects rows prop", () => {
		render(<Textarea label="내용" rows={5} />);
		expect(screen.getByRole("textbox")).toHaveAttribute("rows", "5");
	});

	it("disabled state", () => {
		const { container } = render(<Textarea label="내용" disabled />);
		expect(container.firstChild).toHaveClass("textarea_disabled");
		expect(screen.getByRole("textbox")).toBeDisabled();
	});

	it("delayed IME - onValueChange NOT called during composition", () => {
		const onChange = vi.fn();
		render(<Textarea label="내용" onValueChange={onChange} />);
		const ta = screen.getByRole("textbox");
		fireEvent.compositionStart(ta);
		fireEvent.change(ta, { target: { value: "ㅎ" } });
		expect(onChange).not.toHaveBeenCalled();
		fireEvent.compositionEnd(ta, { target: { value: "한" } });
		expect(onChange).toHaveBeenCalledWith("한");
	});

	it("immediate IME - onValueChange called during composition", () => {
		const onChange = vi.fn();
		render(<Textarea label="내용" imeStrategy="immediate" onValueChange={onChange} />);
		const ta = screen.getByRole("textbox");
		fireEvent.compositionStart(ta);
		fireEvent.change(ta, { target: { value: "ㅎ" } });
		expect(onChange).toHaveBeenCalledWith("ㅎ");
	});

	it("transformValue applied (non-composition)", () => {
		const onChange = vi.fn();
		render(
			<Textarea label="내용" transformValue={(v) => v.toUpperCase()} onValueChange={onChange} />,
		);
		fireEvent.change(screen.getByRole("textbox"), { target: { value: "abc" } });
		expect(onChange).toHaveBeenCalledWith("ABC");
	});

	it("controlled value does NOT override innerValue mid-composition", () => {
		// immediate + controlled: 조합 중 부모 value 가 되돌아와도 입력 중 글자 보존
		const { rerender } = render(
			<Textarea value="ㄱ" imeStrategy="immediate" onValueChange={() => {}} />,
		);
		const ta = screen.getByRole("textbox") as HTMLTextAreaElement;
		fireEvent.compositionStart(ta);
		fireEvent.change(ta, { target: { value: "가" } });
		// 부모가 조합 중 이전 value 로 re-render - 가드로 인해 innerValue 유지
		rerender(<Textarea value="ㄱ" imeStrategy="immediate" onValueChange={() => {}} />);
		expect(ta.value).toBe("가");
		// 조합 종료 후엔 정상 동기화
		fireEvent.compositionEnd(ta, { target: { value: "가" } });
		expect(ta.value).toBe("가");
	});

	it("does NOT emit onValueChange twice when compositionEnd is followed by duplicate onChange", () => {
		// 일부 브라우저는 compositionEnd 직후 같은 값으로 onChange 를 한 번 더 트리거 → 중복 방출 차단 검증
		const onChange = vi.fn();
		render(<Textarea onValueChange={onChange} />);
		const ta = screen.getByRole("textbox");
		fireEvent.compositionStart(ta);
		fireEvent.change(ta, { target: { value: "한" } }); // delayed - 조합 중 방출 X
		fireEvent.compositionEnd(ta, { target: { value: "한" } }); // 방출 1회
		fireEvent.change(ta, { target: { value: "한" } }); // 같은 값 재트리거 - 중복 차단
		expect(onChange).toHaveBeenCalledTimes(1);
		expect(onChange).toHaveBeenLastCalledWith("한");
	});

	it("calls onValueChange (canonical) on input", () => {
		const onValueChange = vi.fn();
		render(<Textarea label="내용" onValueChange={onValueChange} />);
		fireEvent.change(screen.getByRole("textbox"), { target: { value: "hello" } });
		expect(onValueChange).toHaveBeenCalledWith("hello");
	});

	// ── toolbar 슬롯 ────────────────────────────────────────────────────────

	describe("toolbar", () => {
		it("renders nothing extra when no toolbar is given", () => {
			const { container } = render(<Textarea label="설명" />);

			expect(container.querySelector(".textarea_toolbar")).toBeNull();
			// 컨테이너의 자식은 입력 wrap 하나뿐 - 기존 DOM 과 동일하다.
			const box = container.querySelector(".textarea_container");
			expect(box?.children).toHaveLength(1);
			expect(box?.firstElementChild).toHaveClass("textarea_input_wrap");
		});

		it("puts the toolbar inside the container, above the input", () => {
			// 컨테이너가 품어야 :focus-within 테두리가 툴바까지 감싼다. 밖에 두면 소비자가
			// 모서리와 포커스 링을 직접 맞춰야 했다.
			const { container } = render(
				<Textarea label="설명" toolbar={<button type="button">굵게</button>} />,
			);

			const box = container.querySelector(".textarea_container");
			expect(box?.children).toHaveLength(2);
			expect(box?.firstElementChild).toHaveClass("textarea_toolbar");
			expect(box?.lastElementChild).toHaveClass("textarea_input_wrap");
			expect(screen.getByRole("button", { name: "굵게" })).toBeInTheDocument();
		});

		it("blocks interaction with the toolbar while disabled", () => {
			// `_disabled` 스타일은 opacity 만 걸고 pointer-events 는 건드리지 않는다. inert 가
			// 없으면 비활성 필드의 툴바 버튼이 계속 포커스·클릭된다.
			// (jsdom 은 inert 의 포커스 차단을 구현하지 않아 속성 존재로 고정한다 - 실제 차단은
			//  Chromium 실측으로 확인했다.)
			const { container, rerender } = render(
				<Textarea label="설명" disabled toolbar={<button type="button">굵게</button>} />,
			);
			expect(container.querySelector(".textarea_toolbar")).toHaveAttribute("inert");

			rerender(<Textarea label="설명" toolbar={<button type="button">굵게</button>} />);
			expect(container.querySelector(".textarea_toolbar")).not.toHaveAttribute("inert");
		});

		it("keeps the toolbar inside the disabled dimming", () => {
			// `.textarea_disabled .textarea_container > *` 가 직접 자식만 흐리게 한다.
			// 툴바가 컨테이너 직계여야 입력과 같이 흐려진다.
			const { container } = render(
				<Textarea label="설명" disabled toolbar={<button type="button">굵게</button>} />,
			);

			const toolbar = container.querySelector(".textarea_toolbar");
			expect(toolbar?.parentElement).toHaveClass("textarea_container");
			expect(container.querySelector(".textarea")).toHaveClass("textarea_disabled");
		});
	});
	it("snaps back when the parent rejects the change", () => {
		// TextField 와 같은 계약 - 부모가 받아 주지 않으면 화면도 예전 값으로 돌아간다.
		const Parent = () => {
			const [v, setV] = React.useState("abc");
			return (
				<Textarea
					value={v}
					onValueChange={(next) => {
						if (next.length <= 3) setV(next);
					}}
				/>
			);
		};
		render(<Parent />);
		const input = screen.getByRole("textbox") as HTMLTextAreaElement;

		fireEvent.change(input, { target: { value: "abcd" } });

		expect(input.value).toBe("abc");
	});

	it("is not editable when a value is given with no handler", () => {
		// TextField 와 대칭 - 되돌려 주는 쪽이 없으면 글자가 남지 않는다.
		render(<Textarea value="fixed" />);
		const input = screen.getByRole("textbox") as HTMLTextAreaElement;

		fireEvent.change(input, { target: { value: "edited" } });

		expect(input.value).toBe("fixed");
	});

	it("does not snap back while an IME composition is in flight", () => {
		const Parent = () => {
			const [v, setV] = React.useState("");
			return <Textarea value={v} onValueChange={setV} />;
		};
		render(<Parent />);
		const input = screen.getByRole("textbox") as HTMLTextAreaElement;

		fireEvent.compositionStart(input);
		fireEvent.change(input, { target: { value: "ㅈ" } });
		expect(input.value).toBe("ㅈ");

		fireEvent.compositionEnd(input, { target: { value: "중" } });
		expect(input.value).toBe("중");
	});
});

describe("Textarea #986", () => {
	it("returns an uncontrolled value to the default on form.reset()", async () => {
		vi.useFakeTimers();
		const { container } = render(
			<form>
				<Textarea aria-label="메모" defaultValue="처음" />
			</form>,
		);
		const box = screen.getByRole("textbox") as HTMLTextAreaElement;
		fireEvent.change(box, { target: { value: "바뀜" } });
		(container.querySelector("form") as HTMLFormElement).reset();
		await act(async () => {
			await vi.runAllTimersAsync();
		});
		expect(box.value).toBe("처음");
		vi.useRealTimers();
	});

	it("keeps consumer composition handlers", () => {
		const onStart = vi.fn();
		const onEnd = vi.fn();
		render(<Textarea aria-label="메모" onCompositionStart={onStart} onCompositionEnd={onEnd} />);
		const box = screen.getByRole("textbox");
		fireEvent.compositionStart(box);
		fireEvent.compositionEnd(box);
		expect(onStart).toHaveBeenCalledTimes(1);
		expect(onEnd).toHaveBeenCalledTimes(1);
	});
});

// 미리 채운 값은 maxLength 를 지나 들어온다 - 칸 · 글자 수를 오류 상태로 둔다 (#1231)
describe("Textarea over maxLength", () => {
	it("marks a prefilled value longer than maxLength as invalid", () => {
		const { container } = render(
			<Textarea aria-label="메모" defaultValue={"가".repeat(12)} maxLength={10} showCounter />,
		);
		expect(screen.getByRole("textbox")).toHaveAttribute("aria-invalid", "true");
		expect(container.querySelector(".textarea_counter_over")).toHaveTextContent("12/10");
		expect(container.querySelector(".textarea_error")).not.toBeNull();
		// 글자 수는 aria-hidden 이라 이유를 설명으로 따로 읽힌다
		expect(screen.getByRole("textbox")).toHaveAccessibleDescription(
			"글자 수 한도 10자를 넘었습니다 (지금 12자)",
		);
	});

	it("stays valid within the limit", () => {
		const { container } = render(
			<Textarea aria-label="메모" defaultValue="가나" maxLength={10} showCounter />,
		);
		expect(screen.getByRole("textbox")).toHaveAttribute("aria-invalid", "false");
		expect(container.querySelector(".textarea_counter_over")).toBeNull();
	});
});
