/// <reference types="@vitest/browser-playwright" />
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { cdp, userEvent } from "vitest/browser";
import { Button } from "./index";
import "./style.scss";

const emulateForcedColors = (value: "active" | "none") =>
	cdp().send("Emulation.setEmulatedMedia", { features: [{ name: "forced-colors", value }] });

const focusButtonByKeyboard = async () => {
	render(
		<>
			<button type="button">앞</button>
			<Button>저장</Button>
		</>,
	);
	await userEvent.click(screen.getByRole("button", { name: "앞" }));
	await userEvent.keyboard("{Tab}");
	const button = screen.getByRole("button", { name: "저장" });
	expect(button).toHaveFocus();
	expect(button.matches(":focus-visible")).toBe(true);
	return getComputedStyle(button);
};

describe("Button focus in forced-colors mode (Chromium)", () => {
	afterEach(() => emulateForcedColors("none"));

	// forced-colors 는 box-shadow 포커스 링을 지운다 - theme.scss 의 전역 outline 이 대신 보여야 한다.
	it("draws an outline on keyboard focus when forced-colors is active", async () => {
		await emulateForcedColors("active");
		expect(matchMedia("(forced-colors: active)").matches).toBe(true);

		const style = await focusButtonByKeyboard();
		expect(style.outlineStyle).toBe("solid");
		expect(style.outlineWidth).toBe("2px");
	});

	// 일반 모드 렌더는 그대로 - 링은 box-shadow 로만 그린다.
	it("keeps outline none and the box-shadow ring in normal mode", async () => {
		const style = await focusButtonByKeyboard();
		expect(style.outlineStyle).toBe("none");
		expect(style.boxShadow).not.toBe("none");
	});

	// 채운 버튼은 배경으로만 모양을 낸다 - 고대비에서는 테두리로 버튼임을 보인다 (#1001).
	it("outlines filled and tonal buttons when forced-colors is active", async () => {
		await emulateForcedColors("active");
		render(
			<>
				<Button variant="filled">조회</Button>
				<Button variant="tonal">보기</Button>
				<Button danger>삭제</Button>
			</>,
		);
		for (const name of ["조회", "보기", "삭제"]) {
			expect(getComputedStyle(screen.getByRole("button", { name })).borderTopStyle).toBe("solid");
		}
	});
});

describe("Button as a link (Chromium)", () => {
	// <a> 는 UA 기본 box-sizing 이 content-box 라, 높이 지정에 패딩이 더해져 Hero CTA 가 74px 로 부풀었다
	it.each(["sm", "md", "lg"] as const)(
		"keeps the %s height of a <button> when rendered as <a>",
		(size) => {
			render(
				<>
					<Button size={size}>버튼</Button>
					<Button size={size} as="a" href="#">
						링크
					</Button>
				</>,
			);
			const button = screen.getByRole("button", { name: "버튼" }).getBoundingClientRect();
			const link = screen.getByRole("link", { name: "링크" }).getBoundingClientRect();
			expect(link.height).toBe(button.height);
		},
	);
});

// 긴 글과 한 flex 줄에 있으면 버튼이 낱말보다 좁게 눌려 "복/사" 처럼 한 글자씩 접혔다
describe("Button in a crowded flex row (Chromium)", () => {
	it("keeps each word whole instead of folding it a letter per line", () => {
		render(
			<div style={{ display: "flex", width: 200, gap: 8 }}>
				<span>https://bigtablet.com/invite/a8f3-very-long</span>
				<Button size="sm" variant="outline">
					복사
				</Button>
			</div>,
		);
		const button = screen.getByRole("button", { name: "복사" });
		const label = button.querySelector(".button_label") as HTMLElement;
		const lineHeight = Number.parseFloat(getComputedStyle(label).lineHeight);
		expect(label.getBoundingClientRect().height).toBeLessThanOrEqual(lineHeight + 1);
	});
});

// 스피너는 token.spin 을 쓴다 - 앱이 같은 믹스인으로 그린 회전과 속도 · 모션 줄이기 판단이 같아야 한다
describe("Button spinner uses token.spin (Chromium, #1281)", () => {
	afterEach(() => cdp().send("Emulation.setEmulatedMedia", { features: [] }));

	const spinner = () => {
		const { container } = render(<Button isLoading>저장</Button>);
		return getComputedStyle(container.querySelector(".button_spinner") as HTMLElement);
	};

	it("spins forever at the loading-spinner duration", () => {
		const style = spinner();
		expect(style.animationName).toBe("bt_spin");
		expect(style.animationDuration).toBe("1.2s");
		expect(style.animationIterationCount).toBe("infinite");
	});

	it("slows down instead of stopping under reduced motion", async () => {
		await cdp().send("Emulation.setEmulatedMedia", {
			features: [{ name: "prefers-reduced-motion", value: "reduce" }],
		});
		const style = spinner();
		expect(style.animationName).toBe("bt_spin");
		expect(style.animationDuration).toBe("2.4s");
	});
});
