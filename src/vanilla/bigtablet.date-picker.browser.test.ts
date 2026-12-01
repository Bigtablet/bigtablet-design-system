import { describe, expect, it, onTestFinished } from "vitest";
import { userEvent } from "vitest/browser";
import "./bigtablet.scss";
import { DatePicker } from "./bigtablet.js";

// 넘김 버튼으로 min · max 달에 닿으면 그 버튼이 disabled 가 된다 - 포커스가 body 로 빠지지 않고
// 그 달의 날짜 칸으로 간다. React DateCalendar 와 같다 (#1237)
describe("Vanilla DatePicker edge month focus (Chromium)", () => {
	it.each([
		["다음 달", "1", 'data-value="2026-11-10" data-max="2026-12-20"'],
		["이전 달", "-1", 'data-value="2026-02-10" data-min="2026-01-10"'],
	])("%s reaching the edge keeps focus inside the calendar", async (_label, nav, attrs) => {
		const host = document.createElement("div");
		host.innerHTML = `<div class="bt-date-picker" ${attrs}><span class="bt-date-picker__label">날짜</span></div>`;
		document.body.appendChild(host);
		const root = host.firstElementChild as HTMLElement;
		const picker = DatePicker(root) as { destroy: () => void };
		onTestFinished(() => {
			picker.destroy();
			host.remove();
		});
		(root.querySelector(".bt-date-picker__trigger") as HTMLButtonElement).click();
		// 문구는 <html lang> 을 따라 바뀌어 data-nav 로 찾는다
		const button = document.querySelector(`button[data-nav="${nav}"]`) as HTMLButtonElement;
		button.focus();
		await userEvent.keyboard("{Enter}");
		expect(button.disabled).toBe(true);
		expect(document.activeElement).not.toBe(document.body);
		expect(
			document.activeElement?.closest(".bt-date-picker__calendar, [role=dialog]"),
		).not.toBeNull();
	});
});
