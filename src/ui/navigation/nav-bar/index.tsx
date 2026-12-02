"use client";

import { ChevronDown, Globe } from "lucide-react";
import type * as React from "react";
import { useEffect, useId, useRef, useState } from "react";
import { iconSize } from "../../../styles/icon";
import { cn, revealInline, type SafeHTMLProps, useSafeLayoutEffect } from "../../../utils";
import type { PolymorphicProps } from "../../../utils/polymorphic";
import { useTopInset } from "../../../utils/use-top-inset";
import { useLocaleText } from "../../system/locale-provider";
import "./style.scss";

export type NavBarVariant = "default" | "transparent" | "accent";
export type NavBarLayout = "contained" | "fluid";

export interface NavBarLocaleOption {
	value: string;
	label: string;
}

export interface NavBarLocaleConfig {
	/** 현재 선택된 locale 값 (예: "ko") */
	current: string;
	/** 가능한 옵션 */
	options: NavBarLocaleOption[];
	/** locale 변경 콜백 (canonical) */
	onValueChange?: (next: string) => void;
	/** 트리거에 현재 언어 라벨을 보일지 (기본값: true). 라벨은 옵션의 label, 없으면 short code */
	showLabel?: boolean;
	/**
	 * locale 트리거 버튼의 접근성 이름 (기본값: 현재 옵션의 label, 없으면 `current` 대문자).
	 * `showLabel` 이 false 면 버튼 안이 아이콘뿐이라 이 값이 유일한 접근성 이름이 된다.
	 *
	 * ⚠️ `showLabel` 이 true(기본값)일 때는 이 값이 화면에 보이는 라벨을 덮어쓰므로,
	 * 보이는 라벨 텍스트를 **포함**하는 문자열이어야 한다. 그렇지 않으면 음성 제어 사용자가
	 * 보이는 대로 말해도 버튼이 잡히지 않는다 (WCAG 2.1 SC 2.5.3 Label in Name 위반).
	 */
	"aria-label"?: string;
}

export interface NavBarProps extends SafeHTMLProps<React.HTMLAttributes<HTMLElement>> {
	/** 왼쪽 brand/로고 영역 */
	brand?: React.ReactNode;
	/** 중앙 또는 우측의 검색 영역 (TextField 등) */
	searchSlot?: React.ReactNode;
	/** 오른쪽 액션 영역 (IconButton, primary CTA Button 등) */
	actions?: React.ReactNode;
	/** i18n locale switcher (Globe 아이콘 + 드롭다운) */
	locale?: NavBarLocaleConfig;
	/** 우측 프로필 영역 (Avatar/ProfileButton) */
	profile?: React.ReactNode;
	/** actions / locale 와 profile 사이 수직 divider 표시 (기본 true, profile 있을 때만 표시) */
	divider?: boolean;
	/** 시각 variant - default(흰 bg + 회색 border), transparent(투명, hero 위에), accent(검정 bg) */
	variant?: NavBarVariant;
	/** 레이아웃 - contained(max 1200, marketing) / fluid(full width, admin/dashboard) */
	layout?: NavBarLayout;
	/** sticky 고정 여부 */
	sticky?: boolean;
	/** 링크 영역 `<nav>` 랜드마크 이름 (기본 "상단 메뉴"). Sidebar 와 함께 쓰면 스크린리더 리전 목록에서 둘을 가른다 */
	navLabel?: string;
}

/**
 * 페이지 상단 네비게이션 바. 마케팅/B2C 헤더 + admin/dashboard 헤더 둘 다 지원.
 *
 * @example marketing
 * ```tsx
 * <NavBar brand={<Logo />} actions={<Button>로그인</Button>}>
 *   <NavLink href="/about">About</NavLink>
 *   <NavLink href="/blog" active>Blog</NavLink>
 * </NavBar>
 * ```
 *
 * @example admin/dashboard
 * ```tsx
 * <NavBar
 *   brand={<OrgButton />}
 *   searchSlot={<TextField placeholder="검색" />}
 *   actions={<IconButton icon={Calendar} aria-label="캘린더" />}
 *   locale={{ current: "ko", options: [...], onValueChange: setLocale }}
 *   profile={<Avatar name="홍길동" />}
 * />
 * ```
 */
