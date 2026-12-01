import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Sidebar, SidebarItem, SidebarSection } from "./index";

/** Next.js `Link` 대역. 라우터 링크는 결국 `<a>` 를 렌더하는 컴포넌트다. */
const RouterLink = ({
	href,
	children,
	...rest
}: {
	href: string;
	children?: React.ReactNode;
} & React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
	<a data-router="true" href={href} {...rest}>
		{children}
	</a>
);

describe("Sidebar", () => {
	it("renders header, items, and footer", () => {
		render(
			<Sidebar header={<div>Logo</div>} footer={<div>Profile</div>}>
				<SidebarItem>홈</SidebarItem>
				<SidebarItem>사용자</SidebarItem>
			</Sidebar>,
		);
		expect(screen.getByText("Logo")).toBeInTheDocument();
		expect(screen.getByText("Profile")).toBeInTheDocument();
		expect(screen.getByText("홈")).toBeInTheDocument();
		expect(screen.getByText("사용자")).toBeInTheDocument();
	});

	it("applies active aria-current=page", () => {
		render(
			<Sidebar>
				<SidebarItem active>현재</SidebarItem>
			</Sidebar>,
		);
		expect(screen.getByRole("button", { name: "현재" })).toHaveAttribute("aria-current", "page");
	});

	it("calls onClick when item clicked", () => {
		const onClick = vi.fn();
		render(
			<Sidebar>
				<SidebarItem onClick={onClick}>홈</SidebarItem>
			</Sidebar>,
		);
		fireEvent.click(screen.getByRole("button", { name: "홈" }));
		expect(onClick).toHaveBeenCalled();
	});

	it("renders as anchor when as='a' and href provided", () => {
		render(
			<Sidebar>
				<SidebarItem as="a" href="/dashboard">
					대시보드
				</SidebarItem>
			</Sidebar>,
		);
		const link = screen.getByText("대시보드").closest("a");
		expect(link).toHaveAttribute("href", "/dashboard");
	});

	it("renders section label", () => {
		render(
			<Sidebar>
				<SidebarSection label="Main">
					<SidebarItem>홈</SidebarItem>
				</SidebarSection>
			</Sidebar>,
		);
		expect(screen.getByText("Main")).toBeInTheDocument();
	});

	it("gives an icon-less item its first letter for the collapsed rail", () => {
		// 접으면 라벨이 숨는다 - 아이콘이 없으면 빈 알약만 남아 첫 글자를 아이콘 자리에 둔다 (#1091)
		const { container } = render(
			<Sidebar collapsed>
				<SidebarItem>대시보드</SidebarItem>
				<SidebarItem icon={<svg />}>주문</SidebarItem>
			</Sidebar>,
		);
		const initials = container.querySelectorAll(".sidebar_item_initial");
		expect(initials).toHaveLength(1);
		expect(initials[0]).toHaveAttribute("data-initial", "대");
		expect(initials[0]).toHaveAttribute("aria-hidden", "true");
		// 접근성 이름은 라벨 그대로
		expect(screen.getByRole("button", { name: "대시보드" })).toBeInTheDocument();
	});

	it("applies collapsed class", () => {
		const { container } = render(
			<Sidebar collapsed>
				<SidebarItem>홈</SidebarItem>
			</Sidebar>,
		);
		expect(container.firstChild).toHaveClass("sidebar_collapsed");
	});

	it("applies sidebar_static modifier when mode='static'", () => {
		const { container } = render(
			<Sidebar mode="static">
				<SidebarItem>홈</SidebarItem>
			</Sidebar>,
		);
		expect(container.firstChild).toHaveClass("sidebar_static");
	});

	it("does NOT apply sidebar_static by default (auto mode)", () => {
		const { container } = render(
			<Sidebar>
				<SidebarItem>홈</SidebarItem>
			</Sidebar>,
		);
		expect(container.firstChild).not.toHaveClass("sidebar_static");
	});

	it("renders a component given to as", () => {
		// 리터럴 유니온이었을 때는 Next 앱에서 사이드바 항목을 라우터 링크로 만들 수 없었다.
		render(
			<SidebarItem as={RouterLink} href="/orders" active>
				주문
			</SidebarItem>,
		);

		const link = screen.getByRole("link", { name: "주문" });
		expect(link).toHaveAttribute("data-router", "true");
		expect(link).toHaveClass("sidebar_item", "sidebar_item_active");
		expect(link).toHaveAttribute("aria-current", "page");
	});

	it("still infers an anchor from href alone", () => {
		render(<SidebarItem href="/orders">주문</SidebarItem>);

		expect(screen.getByRole("link", { name: "주문" })).toHaveAttribute("href", "/orders");
	});

	// 타입 레벨 회귀 방지 - `as="a"` 는 `href` 를 요구해야 한다(판별 유니온 시절 계약).
	// 아래 무시 지시자가 "불필요"로 판정되면 tsc 가 실패하므로 이 단언은 tsc 가 검증한다.
	it("requires href when as is a at the type level", () => {
		// @ts-expect-error - `as="a"` 에 href 가 없으면 타입 에러여야 한다.
		const hrefless = <SidebarItem as="a">주문</SidebarItem>;
		expect(hrefless).toBeTruthy();
	});

	it("uses native disabled on a button item", () => {
		render(<SidebarItem disabled>주문</SidebarItem>);

		expect(screen.getByRole("button", { name: "주문" })).toBeDisabled();
	});

	it("blocks a disabled link item without native disabled", () => {
		// anchor·커스텀 컴포넌트에는 native disabled 가 없다 - 그냥 넘기면 조용히 무시되고
		// 비활성 항목이 눌린다. Button·BottomNavItem 과 같은 규칙으로 막는다.
		const onClick = vi.fn();
		const onAncestorClick = vi.fn();
		render(
			// biome-ignore lint/a11y/useKeyWithClickEvents: 전파 차단을 보려면 상위 클릭 대상이 필요하다
			<div onClick={onAncestorClick}>
				<SidebarItem as={RouterLink} href="/orders" disabled onClick={onClick}>
					주문
				</SidebarItem>
			</div>,
		);

		const link = screen.getByRole("link", { name: "주문" });
		expect(link).toHaveAttribute("aria-disabled", "true");
		expect(link).toHaveAttribute("tabindex", "-1");
		expect(link).not.toHaveAttribute("disabled");

		fireEvent.click(link);
		expect(onClick).not.toHaveBeenCalled();
		// native disabled button 은 click 이 아예 안 난다 - 상위 핸들러도 실행되지 않아야 한다.
		expect(onAncestorClick).not.toHaveBeenCalled();
	});
});

