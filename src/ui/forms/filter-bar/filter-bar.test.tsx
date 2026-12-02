import { fireEvent, render, screen } from "@testing-library/react";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { LocaleProvider } from "../../system/locale-provider";
import { TextField } from "../text-field";
import { FilterBar } from "./index";

type SubmitFilterBarProps = Extract<
	React.ComponentProps<typeof FilterBar>,
	{ submitMode?: "submit" }
>;

const setup = (props: Partial<SubmitFilterBarProps> = {}) => {
	const onSubmit = vi.fn();
	const utils = render(
		<FilterBar onSubmit={onSubmit} {...props}>
			<TextField label="이름" />
		</FilterBar>,
	);
	return { onSubmit, ...utils };
};

describe("FilterBar", () => {
	it("is a search landmark form that submits on Enter without navigating", () => {
		const { onSubmit } = setup();
		const form = screen.getByRole("search");
		expect(form.tagName).toBe("FORM");
		const submitEvent = new Event("submit", { bubbles: true, cancelable: true });
		form.dispatchEvent(submitEvent);
		expect(submitEvent.defaultPrevented).toBe(true);
		expect(onSubmit).toHaveBeenCalledTimes(1);
	});

	it("submits from the search button", () => {
		const { onSubmit } = setup();
		fireEvent.click(screen.getByRole("button", { name: "검색" }));
		expect(onSubmit).toHaveBeenCalledTimes(1);
	});

	it("omits submit controls and prevents form submission in instant mode", () => {
		const onReset = vi.fn();
		render(
			<FilterBar submitMode="instant" onReset={onReset}>
				<TextField label="이름" />
			</FilterBar>,
		);

		expect(screen.queryByRole("button", { name: "검색" })).toBeNull();
		expect(screen.getByRole("button", { name: "초기화" })).toBeInTheDocument();
		const form = screen.getByRole("search");
		const submitEvent = new Event("submit", { bubbles: true, cancelable: true });
		form.dispatchEvent(submitEvent);
		expect(submitEvent.defaultPrevented).toBe(true);
	});

	it("omits the actions container when instant mode has no reset", () => {
		render(
			<FilterBar submitMode="instant">
				<TextField label="이름" />
			</FilterBar>,
		);

		expect(document.querySelector(".filter_bar_actions")).toBeNull();
	});

	it("blocks Enter and the button when canSubmit is false or disabled", () => {
		for (const blocked of [{ canSubmit: false }, { disabled: true }]) {
			const { onSubmit, unmount } = setup(blocked);
			expect(screen.getByRole("button", { name: "검색" })).toBeDisabled();
			fireEvent.submit(screen.getByRole("search"));
			expect(onSubmit).not.toHaveBeenCalled();
			unmount();
		}
	});

	it("keeps the button focusable while loading but blocks submitting", () => {
		const { onSubmit } = setup({ isLoading: true });
		const button = screen.getByRole("button", { name: "검색" });
		button.focus();
		// disabled 로 바꾸면 포커스가 body 로 빠진다 - aria-disabled 로 막는다
		expect(button).toBeEnabled();
		expect(button).toHaveAttribute("aria-disabled", "true");
		expect(button).toHaveFocus();
		fireEvent.click(button);
		fireEvent.submit(screen.getByRole("search"));
		expect(onSubmit).not.toHaveBeenCalled();
	});

	it("marks the form busy and shows a decorative spinner while loading", () => {
		setup({ isLoading: true });
		expect(screen.getByRole("search")).toHaveAttribute("aria-busy", "true");
		// 이름이 "검색" 그대로 - 스피너 라벨이 붙어 "검색 검색" 이 되지 않는다
		const button = screen.getByRole("button", { name: "검색" });
		expect(button.querySelector("[aria-hidden='true'] [role='status']")).not.toBeNull();
		expect(screen.queryByRole("status")).toBeNull();
	});

	it("shows a reset button only with onReset and keeps it apart from submit", () => {
		const { rerender, onSubmit } = setup();
		expect(screen.queryByRole("button", { name: "초기화" })).toBeNull();

		const onReset = vi.fn();
		rerender(
			<FilterBar onSubmit={onSubmit} onReset={onReset}>
				<TextField label="이름" />
			</FilterBar>,
		);
		const reset = screen.getByRole("button", { name: "초기화" });
		expect(reset).toHaveAttribute("type", "button");
		fireEvent.click(reset);
		expect(onReset).toHaveBeenCalledTimes(1);
		expect(onSubmit).not.toHaveBeenCalled();
	});

	it("disables reset on its own with canReset=false, and both with disabled", () => {
		const { rerender, onSubmit } = setup({ onReset: () => {}, canReset: false });
		expect(screen.getByRole("button", { name: "초기화" })).toBeDisabled();
		expect(screen.getByRole("button", { name: "검색" })).toBeEnabled();

		rerender(
			<FilterBar onSubmit={onSubmit} onReset={() => {}} disabled>
				<TextField label="이름" />
			</FilterBar>,
		);
		expect(screen.getByRole("button", { name: "초기화" })).toBeDisabled();
		expect(screen.getByRole("button", { name: "검색" })).toBeDisabled();
	});

	it("takes button labels from props or the locale catalog", () => {
		const { unmount } = setup({ onReset: () => {}, submitLabel: "조회", resetLabel: "비우기" });
		expect(screen.getByRole("button", { name: "조회" })).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "비우기" })).toBeInTheDocument();
		unmount();

		render(
			<LocaleProvider locale="en">
				<FilterBar onSubmit={() => {}} onReset={() => {}}>
					<TextField label="Name" />
				</FilterBar>
			</LocaleProvider>,
		);
		expect(screen.getByRole("button", { name: "Search" })).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Reset" })).toBeInTheDocument();
	});

	it("sets the field minimum width and forwards className, style and attributes", () => {
		const { rerender, onSubmit } = setup({
			className: "x",
			style: { color: "red" },
			"aria-label": "회원 필터",
		});
		const form = screen.getByRole("search", { name: "회원 필터" });
		expect(form).toHaveClass("filter_bar", "x");
		expect(form.style.getPropertyValue("--filter-bar-field-min")).toBe("200px");
		expect(form.style.color).toBe("red");

		rerender(
			<FilterBar onSubmit={onSubmit} fieldMinWidth="12rem">
				<TextField label="이름" />
			</FilterBar>,
		);
		expect(screen.getByRole("search").style.getPropertyValue("--filter-bar-field-min")).toBe(
			"12rem",
		);
	});
});

