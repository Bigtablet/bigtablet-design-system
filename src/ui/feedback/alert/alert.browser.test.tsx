import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { page } from "vitest/browser";
import "../../general/button/style.scss";
import { AlertProvider, useAlert } from "./index";
import "./style.scss";

const Opener = ({ message }: { message: string }) => {
	const { showAlert } = useAlert();
	return (
		<button type="button" onClick={() => showAlert({ title: "알림", message, showCancel: true })}>
			열기
		</button>
	);
};

const openAlert = async (message: string) => {
	render(
		<AlertProvider>
			<Opener message={message} />
		</AlertProvider>,
	);
	fireEvent.click(screen.getByRole("button", { name: "열기" }));
	return screen.findByRole("alertdialog");
};

describe("Alert layout (Chromium)", () => {
	it("keeps the panel inside a 300px screen with room on both sides", async () => {
		await page.viewport(300, 600);
		const dialog = await openAlert("짧은 메시지");
		const panel = dialog.getBoundingClientRect();
		expect(panel.left).toBeGreaterThanOrEqual(16);
		expect(panel.right).toBeLessThanOrEqual(300 - 16);
		// 넘치지 않으면 빈 Tab 정지를 만들지 않는다
		expect(dialog.querySelector(".alert_message")?.hasAttribute("tabindex")).toBe(false);
	});

	it("scrolls only the message when it is taller than the screen, keeping the buttons visible", async () => {
		await page.viewport(375, 400);
		const dialog = await openAlert("아주 긴 메시지입니다. ".repeat(80));
		const panel = dialog.getBoundingClientRect();
		expect(panel.top).toBeGreaterThanOrEqual(16);
		expect(panel.bottom).toBeLessThanOrEqual(400 - 16);

		const confirm = screen.getByRole("button", { name: "확인" }).getBoundingClientRect();
		expect(confirm.bottom).toBeLessThanOrEqual(panel.bottom);

		const message = dialog.querySelector(".alert_message") as HTMLElement;
		expect(message.scrollHeight).toBeGreaterThan(message.clientHeight);
		// 키보드로 스크롤할 수 있게 Tab 으로 닿되, 첫 포커스는 버튼에 남는다
		expect(message.tabIndex).toBe(0);
		expect(document.activeElement?.tagName).toBe("BUTTON");
	});
});