export const NavBar = ({
	brand,
	searchSlot,
	actions,
	locale,
	profile,
	divider = true,
	variant = "default",
	layout = "contained",
	sticky = false,
	navLabel,
	className,
	children,
	...props
}: NavBarProps) => {
	const t = useLocaleText();
	const showDivider = divider && !!profile && (!!actions || !!locale || !!searchSlot);

	// active underline indicator - children NavLink의 active 위치/너비를 측정해서 sliding bar로 표시
	const linksRef = useRef<HTMLElement>(null);
	const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null);
	const [hasMounted, setHasMounted] = useState(false);

	// 링크 영역(<nav>)은 children 이 있을 때만 그려진다 - 처음에 비어 있다가 권한 확인 뒤 링크가 생기면
	// 그때 다시 붙어야 한다. 빈 deps 였을 때는 한 번도 재지 않아 인디케이터가 그려지지 않았다 (#984)
	const hasLinks = !!children;
	// hasLinks 는 <nav> 가 새로 붙었다는 신호로만 쓴다 (useSafeLayoutEffect 는 의존성 lint 대상이 아니다)
	useSafeLayoutEffect(() => {
		const links = linksRef.current;
		if (!links) return;

		// 좁은 화면에서 링크가 칸 밖으로 밀려나도 스크롤바를 숨겨 두어 "메뉴가 더 있다" 는 표시가 없었다 -
		// 잘린 쪽 끝을 흐리게 하는 표시를 단다 (React 가 다루지 않는 data-* 라 리렌더에 지워지지 않는다)
		const markEdges = () => {
			links.dataset.fadeStart = String(links.scrollLeft > 1);
			links.dataset.fadeEnd = String(links.scrollLeft + links.clientWidth < links.scrollWidth - 1);
		};

		const update = () => {
			markEdges();
			const active = links.querySelector<HTMLElement>(".nav_bar_link_active");
			if (active) {
				setIndicator({ left: active.offsetLeft, width: active.offsetWidth });
				// 링크 영역이 가로로 스크롤될 때 활성 링크가 잘린 자리에 있으면 보이게 옮긴다
				revealInline(links, active);
				markEdges();
			} else {
				setIndicator(null);
			}
		};

		update();
		// 첫 mount는 transition 없이 즉시 위치 (깜빡임 방지)
		const mountTimer = setTimeout(() => setHasMounted(true), 50);

		// childList·characterData 도 본다. 링크가 나중에 끼어들면(권한 확인 후 Admin 추가 등)
		// 활성 링크가 옆으로 밀리는데 class 도 aria-current 도 바뀌지 않고, `.nav_bar_links` 는
		// `flex: 1` 이라 박스도 그대로여서 ResizeObserver 가 발화하지 않는다.
		const mo = new MutationObserver(update);
		mo.observe(links, {
			subtree: true,
			attributes: true,
			attributeFilter: ["class", "aria-current"],
			childList: true,
			characterData: true,
		});

		// jsdom 등 ResizeObserver 미지원 환경 안전 처리
		const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
		ro?.observe(links);

		const handleResize = () => update();
		window.addEventListener("resize", handleResize);
		links.addEventListener("scroll", markEdges, { passive: true });

		// 웹폰트가 마운트 뒤에 들어오면 링크 폭이 바뀌는데 `.nav_bar_links` 박스는 그대로라 위
		// 어느 것도 발화하지 않는다 - 폴백 글꼴 폭으로 잰 indicator 가 어긋난 채 남는다.
		let disposed = false;
		void document.fonts?.ready.then(() => {
			if (!disposed) update();
		});

		return () => {
			disposed = true;
			clearTimeout(mountTimer);
			mo.disconnect();
			ro?.disconnect();
			window.removeEventListener("resize", handleResize);
			links.removeEventListener("scroll", markEdges);
		};
	}, [hasLinks]);

	// sticky 면 헤더 높이만큼 html 에 scroll-padding 을 준다(WCAG 2.4.11). AppShell header 안이면
	// AppShell 이 이미 잰다. ref 는 소비자 ref 와 겹치지 않게 inner 에 걸고 header 를 잰다.
	const innerRef = useTopInset<HTMLDivElement>(sticky, measureNavBar);

	return (
		<header
			className={cn(
				"nav_bar",
				`nav_bar_variant_${variant}`,
				`nav_bar_layout_${layout}`,
				sticky && "nav_bar_sticky",
				className,
			)}
			{...props}
		>
			<div ref={innerRef} className="nav_bar_inner">
				{brand && <div className="nav_bar_brand">{brand}</div>}
				{children && (
					<nav ref={linksRef} className="nav_bar_links" aria-label={navLabel ?? t("navBar.label")}>
						{children}
						{indicator && (
							<span
								aria-hidden="true"
								className={cn("nav_bar_indicator", hasMounted && "nav_bar_indicator_animated")}
								style={{ left: indicator.left, width: indicator.width }}
							/>
						)}
					</nav>
				)}
				{searchSlot && <div className="nav_bar_search">{searchSlot}</div>}
				<div className="nav_bar_right">
					{actions && <div className="nav_bar_actions">{actions}</div>}
					{locale && <LocaleSwitcher locale={locale} />}
					{showDivider && <span aria-hidden="true" className="nav_bar_divider" />}
					{profile && <div className="nav_bar_profile">{profile}</div>}
				</div>
			</div>
		</header>
	);
};

