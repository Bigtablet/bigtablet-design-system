import { afterEach, describe, expect, it, vi } from "vitest";
import { init, Sidebar } from "./bigtablet.js";
import { resetVanillaDom } from "./bigtablet.test-utils";

resetVanillaDom();

describe("Sidebar 접기 (#950)", () => {
	afterEach(() => localStorage.clear());

	const mount = (attrs = "") => {
		const el = document.createElement("div");
		el.innerHTML = `<aside class="bt-sidebar" ${attrs}><nav class="bt-sidebar__nav"><a class="bt-sidebar__item" href="/">대시보드</a></nav></aside>`;
		document.body.appendChild(el);
		return el.firstElementChild as HTMLElement;
	};
	const toggle = (root: HTMLElement) =>
		root.querySelector(".bt-sidebar__toggle") as HTMLButtonElement;

	it("data-bt-sidebar 로 자동 초기화되고 토글이 접고 편다", () => {
		const onCollapsedChange = vi.fn();
		const root = mount("data-bt-sidebar");
		init();
		expect(toggle(root).getAttribute("aria-label")).toBe("사이드바 토글");
		expect(toggle(root).getAttribute("aria-expanded")).toBe("true");
		Sidebar(root, { onCollapsedChange }); // 다시 만들면 앞 인스턴스를 풀고 교체한다
		expect(root.querySelectorAll(".bt-sidebar__toggle")).toHaveLength(1);
		toggle(root).click();
		expect(root.classList.contains("bt-sidebar--collapsed")).toBe(true);
		expect(toggle(root).getAttribute("aria-expanded")).toBe("false");
		expect(onCollapsedChange).toHaveBeenCalledWith(true);
	});

	it("처음 상태 · 너비 · collapsible=false 를 data-* 로 받는다", () => {
		const root = mount('data-collapsed data-width="280" data-collapsed-width="72"');
		const api = Sidebar(root);
		expect(api?.isCollapsed()).toBe(true);
		expect(root.style.getPropertyValue("--bt-sidebar-width")).toBe("280px");
		expect(root.style.getPropertyValue("--bt-sidebar-collapsed-width")).toBe("72px");
		const plain = mount('data-collapsible="false"');
		Sidebar(plain);
		expect(toggle(plain)).toBeNull();
	});

	it("storageKey 가 있으면 접힘을 기억한다", () => {
		const root = mount('data-storage-key="nav"');
		Sidebar(root)?.collapse();
		expect(localStorage.getItem("nav")).toBe("true");
		const again = mount('data-storage-key="nav"');
		expect(Sidebar(again)?.isCollapsed()).toBe(true);
	});

	it("destroy 가 토글과 인라인 너비를 걷고, 접힘 상태는 DOM 에 남겨 다시 만들 때 잇는다", () => {
		const root = mount('data-width="280"');
		const api = Sidebar(root);
		api?.collapse();
		api?.destroy();
		expect(toggle(root)).toBeNull();
		expect(root.style.getPropertyValue("--bt-sidebar-width")).toBe("");
		expect(Sidebar(root)?.isCollapsed()).toBe(true);
	});
});

describe("Sidebar data-width 단위 (#976)", () => {
	it("280px 처럼 단위를 붙여도 너비로 받는다", () => {
		document.body.innerHTML = '<aside class="bt-sidebar" data-width="280px"></aside>';
		const el = document.querySelector(".bt-sidebar") as HTMLElement;
		Sidebar(el);
		expect(el.style.getPropertyValue("--bt-sidebar-width")).toBe("280px");
	});

	it("처음 그릴 때 끈 전환을 소비자 인라인 값으로 되돌린다", () => {
		document.body.innerHTML = '<aside class="bt-sidebar" style="transition: width 1s"></aside>';
		const el = document.querySelector(".bt-sidebar") as HTMLElement;
		Sidebar(el);
		expect(el.style.transition).toBe("width 1s");
	});

	it("소비자가 준 transition longhand 도 지킨다", () => {
		document.body.innerHTML =
			'<aside class="bt-sidebar" style="transition-property: opacity; transition-duration: 1s"></aside>';
		const el = document.querySelector(".bt-sidebar") as HTMLElement;
		Sidebar(el);
		expect(el.style.transitionProperty).toBe("opacity");
		expect(el.style.transitionDuration).toBe("1s");
	});
});

describe("Sidebar 메뉴 이름 (React navLabel)", () => {
	it("이름이 없는 nav 에 기본 이름을 달고, destroy 하면 걷는다", () => {
		document.body.innerHTML =
			'<aside class="bt-sidebar"><nav class="bt-sidebar__nav"><a href="/">홈</a></nav></aside>';
		const el = document.querySelector(".bt-sidebar") as HTMLElement;
		const nav = el.querySelector("nav") as HTMLElement;
		const api = Sidebar(el);
		expect(nav.getAttribute("aria-label")).toBe("사이드 메뉴");
		api?.destroy();
		expect(nav.hasAttribute("aria-label")).toBe(false);
	});

	it("마크업에 준 이름은 건드리지 않고, navLabel 옵션 · data-nav-label 을 받는다", () => {
		document.body.innerHTML =
			'<aside class="bt-sidebar"><nav class="bt-sidebar__nav" aria-label="관리 메뉴"></nav></aside>' +
			'<aside class="bt-sidebar" data-nav-label="설정 메뉴"><nav class="bt-sidebar__nav"></nav></aside>';
		const [a, b] = [...document.querySelectorAll<HTMLElement>(".bt-sidebar")] as [
			HTMLElement,
			HTMLElement,
		];
		Sidebar(a, { navLabel: "무시" })?.destroy();
		expect(a.querySelector("nav")?.getAttribute("aria-label")).toBe("관리 메뉴");
		Sidebar(b);
		expect(b.querySelector("nav")?.getAttribute("aria-label")).toBe("설정 메뉴");
	});

	it("교체된 예전 인스턴스를 다시 destroy 해도 새 인스턴스의 이름 · 토글은 남는다", () => {
		document.body.innerHTML =
			'<aside class="bt-sidebar"><nav class="bt-sidebar__nav"><a href="/">홈</a></nav></aside>';
		const el = document.querySelector(".bt-sidebar") as HTMLElement;
		const first = Sidebar(el);
		Sidebar(el);
		first?.destroy();
		expect(el.querySelector("nav")?.getAttribute("aria-label")).toBe("사이드 메뉴");
		expect(el.querySelectorAll(".bt-sidebar__toggle")).toHaveLength(1);
	});
});
