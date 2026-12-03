import { act, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { cdp, page } from "vitest/browser";
import "../../../vanilla/scss/_custom-properties.scss";
import "../../../vanilla/scss/_app-shell.scss";
import "../../../vanilla/scss/_sidebar.scss";
import { AppShell, Sidebar } from "../../../vanilla/bigtablet.js";
import { Sidebar as ReactSidebar, SidebarItem } from "./index";
import "./style.scss";

// Vanilla AppShell · Sidebar (#941) - 서버가 그린 마크업에 클래스만 붙인다
const shellHtml = (sidebarClass = "bt-sidebar") => `
<div class="bt-app-shell">
  <aside class="${sidebarClass}">
    <div class="bt-sidebar__brand">BT</div>
    <nav class="bt-sidebar__nav" aria-label="메뉴">
      <div class="bt-sidebar__section">
        <div class="bt-sidebar__section-label">관리</div>
        <a class="bt-sidebar__item" href="/" aria-current="page"><span class="bt-sidebar__item-icon"></span><span class="bt-sidebar__item-label">대시보드</span></a>
        <a class="bt-sidebar__item" href="/logs"><span class="bt-sidebar__item-icon"></span><span class="bt-sidebar__item-label">접속 기록</span></a>
      </div>
    </nav>
  </aside>
  <main class="bt-app-shell__main" id="main" tabindex="-1"><div style="width: 1800px">넓은 표</div></main>
</div>`;

const mount = (sidebarClass?: string) => {
	const { container } = render(<span />);
	container.insertAdjacentHTML("beforeend", shellHtml(sidebarClass));
	return {
		sidebar: container.querySelector("aside") as HTMLElement,
		main: container.querySelector("main") as HTMLElement,
		current: container.querySelector('[aria-current="page"]') as HTMLElement,
		other: container.querySelector('a[href="/logs"]') as HTMLElement,
	};
};

describe("Vanilla AppShell · Sidebar (Chromium)", () => {
	beforeEach(async () => {
		await page.viewport(1024, 768);
	});

	it("puts a 240px rail beside a main column that wide content cannot stretch", () => {
		const { sidebar, main } = mount();
		expect(sidebar.getBoundingClientRect().width).toBe(240);
		expect(main.getBoundingClientRect().left).toBe(240);
		// 1800px 자식이 있어도 열은 뷰포트 폭에 머문다 (minmax(0, 1fr))
		expect(main.getBoundingClientRect().right).toBeLessThanOrEqual(1024);
	});

	it("fills the current item from aria-current alone", () => {
		const { current, other } = mount();
		expect(getComputedStyle(current).backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
		expect(getComputedStyle(other).backgroundColor).toBe("rgba(0, 0, 0, 0)");
	});

	it("turns into a bottom bar below 600px and lets main take the full width", async () => {
		await page.viewport(375, 667);
		const { sidebar, main, current } = mount();
		const bar = sidebar.getBoundingClientRect();
		expect(getComputedStyle(sidebar).position).toBe("fixed");
		// 넓은 표가 문서에 가로 스크롤바를 만들 수 있어 뷰포트 대신 clientHeight·clientWidth 와 비교한다
		expect(bar.bottom).toBe(document.documentElement.clientHeight);
		expect(bar.width).toBe(document.documentElement.clientWidth);
		expect(main.getBoundingClientRect().left).toBe(0);
		// 하단 바에서는 아이콘 자리만 채운다
		expect(getComputedStyle(current).backgroundColor).toBe("rgba(0, 0, 0, 0)");
	});

	it("keeps the rail on a narrow screen with --static", async () => {
		await page.viewport(375, 667);
		const { sidebar, main } = mount("bt-sidebar bt-sidebar--static");
		expect(getComputedStyle(sidebar).position).toBe("sticky");
		expect(main.getBoundingClientRect().left).toBe(240);
	});
});

describe("Vanilla Sidebar collapse · AppShell header (Chromium, #950)", () => {
	beforeEach(async () => {
		await page.viewport(1024, 768);
	});

	it("collapses to a 64px rail with icons only and keeps labels for screen readers", () => {
		const { sidebar, main, current } = mount();
		Sidebar(sidebar)?.collapse();
		expect(sidebar.getBoundingClientRect().width).toBe(64);
		expect(main.getBoundingClientRect().left).toBe(64);
		const label = current.querySelector(".bt-sidebar__item-label") as HTMLElement;
		expect(label.getBoundingClientRect().width).toBeLessThanOrEqual(1);
		expect(label.textContent).toBe("대시보드");
		// 토글은 가장자리에 반쯤 걸친다
		const toggle = sidebar.querySelector(".bt-sidebar__toggle") as HTMLElement;
		const t = toggle.getBoundingClientRect();
		// 가운데가 사이드바 오른쪽 테두리 위 (React 와 같이 padding box 기준이라 테두리 1px 안쪽)
		expect(Math.abs(t.left + t.width / 2 - 64)).toBeLessThanOrEqual(1);
	});

	it("hides the toggle and shows labels in the bottom bar even when collapsed", async () => {
		await page.viewport(375, 667);
		const { sidebar, current } = mount();
		Sidebar(sidebar)?.collapse();
		expect(
			getComputedStyle(sidebar.querySelector(".bt-sidebar__toggle") as HTMLElement).display,
		).toBe("none");
		const label = current.querySelector(".bt-sidebar__item-label") as HTMLElement;
		expect(label.getBoundingClientRect().width).toBeGreaterThan(10);
	});

	it("keeps the header sticky and reports its height as --bt-top-inset", async () => {
		const { container } = render(<span />);
		container.insertAdjacentHTML(
			"beforeend",
			'<div class="bt-app-shell"><div class="bt-app-shell__body"><header class="bt-app-shell__header" style="height: 56px; background: white">헤더</header><main class="bt-app-shell__main"><div style="height: 3000px"></div></main></div></div>',
		);
		const shell = container.querySelector(".bt-app-shell") as HTMLElement;
		const api = AppShell(shell);
		await expect
			.poll(() => document.documentElement.style.getPropertyValue("--bt-top-inset"))
			.toBe("56px");
		window.scrollTo(0, 500);
		expect((shell.querySelector("header") as HTMLElement).getBoundingClientRect().top).toBe(0);
		api?.destroy();
		expect(document.documentElement.style.getPropertyValue("--bt-top-inset")).toBe("");
	});

	// 사이드바 머리의 아래 선과 헤더 아래 선이 한 줄로 이어진다 (React AppShell 과 같음)
	// 소비 앱의 흔한 리셋 `* { box-sizing: border-box }` 가 있어도 같아야 한다 - 계산이 content-box 를 전제한다
	it.each([
		["the library defaults", ""],
		["a global border-box reset", "* { box-sizing: border-box; }"],
	])(
		"lines up the sidebar brand rule with the bottom of a fixed header under %s",
		async (_, reset) => {
			const style = document.head.appendChild(document.createElement("style"));
			style.textContent = reset;
			const { container } = render(<span />);
			container.insertAdjacentHTML(
				"beforeend",
				'<div class="bt-app-shell"><aside class="bt-sidebar"><div class="bt-sidebar__brand">BT</div></aside><div class="bt-app-shell__body"><header class="bt-app-shell__header" style="height: 84px">헤더</header><main class="bt-app-shell__main">본문</main></div></div>',
			);
			const api = AppShell(container.querySelector(".bt-app-shell") as HTMLElement);
			const brand = container.querySelector(".bt-sidebar__brand") as HTMLElement;
			const header = container.querySelector("header") as HTMLElement;
			await expect
				.poll(() =>
					Math.abs(brand.getBoundingClientRect().bottom - header.getBoundingClientRect().bottom),
				)
				.toBeLessThan(1);
			api?.destroy();
			style.remove();
		},
	);
});

// 접기 토글의 가운데가 사이드바 머리(로고) 가운데 줄에 온다 - 위에서 24px 고정일 때는 펼침 2px · 접힘 6px,
// AppShell 안(머리 = 헤더 높이)에서는 더 어긋났다. 접어도 머리 아래 선은 헤더 아래 선과 이어진다 (#1091)
describe("Sidebar collapse toggle on the header line (Chromium, #1091)", () => {
	const center = (el: Element) => {
		const r = el.getBoundingClientRect();
		return r.top + r.height / 2;
	};

	beforeEach(async () => {
		await page.viewport(1024, 768);
	});

	it("centers the React toggle on the header in both states", () => {
		const { container } = render(
			<ReactSidebar header={<strong>Bigtablet</strong>} headerCollapsed={<strong>B</strong>}>
				<SidebarItem>대시보드</SidebarItem>
			</ReactSidebar>,
		);
		const toggle = container.querySelector(".sidebar_collapse_btn") as HTMLButtonElement;
		const full = container.querySelector(".sidebar_header_layer_full") as HTMLElement;
		expect(Math.abs(center(toggle) - center(full))).toBeLessThanOrEqual(0.5);
		act(() => toggle.click());
		const mark = container.querySelector(".sidebar_header_layer_mark") as HTMLElement;
		expect(Math.abs(center(toggle) - center(mark))).toBeLessThanOrEqual(0.5);
	});

	it("keeps the Vanilla toggle on the brand line inside an AppShell with a tall header, collapsed too", async () => {
		const { container } = render(<span />);
		container.insertAdjacentHTML(
			"beforeend",
			'<div class="bt-app-shell"><aside class="bt-sidebar"><div class="bt-sidebar__brand">BT</div><nav class="bt-sidebar__nav"></nav></aside><div class="bt-app-shell__body"><header class="bt-app-shell__header" style="height: 84px">헤더</header><main class="bt-app-shell__main">본문</main></div></div>',
		);
		const shellApi = AppShell(container.querySelector(".bt-app-shell") as HTMLElement);
		const sidebar = container.querySelector("aside") as HTMLElement;
		const sidebarApi = Sidebar(sidebar);
		const brand = sidebar.querySelector(".bt-sidebar__brand") as HTMLElement;
		const header = container.querySelector("header") as HTMLElement;
		const toggle = () => sidebar.querySelector(".bt-sidebar__toggle") as HTMLElement;
		for (const collapse of [false, true]) {
			if (collapse) sidebarApi?.collapse();
			await expect
				.poll(() =>
					Math.abs(brand.getBoundingClientRect().bottom - header.getBoundingClientRect().bottom),
				)
				.toBeLessThan(1);
			// 머리 가운데 = 헤더 높이 - 아래 선의 절반
			expect(
				Math.abs(center(toggle()) - (brand.getBoundingClientRect().height - 1) / 2),
			).toBeLessThan(1);
		}
		sidebarApi?.destroy?.();
		shellApi?.destroy();
	});
});

// 현재 메뉴는 채운 배경으로만 표시한다 - 고대비에서는 시스템 선택색으로 칠한다 (#1001)
describe("React SidebarItem in forced-colors mode (Chromium)", () => {
	it("paints the active item with Highlight", async () => {
		const emulate = (value: "active" | "none") =>
			cdp().send("Emulation.setEmulatedMedia", { features: [{ name: "forced-colors", value }] });
		await emulate("active");
		try {
			render(<SidebarItem active>홈</SidebarItem>);
			const probe = document.createElement("span");
			probe.style.cssText = "forced-color-adjust: none; color: Highlight";
			document.body.appendChild(probe);
			const highlight = getComputedStyle(probe).color;
			expect(getComputedStyle(screen.getByRole("button", { name: "홈" })).backgroundColor).toBe(
				highlight,
			);
		} finally {
			await emulate("none");
		}
	});
});

// AppShell 없이 flex 행에 바로 놓아도 화면 높이에 붙어 있어야 한다. 예전 `min-height: 100vh` 는 본문 길이만큼
// 늘어나거나 문서와 같이 올라가 아래가 비어, 앱(notiiv owner · admin)이 같은 sticky 덮어쓰기를 들고 있었다.
describe("Sidebar stays on screen outside AppShell (Chromium)", () => {
	beforeEach(async () => {
		await page.viewport(1024, 768);
	});

	const expectPinned = async (sidebar: HTMLElement) => {
		expect(sidebar.getBoundingClientRect().height).toBe(window.innerHeight);
		window.scrollTo(0, 1200);
		await expect.poll(() => window.scrollY).toBe(1200);
		expect(sidebar.getBoundingClientRect().top).toBe(0);
		window.scrollTo(0, 0);
	};

	it("pins the React Sidebar to the viewport next to a long page", async () => {
		const { container } = render(
			<div style={{ display: "flex" }}>
				<ReactSidebar header={<strong>Bigtablet</strong>}>
					<SidebarItem>대시보드</SidebarItem>
				</ReactSidebar>
				<main style={{ height: 3000 }}>본문</main>
			</div>,
		);
		await expectPinned(container.querySelector(".sidebar") as HTMLElement);
	});

	it("pins the Vanilla Sidebar the same way", async () => {
		const { container } = render(<span />);
		container.insertAdjacentHTML(
			"beforeend",
			'<div style="display: flex"><aside class="bt-sidebar"><div class="bt-sidebar__brand">BT</div><nav class="bt-sidebar__nav"></nav></aside><main style="height: 3000px">본문</main></div>',
		);
		await expectPinned(container.querySelector("aside") as HTMLElement);
	});
});