describe("SidebarItem title when collapsed", () => {
	// 접으면 아이콘만 남는다 - 마우스로도 이름을 알 수 있게 title 을 띄운다
	it("shows the label as a title only while collapsed", () => {
		const { rerender } = render(
			<Sidebar collapsed>
				<SidebarItem icon={<svg />}>주문</SidebarItem>
			</Sidebar>,
		);
		expect(screen.getByRole("button", { name: "주문" })).toHaveAttribute("title", "주문");
		rerender(
			<Sidebar collapsed={false}>
				<SidebarItem icon={<svg />}>주문</SidebarItem>
			</Sidebar>,
		);
		expect(screen.getByRole("button", { name: "주문" })).not.toHaveAttribute("title");
	});

	// NavBar 와 함께 쓰면 이름 없는 <nav> 가 둘이라 스크린리더 리전 목록에서 가를 수 없었다
	it("names its navigation landmark", () => {
		const { rerender } = render(
			<Sidebar>
				<SidebarItem>주문</SidebarItem>
			</Sidebar>,
		);
		expect(screen.getByRole("navigation", { name: "사이드 메뉴" })).toBeInTheDocument();
		rerender(
			<Sidebar navLabel="관리 메뉴">
				<SidebarItem>주문</SidebarItem>
			</Sidebar>,
		);
		expect(screen.getByRole("navigation", { name: "관리 메뉴" })).toBeInTheDocument();
	});
});
