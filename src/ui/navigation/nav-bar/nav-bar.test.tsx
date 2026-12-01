import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { NavBar, NavLink } from "./index";

describe("NavBar", () => {
	it("renders through `as` so a router Link can take over", () => {
		// `AnchorHTMLAttributes` 고정이던 것을 열었다(#588) - Button·SidebarItem 과 같은 계약.
		const Link = ({ href, children, ...rest }: { href?: string; children?: React.ReactNode }) => (
			<a data-testid="router-link" href={href} {...rest}>
				{children}
			</a>
		);

		render(
			<NavLink as={Link} href="/faq" active>
				FAQ
			</NavLink>,
		);

		const link = screen.getByTestId("router-link");
		expect(link).toHaveAttribute("href", "/faq");
		expect(link).toHaveClass("nav_bar_link", "nav_bar_link_active");
		expect(link).toHaveAttribute("aria-current", "page");
	});

	it("stays an anchor by default", () => {
		render(<NavLink href="/plain">기본</NavLink>);

		const link = screen.getByRole("link", { name: "기본" });
		expect(link.tagName).toBe("A");
		expect(link).not.toHaveAttribute("aria-current");
	});

	it("renders brand, links, and actions", () => {
		render(
			<NavBar brand={<div>Bigtablet</div>} actions={<button type="button">Sign in</button>}>
				<NavLink href="/about">About</NavLink>
				<NavLink href="/blog">Blog</NavLink>
			</NavBar>,
		);
		expect(screen.getByText("Bigtablet")).toBeInTheDocument();
		expect(screen.getByText("Sign in")).toBeInTheDocument();
		expect(screen.getByText("About")).toBeInTheDocument();
		expect(screen.getByText("Blog")).toBeInTheDocument();
	});

	it("marks active link with aria-current=page", () => {
		render(
			<NavBar>
				<NavLink href="/about" active>
					About
				</NavLink>
			</NavBar>,
		);
		expect(screen.getByText("About")).toHaveAttribute("aria-current", "page");
	});

	it("applies variant class", () => {
		const { container } = render(<NavBar variant="accent">test</NavBar>);
		expect(container.firstChild).toHaveClass("nav_bar_variant_accent");
	});

	it("applies sticky class", () => {
		const { container } = render(<NavBar sticky>test</NavBar>);
		expect(container.firstChild).toHaveClass("nav_bar_sticky");
	});

	describe("LocaleSwitcher", () => {
		const makeLocale = (onValueChange = vi.fn()) => ({
			current: "ko",
			options: [
				{ value: "ko", label: "한국어" },
				{ value: "en", label: "English" },
			],
			onValueChange,
		});

		it("opens menu with options on trigger click", () => {
			render(<NavBar locale={makeLocale()} />);
			fireEvent.click(screen.getByRole("button"));
			expect(screen.getByRole("menu")).toBeInTheDocument();
			expect(screen.getAllByRole("menuitemradio")).toHaveLength(2);
		});

		it("calls onValueChange and closes on option select", () => {
			const onValueChange = vi.fn();
			render(<NavBar locale={makeLocale(onValueChange)} />);
			fireEvent.click(screen.getByRole("button"));
			fireEvent.click(screen.getByRole("menuitemradio", { name: "English" }));
			expect(onValueChange).toHaveBeenCalledWith("en");
			expect(screen.queryByRole("menu")).not.toBeInTheDocument();
		});

		it("focuses first item on open and moves with ArrowDown", () => {
			render(<NavBar locale={makeLocale()} />);
			fireEvent.click(screen.getByRole("button"));
			const items = screen.getAllByRole("menuitemradio");
			expect(items[0]).toHaveFocus();
			fireEvent.keyDown(screen.getByRole("menu"), { key: "ArrowDown" });
			expect(items[1]).toHaveFocus();
		});

		it("trigger has an accessible name matching the visible label", () => {
			render(<NavBar locale={makeLocale()} />);
			expect(screen.getByRole("button", { name: "한국어" })).toBeInTheDocument();
		});

		it("trigger keeps an accessible name when showLabel is false", () => {
			render(<NavBar locale={{ ...makeLocale(), showLabel: false }} />);
			const trigger = screen.getByRole("button", { name: "한국어" });
			// 라벨 텍스트는 렌더되지 않지만 접근성 이름은 남아 있어야 한다.
			expect(trigger).toHaveTextContent("");
			expect(trigger).toHaveAttribute("aria-label", "한국어");
		});

		it("falls back to the uppercased current code when no option matches", () => {
			render(<NavBar locale={{ current: "ja", options: [], showLabel: false }} />);
			expect(screen.getByRole("button", { name: "JA" })).toBeInTheDocument();
		});

		it("aria-label overrides the derived accessible name", () => {
			render(<NavBar locale={{ ...makeLocale(), showLabel: false, "aria-label": "언어 선택" }} />);
			expect(screen.getByRole("button", { name: "언어 선택" })).toBeInTheDocument();
		});

		it("Escape closes and returns focus to the trigger", () => {
			render(<NavBar locale={makeLocale()} />);
			const trigger = screen.getByRole("button");
			fireEvent.click(trigger);
			fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
			expect(screen.queryByRole("menu")).not.toBeInTheDocument();
			expect(trigger).toHaveFocus();
		});
	});

	it("LocaleSwitcher calls onValueChange (canonical) on select", () => {
		const onValueChange = vi.fn();
		render(
			<NavBar
				locale={{
					current: "ko",
					options: [
						{ value: "ko", label: "한국어" },
						{ value: "en", label: "English" },
					],
					onValueChange,
				}}
			/>,
		);
		fireEvent.click(screen.getByRole("button"));
		fireEvent.click(screen.getByRole("menuitemradio", { name: "English" }));
		expect(onValueChange).toHaveBeenCalledWith("en");
	});

	// 링크가 나중에 생겨도 인디케이터를 그린다 (#984)
	it("draws the indicator when links appear after mount", () => {
		const { container, rerender } = render(<NavBar brand="BT" />);
		expect(container.querySelector(".nav_bar_indicator")).toBeNull();
		rerender(
			<NavBar brand="BT">
				<NavLink href="/" active>
					홈
				</NavLink>
			</NavBar>,
		);
		expect(container.querySelector(".nav_bar_indicator")).not.toBeNull();
	});

	it("names its link landmark", () => {
		const { rerender } = render(
			<NavBar>
				<NavLink href="/">홈</NavLink>
			</NavBar>,
		);
		expect(screen.getByRole("navigation", { name: "상단 메뉴" })).toBeInTheDocument();
		rerender(
			<NavBar navLabel="사이트 메뉴">
				<NavLink href="/">홈</NavLink>
			</NavBar>,
		);
		expect(screen.getByRole("navigation", { name: "사이트 메뉴" })).toBeInTheDocument();
	});
});
