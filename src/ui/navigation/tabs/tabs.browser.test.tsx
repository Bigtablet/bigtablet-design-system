/// <reference types="@vitest/browser-playwright" />
import { render } from "@testing-library/react";
import { afterAll, describe, expect, it } from "vitest";
import { cdp, page } from "vitest/browser";
import { Tab, TabList, Tabs, type TabsProps } from "./index";
import "./style.scss";

const emulateForcedColors = (value: "active" | "none") =>
	cdp().send("Emulation.setEmulatedMedia", { features: [{ name: "forced-colors", value }] });

/** 시스템 색의 실제 rgb - 고대비 팔레트마다 다르므로 같은 페이지에서 잰다 */
const systemColor = (name: string) => {
	const probe = document.createElement("span");
	probe.style.cssText = `forced-color-adjust: none; color: ${name}`;
	document.body.appendChild(probe);
	const value = getComputedStyle(probe).color;
	probe.remove();
	return value;
};

// 현재 탭을 배경을 칠한 표시기로만 그린다 - 고대비에서는 시스템 선택색으로 (#1001)
describe("Tabs in forced-colors mode (Chromium)", () => {
	it.each<TabsProps["variant"]>(["line"])("keeps the %s indicator visible", async (variant) => {
		await emulateForcedColors("active");
		try {
			render(
				<Tabs defaultValue="a" variant={variant}>
					<TabList aria-label="탭">
						<Tab value="a">A</Tab>
						<Tab value="b">B</Tab>
					</TabList>
				</Tabs>,
			);
			await expect.poll(() => document.querySelector(".tabs_indicator")).not.toBeNull();
			const indicator = document.querySelector(".tabs_indicator") as Element;
			expect(getComputedStyle(indicator).backgroundColor).toBe(systemColor("Highlight"));
		} finally {
			await emulateForcedColors("none");
		}
	});
});

// lg 를 더하면서 탭 높이가 sm 32 · md 40 · lg 48 로 한 단계씩 커져야 한다 (#1227)
describe("Tabs size (Chromium)", () => {
	it.each([
		["sm", 32],
		["md", 40],
		["lg", 48],
	] as const)("%s tab is %ipx tall", (size, height) => {
		const { container } = render(
			<Tabs size={size} defaultValue="a">
				<TabList aria-label="상품">
					<Tab value="a">정보</Tab>
					<Tab value="b">후기</Tab>
				</TabList>
			</Tabs>,
		);
		const tab = container.querySelector(".tabs_tab") as HTMLElement;
		expect(tab.getBoundingClientRect().height).toBe(height);
	});
});

// 탭이 줄보다 넓으면 탭 줄만 가로로 스크롤된다 - 페이지가 옆으로 밀리지 않는다 (#1289)
describe("Tabs that overflow a phone-width viewport (Chromium, #1289)", () => {
	afterAll(() => page.viewport(1280, 800));

	const LABELS = ["전체", "진행 중", "예정", "완료", "취소됨", "보관함", "임시 저장", "공유받음"];
	const many = (selected: string) => (
		<Tabs defaultValue={selected}>
			<TabList aria-label="상태">
				{LABELS.map((label) => (
					<Tab key={label} value={label}>
						{label}
					</Tab>
				))}
			</TabList>
		</Tabs>
	);
	const list = () => document.querySelector(".tabs_list") as HTMLElement;

	it("scrolls inside the tab row instead of widening the page", async () => {
		await page.viewport(375, 700);
		render(many("전체"));
		await expect.poll(() => list().classList.contains("tabs_list_scroll")).toBe(true);
		expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(375);
		expect(list().scrollWidth).toBeGreaterThan(list().clientWidth);
		// 포커스 링 자리 - 첫 탭이 칸 왼쪽 끝에 붙지 않는다
		const first = document.querySelector('[role="tab"]') as HTMLElement;
		expect(first.getBoundingClientRect().left - list().getBoundingClientRect().left).toBe(4);
	});

	it("brings an off-screen selected tab into view", async () => {
		await page.viewport(375, 700);
		render(many("공유받음"));
		const tab = () => document.querySelector('[role="tab"][aria-selected="true"]') as HTMLElement;
		await expect
			.poll(() => tab().getBoundingClientRect().right)
			.toBeLessThanOrEqual(list().getBoundingClientRect().right);
	});

	// 스크롤 클래스의 padding 이 붙은 뒤의 자리로 인디케이터가 따라와야 한다
	it("keeps the indicator under the selected tab once the row scrolls", async () => {
		await page.viewport(375, 700);
		render(many("예정"));
		const tab = () => document.querySelector('[role="tab"][aria-selected="true"]') as HTMLElement;
		const bar = () => document.querySelector(".tabs_indicator") as HTMLElement;
		await expect.poll(() => list().classList.contains("tabs_list_scroll")).toBe(true);
		await expect
			.poll(() => Math.round(bar().getBoundingClientRect().left))
			.toBe(Math.round(tab().getBoundingClientRect().left));
	});

	// 손으로 밀어 둔 위치는 라벨이 바뀌어도 선택 탭으로 되돌아가지 않는다
	it("does not snap back to the selected tab when a label changes", async () => {
		await page.viewport(375, 700);
		render(many("전체"));
		await expect.poll(() => list().classList.contains("tabs_list_scroll")).toBe(true);
		list().scrollLeft = 120;
		const label = document.querySelectorAll('[role="tab"]')[1] as HTMLElement;
		label.textContent = "진행 중 (12)";
		await new Promise((r) => setTimeout(r, 100));
		expect(list().scrollLeft).toBe(120);
	});

	it("leaves tabs that fit untouched", async () => {
		await page.viewport(1280, 800);
		render(many("전체"));
		await expect.poll(() => document.querySelector(".tabs_indicator")).not.toBeNull();
		expect(list().classList.contains("tabs_list_scroll")).toBe(false);
		expect(getComputedStyle(list()).overflowX).toBe("visible");
	});
});
