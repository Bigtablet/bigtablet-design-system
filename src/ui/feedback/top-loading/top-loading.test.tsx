import { act, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { TopLoading } from "./index";

describe("TopLoading", () => {
	it("renders when isLoading is true", () => {
		render(<TopLoading isLoading={true} />);
		expect(screen.getByRole("progressbar")).toBeInTheDocument();
	});

	it("does not render when isLoading is false", () => {
		render(<TopLoading isLoading={false} />);
		expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
	});

	it("renders by default (isLoading defaults to true)", () => {
		render(<TopLoading />);
		expect(screen.getByRole("progressbar")).toBeInTheDocument();
	});

	it("has correct aria attributes", () => {
		render(<TopLoading />);
		const progressbar = screen.getByRole("progressbar");

		expect(progressbar).toHaveAttribute("aria-valuemin", "0");
		expect(progressbar).toHaveAttribute("aria-valuemax", "100");
		expect(progressbar).toHaveAttribute("aria-label", "페이지 로딩 중");
	});

	it("uses custom aria-label", () => {
		render(<TopLoading aria-label="Loading content" />);
		expect(screen.getByRole("progressbar")).toHaveAttribute("aria-label", "Loading content");
	});

	it("shows progress value when provided", () => {
		render(<TopLoading progress={50} />);
		expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "50");
	});

	it("does not have aria-valuenow in indeterminate mode", () => {
		render(<TopLoading />);
		expect(screen.getByRole("progressbar")).not.toHaveAttribute("aria-valuenow");
	});

	it("applies indeterminate class when progress is undefined", () => {
		const { container } = render(<TopLoading />);
		const bar = container.querySelector(".top_loading_bar");
		expect(bar).toHaveClass("top_loading_indeterminate");
	});

	it("does not apply indeterminate class when progress is provided", () => {
		const { container } = render(<TopLoading progress={30} />);
		const bar = container.querySelector(".top_loading_bar");
		expect(bar).not.toHaveClass("top_loading_indeterminate");
	});

	it("applies progress width when provided", () => {
		const { container } = render(<TopLoading progress={75} />);
		const bar = container.querySelector(".top_loading_bar");
		expect(bar).toHaveStyle({ width: "75%" });
	});

	it("applies default height", () => {
		const { container } = render(<TopLoading />);
		expect(container.firstChild).toHaveStyle({ height: "3px" });
	});

	it("applies custom height", () => {
		const { container } = render(<TopLoading height={5} />);
		expect(container.firstChild).toHaveStyle({ height: "5px" });
	});

	it("applies custom color", () => {
		const { container } = render(<TopLoading color="#ff0000" />);
		const bar = container.querySelector(".top_loading_bar");
		expect(bar).toHaveStyle({ backgroundColor: "#ff0000" });
	});

	it("fills to 100% and closes when loading ends", () => {
		const { rerender } = render(<TopLoading isLoading progress={40} />);
		rerender(<TopLoading isLoading={false} progress={40} />);
		// jsdom 에는 돌고 있는 transition 이 없어 같은 effect 에서 지워진다 - 브라우저에서는 채운 뒤 흐려진다
		expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
	});

	it("keeps the bar at 100% until the closing transition finishes", async () => {
		let finish = () => {};
		const finished = new Promise<void>((resolve) => {
			finish = resolve;
		});
		// jsdom 에는 getAnimations 가 없다 - 끝나지 않은 transition 하나를 돌려준다
		const spy = vi.fn(() => [{ finished }] as unknown as Animation[]);
		Object.defineProperty(Element.prototype, "getAnimations", { value: spy, configurable: true });
		try {
			const { rerender } = render(<TopLoading isLoading progress={40} />);
			rerender(<TopLoading isLoading={false} progress={40} />);
			const bar = screen.getByRole("progressbar");
			expect(bar).toHaveAttribute("data-state", "closed");
			expect(bar).toHaveAttribute("aria-valuenow", "100");
			expect(bar.firstChild).toHaveStyle({ width: "100%" });

			await act(async () => {
				finish();
				await finished;
			});
			expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
		} finally {
			delete (Element.prototype as { getAnimations?: unknown }).getAnimations;
		}
	});

	it("passes className and other HTML attributes to the root", () => {
		render(<TopLoading className="app_loading" data-testid="tl" />);
		expect(screen.getByTestId("tl")).toHaveClass("top_loading", "app_loading");
	});

	// 0~100 으로 자른다 (#982)
	it("clamps progress into 0-100", () => {
		const { rerender } = render(<TopLoading progress={140} />);
		expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
		rerender(<TopLoading progress={-5} />);
		expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");
	});
});