const measureNavBar = (inner: HTMLElement) =>
	inner.closest(".app_shell_header") ? null : inner.parentElement;

// ── LocaleSwitcher (내장 i18n 드롭다운) ────────────────────────────────────

const LocaleSwitcher = ({ locale }: { locale: NavBarLocaleConfig }) => {
	const [open, setOpen] = useState(false);
	const wrapperRef = useRef<HTMLDivElement>(null);
	const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
	const menuId = useId();

	const currentOption = locale.options.find((o) => o.value === locale.current);
	// 트리거에 보이는 라벨. showLabel 이 false 면 렌더되지 않으므로 aria-label 로만 노출된다.
	const currentLabel = currentOption?.label ?? locale.current.toUpperCase();

	useEffect(() => {
		if (!open) return;
		const handler = (e: MouseEvent) => {
			if (!wrapperRef.current?.contains(e.target as Node)) setOpen(false);
		};
		const escHandler = (e: KeyboardEvent) => {
			if (e.key === "Escape") setOpen(false);
		};
		document.addEventListener("mousedown", handler);
		document.addEventListener("keydown", escHandler);
		return () => {
			document.removeEventListener("mousedown", handler);
			document.removeEventListener("keydown", escHandler);
		};
	}, [open]);

	// 열릴 때 첫 아이템 포커스 (WAI-ARIA menu button). 이미 메뉴 "아이템"에 포커스가 있을 때만
	// 가로채지 않음 — trigger 포커스는 내부로 치지 않아 클릭으로 열 때 첫 항목 포커스를 보장.
	useEffect(() => {
		const active = document.activeElement;
		// active 가 실제 메뉴 아이템일 때만 가로채지 않음 (null/trigger 는 첫 항목 포커스 진행).
		if (!open || (active && itemRefs.current.includes(active as HTMLButtonElement))) return;
		itemRefs.current[0]?.focus();
	}, [open]);

	// 화살표/Home/End roving 포커스 + Esc 닫고 trigger 복귀
	const moveFocus = (dir: 1 | -1 | "first" | "last") => {
		const n = locale.options.length;
		if (n === 0) return;
		if (dir === "first") return void itemRefs.current[0]?.focus();
		if (dir === "last") return void itemRefs.current[n - 1]?.focus();
		const pos = itemRefs.current.indexOf(document.activeElement as HTMLButtonElement | null);
		const next = pos < 0 ? (dir === 1 ? 0 : n - 1) : (pos + dir + n) % n;
		itemRefs.current[next]?.focus();
	};

	const handleMenuKeyDown = (e: React.KeyboardEvent<HTMLUListElement>) => {
		// 내부에서 소비하는 키만 상위로 전파 차단. Tab 은 제외 — 부모 focus trap 이 감지해야 하므로 전파시킨다.
		if (["ArrowDown", "ArrowUp", "Home", "End", "Escape"].includes(e.key)) {
			e.stopPropagation();
		}
		switch (e.key) {
			case "ArrowDown":
				e.preventDefault();
				moveFocus(1);
				break;
			case "ArrowUp":
				e.preventDefault();
				moveFocus(-1);
				break;
			case "Home":
				e.preventDefault();
				moveFocus("first");
				break;
			case "End":
				e.preventDefault();
				moveFocus("last");
				break;
			case "Escape":
				e.preventDefault();
				setOpen(false);
				wrapperRef.current?.querySelector<HTMLElement>("[aria-haspopup]")?.focus();
				break;
			case "Tab":
				// 트리거로 되돌린 뒤 닫는다 - 이어지는 기본 Tab 이동이 트리거에서 시작한다.
				wrapperRef.current?.querySelector<HTMLElement>("[aria-haspopup]")?.focus();
				setOpen(false);
				break;
		}
	};

	const handleSelect = (value: string) => {
		// Menu 와 같은 규칙 - 포탈된 항목에서 그냥 닫으면 포커스가 body 로 떨어진다.
		wrapperRef.current?.querySelector<HTMLElement>("[aria-haspopup]")?.focus();
		locale.onValueChange?.(value);
		setOpen(false);
	};

	return (
		<div ref={wrapperRef} className="nav_bar_locale">
			<button
				type="button"
				className="nav_bar_locale_trigger"
				aria-haspopup="menu"
				aria-expanded={open}
				aria-controls={menuId}
				// Globe/Chevron 은 aria-hidden 이라 showLabel 이 false 면 버튼에 접근성 이름이 전혀 없다.
				// 보이는 라벨과 동일한 문자열을 쓰므로 label-in-name(WCAG 2.5.3)도 유지된다.
				aria-label={locale["aria-label"] ?? currentLabel}
				onClick={() => setOpen((p) => !p)}
			>
				<Globe size={iconSize.sm} aria-hidden="true" />
				{locale.showLabel !== false && <span className="nav_bar_locale_label">{currentLabel}</span>}
				<ChevronDown size={iconSize.xs} aria-hidden="true" className="nav_bar_locale_chevron" />
			</button>
			{open && (
				<ul
					id={menuId}
					// biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: ARIA in HTML 이 ul 의 role=menu 를 허용한다 (li 는 role=none)
					role="menu"
					className="nav_bar_locale_menu"
					onKeyDown={handleMenuKeyDown}
				>
					{locale.options.map((opt, index) => (
						<li key={opt.value} role="none">
							<button
								ref={(el) => {
									itemRefs.current[index] = el;
								}}
								type="button"
								// 상호 배타적 locale 선택이므로 menuitemradio + aria-checked 로
								// 현재 locale 을 AT 에 노출 (시각적 active 클래스만으로는 전달 안 됨)
								role="menuitemradio"
								aria-checked={opt.value === locale.current}
								tabIndex={-1}
								className={cn(
									"nav_bar_locale_item",
									opt.value === locale.current && "nav_bar_locale_item_active",
								)}
								onClick={() => handleSelect(opt.value)}
							>
								{opt.label}
							</button>
						</li>
					))}
				</ul>
			)}
		</div>
	);
};

interface NavLinkCommon {
	/** 현재 활성 페이지 여부 */
	active?: boolean;
}

/**
 * `AnchorHTMLAttributes` 고정이던 것을 다형성으로 열었다 - 라우터 `Link`(`next/link` 등)를
 * 끼우려면 `onClick` 우회로는 부족하다(수정자 클릭·프리페치·이동 가드). Button·SidebarItem 과
 * 같은 `as` 계약이다. 기본값은 `"a"` 라 기존 사용처는 그대로다.
 */
export type NavLinkProps<T extends React.ElementType = "a"> = PolymorphicProps<T, NavLinkCommon>;

export const NavLink = <T extends React.ElementType = "a">(props: NavLinkProps<T>) => {
	const { active, className, children, as, ref, ...rest } = props;
	const Tag = as ?? "a";
	return (
		<Tag
			ref={ref}
			className={cn("nav_bar_link", active && "nav_bar_link_active", className)}
			aria-current={active ? "page" : undefined}
			{...rest}
		>
			{children}
		</Tag>
	);
};
