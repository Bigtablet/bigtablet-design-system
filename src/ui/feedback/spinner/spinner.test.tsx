import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Spinner } from "./index";

describe("Spinner", () => {
	it("renders with default size", () => {
		render(<Spinner />);
		const spinner = screen.getByRole("status");
		expect(spinner).toBeInTheDocument();
		expect(spinner).toHaveStyle({ width: "24px", height: "24px" });
	});

	it("renders with custom size", () => {
		render(<Spinner size={48} />);
		const spinner = screen.getByRole("status");
		expect(spinner).toHaveStyle({ width: "48px", height: "48px" });
	});

	it("has correct accessibility attributes", () => {
		render(<Spinner />);
		const spinner = screen.getByRole("status");
		expect(spinner).toHaveAttribute("aria-label", "로딩 중");
	});

	it("takes aria-label, className and style like other components", () => {
		render(<Spinner aria-label="저장하는 중" className="my_spinner" style={{ color: "red" }} />);
		const spinner = screen.getByRole("status", { name: "저장하는 중" });
		expect(spinner).toHaveClass("spinner", "my_spinner");
		expect(spinner).toHaveStyle({ color: "rgb(255, 0, 0)", width: "24px" });
	});

	it("has spinner class", () => {
		render(<Spinner />);
		expect(screen.getByRole("status")).toHaveClass("spinner");
	});
});
