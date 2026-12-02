import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ListItem } from "./index";

describe("ListItem", () => {
	it("renders label text", () => {
		render(<ListItem label="Test Label" />);
		expect(screen.getByText("Test Label")).toBeInTheDocument();
	});

	it("renders overline when provided", () => {
		render(<ListItem label="Label" overline="Overline" />);
		expect(screen.getByText("Overline")).toBeInTheDocument();
	});

	it("renders supportingText when provided", () => {
		render(<ListItem label="Label" supportingText="Supporting" />);
		expect(screen.getByText("Supporting")).toBeInTheDocument();
	});

	it("renders metadata when provided", () => {
		render(<ListItem label="Label" metadata="Meta info" />);
		expect(screen.getByText("Meta info")).toBeInTheDocument();
	});

	it("renders leading element", () => {
		render(<ListItem label="Label" leadingElement={<span>Leading</span>} />);
		expect(screen.getByText("Leading")).toBeInTheDocument();
	});

	it("renders trailing element", () => {
		render(<ListItem label="Label" trailingElement={<span>Trailing</span>} />);
		expect(screen.getByText("Trailing")).toBeInTheDocument();
	});

	it("auto-aligns OneLine (label only) to middle", () => {
		const { container } = render(<ListItem label="Label" />);
		expect(container.firstChild).toHaveClass("list_item_align_middle");
	});

	it("auto-aligns two lines to middle so trailing controls line up across rows", () => {
		const { container } = render(<ListItem label="Label" supportingText="Sup" />);
		expect(container.firstChild).toHaveClass("list_item_align_middle");
	});

	it("auto-aligns three or more lines to top", () => {
		const { container } = render(<ListItem label="Label" supportingText="Sup" metadata="Meta" />);
		expect(container.firstChild).toHaveClass("list_item_align_top");
	});

	it("explicit alignment overrides auto", () => {
		const { container } = render(<ListItem label="Label" alignment="top" />);
		expect(container.firstChild).toHaveClass("list_item_align_top");
	});

	it("applies middle alignment class", () => {
		const { container } = render(<ListItem label="Label" alignment="middle" />);
		expect(container.firstChild).toHaveClass("list_item_align_middle");
	});

	it("applies disabled class and prevents click", () => {
		const handleClick = vi.fn();
		const { container } = render(<ListItem label="Label" disabled onClick={handleClick} />);
		expect(container.firstChild).toHaveClass("list_item_disabled");
		fireEvent.click(container.firstChild as Element);
		expect(handleClick).not.toHaveBeenCalled();
	});

	it("calls onClick when interactive and not disabled", () => {
		const handleClick = vi.fn();
		const { container } = render(<ListItem label="Label" onClick={handleClick} />);
		fireEvent.click(container.firstChild as Element);
		expect(handleClick).toHaveBeenCalledTimes(1);
	});

	it("applies interactive class when onClick is provided", () => {
		const { container } = render(<ListItem label="Label" onClick={() => {}} />);
		expect(container.firstChild).toHaveClass("list_item_interactive");
	});

	it("does not apply interactive class when onClick is not provided", () => {
		const { container } = render(<ListItem label="Label" />);
		expect(container.firstChild).not.toHaveClass("list_item_interactive");
	});

	it("sets role=button and tabIndex when interactive", () => {
		const { container } = render(<ListItem label="Label" onClick={() => {}} />);
		expect(container.firstChild).toHaveAttribute("role", "button");
		expect(container.firstChild).toHaveAttribute("tabindex", "0");
	});

	it("applies custom className", () => {
		const { container } = render(<ListItem label="Label" className="custom-class" />);
		expect(container.firstChild).toHaveClass("custom-class");
	});

	it("passes through HTML attributes", () => {
		render(<ListItem label="Label" data-testid="test-list-item" />);
		expect(screen.getByTestId("test-list-item")).toBeInTheDocument();
	});

	it("activates on Enter key when interactive", () => {
		const handleClick = vi.fn();
		const { container } = render(<ListItem label="Label" onClick={handleClick} />);
		fireEvent.keyDown(container.firstChild as Element, { key: "Enter" });
		expect(handleClick).toHaveBeenCalledTimes(1);
	});

	it("activates on Space key when interactive", () => {
		const handleClick = vi.fn();
		const { container } = render(<ListItem label="Label" onClick={handleClick} />);
		fireEvent.keyDown(container.firstChild as Element, { key: " " });
		expect(handleClick).toHaveBeenCalledTimes(1);
	});

	it("does not activate on Enter/Space when disabled", () => {
		const handleClick = vi.fn();
		const { container } = render(<ListItem label="Label" disabled onClick={handleClick} />);
		fireEvent.keyDown(container.firstChild as Element, { key: "Enter" });
		fireEvent.keyDown(container.firstChild as Element, { key: " " });
		expect(handleClick).not.toHaveBeenCalled();
	});

	// ── ReactNode 텍스트 슬롯 (string 호환) ─────────────────────────────

	it("renders ReactNode label inside the label slot", () => {
		const { container } = render(
			<ListItem label={<strong data-testid="rich-label">Rich</strong>} />,
		);
		expect(screen.getByTestId("rich-label")).toBeInTheDocument();
		expect(
			container.querySelector(".list_item_label")?.querySelector("strong"),
		).toBeInTheDocument();
	});

	it("renders ReactNode in overline / supportingText / metadata slots", () => {
		render(
			<ListItem
				overline={<span data-testid="ov">OV</span>}
				label="Label"
				supportingText={
					<a href="#x" data-testid="sup-link">
						지원 문서
					</a>
				}
				metadata={<em data-testid="meta">meta</em>}
			/>,
		);
		expect(screen.getByTestId("ov")).toBeInTheDocument();
		expect(screen.getByTestId("sup-link")).toBeInTheDocument();
		expect(screen.getByTestId("meta")).toBeInTheDocument();
	});

	it("counts a ReactNode overline as a line - with supporting text it is three lines (top)", () => {
		const { container } = render(
			<ListItem label="Label" overline={<span>OV</span>} supportingText="Sup" />,
		);
		expect(container.firstChild).toHaveClass("list_item_align_top");
	});

	it("keeps string slots working (backward compatibility)", () => {
		render(<ListItem overline="O" label="L" supportingText="S" metadata="M" />);
		expect(screen.getByText("O")).toBeInTheDocument();
		expect(screen.getByText("L")).toBeInTheDocument();
		expect(screen.getByText("S")).toBeInTheDocument();
		expect(screen.getByText("M")).toBeInTheDocument();
	});
	it("fires once while the key is held down", () => {
		// Card·MediaCard 와 같은 규칙 - keydown 반복으로 부수효과가 중복 실행되면 안 된다.
		const onClick = vi.fn();
		render(<ListItem label="항목" onClick={onClick} />);

		const item = screen.getByRole("button");
		fireEvent.keyDown(item, { key: "Enter" });
		fireEvent.keyDown(item, { key: "Enter", repeat: true });

		expect(onClick).toHaveBeenCalledTimes(1);
	});

	it("runs the consumer onKeyDown without losing key activation", () => {
		// `{...props}` 가 내부 핸들러 뒤에 펼쳐지면 소비자 onKeyDown 이 활성화를 통째로 덮었다.
		const onClick = vi.fn();
		const onKeyDown = vi.fn();
		render(<ListItem label="항목" onClick={onClick} onKeyDown={onKeyDown} />);

		fireEvent.keyDown(screen.getByRole("button"), { key: "Enter" });

		expect(onKeyDown).toHaveBeenCalledTimes(1);
		expect(onClick).toHaveBeenCalledTimes(1);
	});

	it("lets the consumer cancel activation with preventDefault", () => {
		const onClick = vi.fn();
		render(
			<ListItem label="항목" onClick={onClick} onKeyDown={(event) => event.preventDefault()} />,
		);

		fireEvent.keyDown(screen.getByRole("button"), { key: "Enter" });

		expect(onClick).not.toHaveBeenCalled();
	});

	it("does not activate on Space when the consumer set role=link", () => {
		// 링크에서 Space 는 스크롤이다. Card·MediaCard 와 같은 규칙.
		const onClick = vi.fn();
		render(<ListItem label="항목" onClick={onClick} role="link" />);

		const item = screen.getByRole("link");
		fireEvent.keyDown(item, { key: " " });
		expect(onClick).not.toHaveBeenCalled();

		fireEvent.keyDown(item, { key: "Enter" });
		expect(onClick).toHaveBeenCalledTimes(1);
	});

	// 안쪽 버튼의 키 · 클릭은 행 것이 아니다 (#983)
	it("lets an inner trailing button handle its own Enter and click", () => {
		const onRow = vi.fn();
		const onBtn = vi.fn();
		render(
			<ListItem
				label="행"
				onClick={onRow}
				trailingElement={
					<button type="button" onClick={onBtn}>
						더보기
					</button>
				}
			/>,
		);
		const btn = screen.getByRole("button", { name: "더보기" });
		const e = fireEvent.keyDown(btn, { key: "Enter" });
		expect(e).toBe(true); // preventDefault 되지 않았다 - 네이티브 버튼 활성화가 그대로 돈다
		fireEvent.click(btn);
		expect(onBtn).toHaveBeenCalledTimes(1);
		expect(onRow).not.toHaveBeenCalled();
		fireEvent.click(screen.getByText("행"));
		expect(onRow).toHaveBeenCalledTimes(1);
	});
});

describe("ListItem affordance", () => {
	it("shows a chevron on a clickable row without its own trailing element", () => {
		const { container, rerender } = render(<ListItem label="비밀번호 변경" onClick={() => {}} />);
		expect(container.querySelector(".list_item_chevron")).toBeInTheDocument();
		// 끝에 다른 요소가 있으면 그것이 이긴다
		rerender(<ListItem label="알림" onClick={() => {}} trailingElement={<span>켬</span>} />);
		expect(container.querySelector(".list_item_chevron")).not.toBeInTheDocument();
		// 누를 수 없는 줄에는 붙이지 않는다
		rerender(<ListItem label="버전" />);
		expect(container.querySelector(".list_item_chevron")).not.toBeInTheDocument();
		// 비활성 줄도 눌리지 않으니 붙이지 않는다
		rerender(<ListItem label="비밀번호 변경" onClick={() => {}} disabled />);
		expect(container.querySelector(".list_item_chevron")).not.toBeInTheDocument();
	});
});