// 초기화하면 버튼이 비활성으로 바뀐다 - 포커스가 그 버튼에 남으면 body 로 빠졌다. 첫 필터 칸으로 옮긴다 (#1231)
describe("FilterBar reset focus", () => {
	it("moves focus to the first filter field after reset", () => {
		const Demo = () => {
			const [q, setQ] = React.useState("홍길동");
			return (
				<FilterBar
					aria-label="필터"
					onSubmit={() => {}}
					onReset={() => setQ("")}
					canReset={q !== ""}
				>
					<TextField aria-label="검색어" value={q} onValueChange={setQ} />
				</FilterBar>
			);
		};
		render(<Demo />);
		const reset = screen.getByRole("button", { name: "초기화" });
		reset.focus();
		// 키보드(Enter · Space)로 생긴 click 은 detail 0
		fireEvent.click(reset, { detail: 0 });
		expect(reset).toBeDisabled();
		expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "검색어" }));
	});

	it("does not move focus on a pointer click - no surprise virtual keyboard on mobile", () => {
		const Demo = () => {
			const [q, setQ] = React.useState("홍길동");
			return (
				<FilterBar
					aria-label="필터"
					onSubmit={() => {}}
					onReset={() => setQ("")}
					canReset={q !== ""}
				>
					<TextField aria-label="검색어" value={q} onValueChange={setQ} />
				</FilterBar>
			);
		};
		render(<Demo />);
		fireEvent.click(screen.getByRole("button", { name: "초기화" }), { detail: 1 });
		expect(document.activeElement).not.toBe(screen.getByRole("textbox", { name: "검색어" }));
	});

	it("leaves focus on reset when the button stays enabled", () => {
		render(
			<FilterBar aria-label="필터" onSubmit={() => {}} onReset={() => {}}>
				<TextField aria-label="검색어" />
			</FilterBar>,
		);
		const reset = screen.getByRole("button", { name: "초기화" });
		reset.focus();
		fireEvent.click(reset, { detail: 0 });
		expect(reset).toBeEnabled();
		expect(document.activeElement).toBe(reset);
	});

	it("forgets a keyboard press the parent ignored - a later pointer reset keeps focus put", () => {
		const Demo = () => {
			const [q, setQ] = React.useState("홍길동");
			// 첫 누름은 상태를 안 바꿔 다시 그리지 않는다 (커밋 없음)
			const presses = React.useRef(0);
			return (
				<FilterBar
					aria-label="필터"
					onSubmit={() => {}}
					onReset={() => {
						presses.current += 1;
						if (presses.current > 1) setQ("");
					}}
					canReset={q !== ""}
				>
					<TextField aria-label="검색어" value={q} onValueChange={setQ} />
				</FilterBar>
			);
		};
		render(<Demo />);
		const reset = screen.getByRole("button", { name: "초기화" });
		reset.focus();
		fireEvent.click(reset, { detail: 0 });
		expect(reset).toBeEnabled();
		fireEvent.click(reset, { detail: 1 });
		expect(reset).toBeDisabled();
		expect(document.activeElement).not.toBe(screen.getByRole("textbox", { name: "검색어" }));
	});

	it("moves focus after a parent that shows loading before resetting", async () => {
		const Demo = () => {
			const [q, setQ] = React.useState("홍길동");
			const [loading, setLoading] = React.useState(false);
			return (
				<FilterBar
					aria-label="필터"
					onSubmit={() => {}}
					isLoading={loading}
					onReset={() => {
						setLoading(true);
						setTimeout(() => {
							setQ("");
							setLoading(false);
						}, 10);
					}}
					canReset={q !== ""}
				>
					<TextField aria-label="검색어" value={q} onValueChange={setQ} />
				</FilterBar>
			);
		};
		render(<Demo />);
		const reset = screen.getByRole("button", { name: "초기화" });
		reset.focus();
		fireEvent.click(reset, { detail: 0 });
		await vi.waitFor(() =>
			expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "검색어" })),
		);
	});
});
