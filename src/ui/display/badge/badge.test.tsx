import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Badge } from "./index";

describe("Badge", () => {
	it("renders label children", () => {
		render(<Badge>New</Badge>);
		expect(screen.getByText("New")).toBeInTheDocument();
	});

	it("renders count number", () => {
		render(<Badge shape="count" count={5} />);
		expect(screen.getByText("5")).toBeInTheDocument();
	});

	it("caps count at max with '+'", () => {
		render(<Badge shape="count" count={150} max={99} />);
		expect(screen.getByText("99+")).toBeInTheDocument();
	});

	it("renders nothing for a zero or missing count", () => {
		const { container } = render(
			<>
				<Badge shape="count" count={0} />
				<Badge shape="count" />
			</>,
		);
		expect(container).toBeEmptyDOMElement();
	});

	it("reads a labelled count as an image", () => {
		render(<Badge shape="count" count={128} aria-label="읽지 않은 알림 128개" />);
		expect(screen.getByRole("img", { name: "읽지 않은 알림 128개" })).toHaveTextContent("99+");
	});

	it("renders empty dot", () => {
		const { container } = render(<Badge shape="dot" tone="error" />);
		const dot = container.firstChild as HTMLElement;
		expect(dot).toHaveClass("badge_shape_dot");
		expect(dot).toHaveClass("badge_variant_error");
		expect(dot.textContent).toBe("");
		expect(dot).not.toHaveAttribute("role");
	});

	it("reads a labelled dot as an image", () => {
		render(<Badge shape="dot" tone="success" aria-label="온라인" />);
		expect(screen.getByRole("img", { name: "온라인" })).toHaveClass("badge_shape_dot");
	});

	it("reads a dot named by aria-labelledby as an image", () => {
		render(
			<>
				<span id="status">자리 비움</span>
				<Badge shape="dot" tone="warning" aria-labelledby="status" />
			</>,
		);
		expect(screen.getByRole("img", { name: "자리 비움" })).toHaveClass("badge_shape_dot");
	});

	it("applies tone class", () => {
		const { container } = render(<Badge tone="success">OK</Badge>);
		expect(container.firstChild).toHaveClass("badge_variant_success");
	});

	it("default appearance is solid", () => {
		const { container } = render(<Badge tone="success">OK</Badge>);
		expect(container.firstChild).toHaveClass("badge_appearance_solid");
	});

	it("applies appearance=soft class when specified", () => {
		const { container } = render(
			<Badge tone="success" appearance="soft">
				+5%
			</Badge>,
		);
		expect(container.firstChild).toHaveClass("badge_appearance_soft");
		expect(container.firstChild).toHaveClass("badge_variant_success");
	});

	it("soft + accent tone uses accent_subtle bg via class", () => {
		const { container } = render(
			<Badge tone="accent" appearance="soft">
				New
			</Badge>,
		);
		expect(container.firstChild).toHaveClass("badge_appearance_soft");
		expect(container.firstChild).toHaveClass("badge_variant_accent");
	});
});
