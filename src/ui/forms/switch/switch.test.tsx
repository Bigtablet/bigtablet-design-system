import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Field } from "../field";
import { Switch } from "./index";

describe("Switch", () => {
	it("renders with aria-label", () => {
		render(<Switch aria-label="Dark mode" />);
		expect(screen.getByRole("switch")).toHaveAttribute("aria-label", "Dark mode");
	});

	it("renders in off state by default", () => {
		render(<Switch aria-label="Switch" />);
		expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "false");
	});

	it("renders in on state when defaultChecked", () => {
		render(<Switch aria-label="Switch" defaultChecked />);
		expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "true");
	});

	it("toggles on click", () => {
		const onChange = vi.fn();
		render(<Switch aria-label="Switch" onCheckedChange={onChange} />);

		fireEvent.click(screen.getByRole("switch"));
		expect(onChange).toHaveBeenCalledWith(true);
	});

	it("toggles off when already on", () => {
		const onChange = vi.fn();
		render(<Switch aria-label="Switch" defaultChecked onCheckedChange={onChange} />);

		fireEvent.click(screen.getByRole("switch"));
		expect(onChange).toHaveBeenCalledWith(false);
	});

	it("is disabled when disabled prop is true", () => {
		render(<Switch aria-label="Switch" disabled />);
		expect(screen.getByRole("switch")).toBeDisabled();
	});

	it("does not toggle when disabled", () => {
		const onChange = vi.fn();
		render(<Switch aria-label="Switch" disabled onCheckedChange={onChange} />);

		fireEvent.click(screen.getByRole("switch"));
		expect(onChange).not.toHaveBeenCalled();
	});

	it("applies size class", () => {
		render(<Switch aria-label="Switch" size="md" />);
		expect(screen.getByRole("switch")).toHaveClass("switch_size_md");
	});

	it("applies switch_on class when checked", () => {
		render(<Switch aria-label="Switch" checked />);
		expect(screen.getByRole("switch")).toHaveClass("switch_on");
	});

	it("controlled mode works correctly", () => {
		const { rerender } = render(<Switch aria-label="Switch" checked={false} />);
		expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "false");

		rerender(<Switch aria-label="Switch" checked={true} />);
		expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "true");
	});

	it("forwards ref correctly", () => {
		const ref = vi.fn();
		render(<Switch aria-label="Switch" ref={ref} />);
		expect(ref).toHaveBeenCalled();
	});

	it("calls onChange but keeps controlled value in controlled mode", () => {
		const onChange = vi.fn();
		render(<Switch aria-label="Switch" checked={false} onCheckedChange={onChange} />);

		fireEvent.click(screen.getByRole("switch"));

		expect(onChange).toHaveBeenCalledWith(true);
		// Controlled: aria-checked stays at the prop value (false)
		expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "false");
	});

	it("calls onCheckedChange (canonical) on click", () => {
		const onCheckedChange = vi.fn();
		render(<Switch aria-label="Switch" onCheckedChange={onCheckedChange} />);
		fireEvent.click(screen.getByRole("switch"));
		expect(onCheckedChange).toHaveBeenCalledWith(true);
	});

	it("runs consumer onClick AND still toggles ({...props} spread must not replace toggle handler)", () => {
		const onClick = vi.fn();
		const onCheckedChange = vi.fn();
		render(<Switch aria-label="Switch" onClick={onClick} onCheckedChange={onCheckedChange} />);

		fireEvent.click(screen.getByRole("switch"));

		expect(onClick).toHaveBeenCalledTimes(1);
		expect(onCheckedChange).toHaveBeenCalledWith(true);
		expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "true");
	});

	it("skips toggling when consumer onClick calls preventDefault", () => {
		const onCheckedChange = vi.fn();
		render(
			<Switch
				aria-label="Switch"
				onClick={(e) => e.preventDefault()}
				onCheckedChange={onCheckedChange}
			/>,
		);

		fireEvent.click(screen.getByRole("switch"));

		expect(onCheckedChange).not.toHaveBeenCalled();
		expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "false");
	});

	it("announces the Field's required state", () => {
		// role="switch" 는 checkbox 의 하위 role 이라 aria-required 를 받는다
		// (axe 4.13 ariaRoles.switch.allowedAttrs).
		render(
			<Field name="alerts" label="알림" required>
				<Switch aria-label="알림" />
			</Field>,
		);

		expect(screen.getByRole("switch")).toHaveAttribute("aria-required", "true");
	});

	it("does not claim required when the Field is optional", () => {
		render(
			<Field name="alerts" label="알림">
				<Switch aria-label="알림" />
			</Field>,
		);

		expect(screen.getByRole("switch")).not.toHaveAttribute("aria-required");
	});
});
