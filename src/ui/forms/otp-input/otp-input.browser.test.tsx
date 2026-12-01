import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { OtpInput } from "./index";
import "./style.scss";

// 칸이 48px 로 고정이라 카드 · 모달 안 좁은 칸에서 6자리가 밖으로 넘쳤다 - 부모 폭 안에서 줄어든다 (#1231)
describe("OtpInput in a narrow container (Chromium)", () => {
	it("keeps six boxes inside a 280px parent", () => {
		const { container } = render(
			<div style={{ width: 280 }}>
				<OtpInput length={6} value="" onValueChange={() => {}} aria-label="인증 코드" />
			</div>,
		);
		const parent = (container.firstElementChild as HTMLElement).getBoundingClientRect();
		const boxes = [...container.querySelectorAll(".otp_input_box")].map((b) =>
			b.getBoundingClientRect(),
		);
		expect(boxes).toHaveLength(6);
		expect(Math.max(...boxes.map((b) => b.right))).toBeLessThanOrEqual(parent.right);
	});

	it("keeps the full box width when there is room", () => {
		const { container } = render(
			<OtpInput length={6} value="" onValueChange={() => {}} aria-label="인증 코드" />,
		);
		const box = (container.querySelector(".otp_input_box") as HTMLElement).getBoundingClientRect();
		// 안쪽 48 + 여백 4×2 + 테두리 1×2 (content-box)
		expect(box.width).toBe(58);
	});
});
