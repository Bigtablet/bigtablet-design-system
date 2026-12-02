/// <reference types="@vitest/browser-playwright" />
import { render, screen } from "@testing-library/react";
import * as React from "react";
import { afterEach, describe, expect, it } from "vitest";
import { cdp, userEvent } from "vitest/browser";
import { DateCalendar } from "./index";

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

describe("DateCalendar in forced-colors mode (Chromium, #1001)", () => {
	afterEach(() => emulateForcedColors("none"));

	// 고른 날은 배경, 오늘은 그림자 테두리로만 표시한다 - 고대비는 둘 다 지운다
	it("marks the selected day with Highlight and today with an outline", async () => {
		await emulateForcedColors("active");
		render(<DateCalendar value="2026-10-16" today="2026-10-01" />);

		const selected = document.querySelector(".date_calendar_day_selected") as Element;
		expect(selected.textContent).toContain("16");
		expect(getComputedStyle(selected).backgroundColor).toBe(systemColor("Highlight"));
		expect(getComputedStyle(selected).color).toBe(systemColor("HighlightText"));
		expect(
			getComputedStyle(document.querySelector(".date_calendar_day_today") as Element).outlineStyle,
		).toBe("solid");
	});
});

// 넘김 버튼으로 min · max 달에 닿으면 그 버튼이 disabled 가 된다 - 포커스가 body 로 빠지지 않고
// 그 달의 날짜 칸으로 간다. Pagination 과 같은 문제 (#1237)
describe("DateCalendar edge month focus (Chromium)", () => {
	it.each([
		["다음 달", { defaultMonth: "2026-11", max: "2026-12-20" }],
		["이전 달", { defaultMonth: "2026-02", min: "2026-01-10" }],
	] as const)("%s reaching the edge keeps focus inside the calendar", async (label, props) => {
		const { container } = render(<DateCalendar {...props} />);
		const nav = screen.getByRole("button", { name: label });
		nav.focus();
		await userEvent.keyboard("{Enter}");
		expect(nav).toBeDisabled();
		expect(document.activeElement).not.toBe(document.body);
		expect(container.contains(document.activeElement)).toBe(true);
	});

	// Safari · macOS Firefox 는 클릭해도 버튼에 포커스를 주지 않는다 - 끝이 아닌 넘김에서는 포커스를 옮기지 않는다
	it("leaves focus alone when the pressed button stays enabled", async () => {
		render(<DateCalendar defaultMonth="2026-05" />);
		screen.getByRole("button", { name: "다음 달" }).click();
		await expect.poll(() => document.body.textContent).toContain("6월");
		expect(document.activeElement).toBe(document.body);
	});

	// 달을 바꾸기 전에 로딩 상태로 한 번 다시 그리는 부모 (공휴일을 받아 온 뒤 이동)
	it("still moves focus when the parent re-renders before changing month", async () => {
		const Async = () => {
			const [month, setMonth] = React.useState("2026-11");
			const [, setLoading] = React.useState(false);
			return (
				<DateCalendar
					month={month}
					max="2026-12-20"
					onMonthChange={(next) => {
						setLoading(true);
						setTimeout(() => {
							setMonth(next);
							setLoading(false);
						}, 50);
					}}
				/>
			);
		};
		const { container } = render(<Async />);
		const nav = screen.getByRole("button", { name: "다음 달" }) as HTMLButtonElement;
		nav.focus();
		await userEvent.keyboard("{Enter}");
		await expect.poll(() => nav.disabled).toBe(true);
		await expect.poll(() => container.contains(document.activeElement)).toBe(true);
	});
});
