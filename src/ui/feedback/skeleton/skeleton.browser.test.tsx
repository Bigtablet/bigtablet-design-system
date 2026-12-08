/// <reference types="@vitest/browser-playwright" />
import { render } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { cdp } from "vitest/browser";
import "../../../vanilla/scss/_skeleton.scss";
import { Skeleton } from "./index";
import "./style.scss";

/*
 * `variant="line"` 은 글자 한 줄 자리를 차지해야 한다 (#1266). jsdom 은 배치를 계산하지 않아 여기서만 잰다.
 * 줄 높이 23px 은 일부러 막대(12px)와 차이가 크게 골랐다 - 차이가 작으면 어긋나도 1~2px 라 놓친다.
 */
const TYPO = { fontSize: 15, lineHeight: "23px" } as const;

const rect = (el: Element) => el.getBoundingClientRect();

describe("Skeleton line (Chromium)", () => {
	it("takes the height of the text line it stands in for, with the bar centred", () => {
		const { container } = render(
			<div style={TYPO}>
				<div data-testid="text">값</div>
				<Skeleton variant="line" data-testid="line" />
			</div>,
		);
		const text = container.querySelector("[data-testid=text]") as HTMLElement;
		const line = container.querySelector("[data-testid=line]") as HTMLElement;

		expect(rect(line).height).toBe(rect(text).height);
		expect(rect(line).height).toBe(23);

		const bar = getComputedStyle(line, "::after");
		expect(bar.height).toBe("12px");
		expect(bar.top).toBe("11.5px");
		expect(bar.transform).not.toBe("none");
		// 요소 자신은 막대를 그리지 않는다 - 그렸다면 23px 짜리 회색 상자가 된다
		expect(getComputedStyle(line).backgroundImage).toBe("none");
	});

	// #1271 - Pretendard 는 `unicode-range` 로 나뉜 부분 글꼴이라 U+200B 가 어느 조각에도 없어 시스템 글꼴로
	// 넘어갔고, `line-height: normal` 이면 그 글꼴 메트릭만큼 줄이 커졌다(14 → 15px). 같은 모양을 만든다 - 본문
	// 글꼴은 U+0-FF 만 덮고 줄 높이를 작게 해서, 범위 밖 글자가 시스템 글꼴로 그려지면 줄이 커지게 한다.
	// 테스트 기기마다 깔린 글꼴이 달라 후보를 여럿 둔다(macOS · Linux CI).
	it("keeps the text line height where line-height is normal and the font lacks its glyph", async () => {
		const sources = ["Arial", "Helvetica", "DejaVu Sans", "Liberation Sans", "Noto Sans"];
		const face = new FontFace(
			"SkeletonProbe",
			sources.map((name) => `local("${name}")`).join(", "),
			{ unicodeRange: "U+0-FF", ascentOverride: "70%", descentOverride: "10%" },
		);
		// 후보가 하나도 없으면 높이 비교가 아니라 로드에서 멈춘다 - 원인을 헷갈리지 않게 그 사실을 말한다
		await face.load().catch(() => {
			throw new Error(`이 기기에 측정용 로컬 글꼴이 없다 (${sources.join(", ")}) - 후보를 더한다`);
		});
		document.fonts.add(face);
		try {
			const { getByTestId } = render(
				<div style={{ fontFamily: "SkeletonProbe", fontSize: 16, lineHeight: "normal" }}>
					<div data-testid="text">A</div>
					<Skeleton variant="line" data-testid="line" />
				</div>,
			);
			expect(rect(getByTestId("line")).height).toBe(rect(getByTestId("text")).height);
		} finally {
			document.fonts.delete(face);
		}
	});

	it("keeps a baseline-aligned label where the real value puts it", () => {
		const row = (value: ReactNode) => (
			<div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
				<span data-testid="label" style={{ fontSize: 12, lineHeight: "16px" }}>
					라벨
				</span>
				<div style={{ ...TYPO, flex: 1 }}>{value}</div>
			</div>
		);
		const loaded = render(row("값"));
		const loadedTop = rect(loaded.getByTestId("label")).top - rect(loaded.container).top;
		loaded.unmount();

		const loading = render(row(<Skeleton variant="line" />));
		const loadingTop = rect(loading.getByTestId("label")).top - rect(loading.container).top;

		expect(loadingTop).toBe(loadedTop);
	});

	it("does not add a flex item to a space-between row", () => {
		const { container } = render(
			<div style={{ ...TYPO, display: "flex", justifyContent: "space-between", width: 300 }}>
				<Skeleton variant="line" width={60} data-testid="a" />
				<Skeleton variant="line" width={40} data-testid="b" />
			</div>,
		);
		const row = rect(container.firstElementChild as HTMLElement);
		expect(rect(container.querySelector("[data-testid=a]") as HTMLElement).left).toBe(row.left);
		expect(rect(container.querySelector("[data-testid=b]") as HTMLElement).right).toBe(row.right);
	});

	it("vanilla .bt-skeleton--line matches the React line", () => {
		const { container } = render(
			<div style={TYPO}>
				<div className="bt-skeleton bt-skeleton--line" aria-hidden="true" />
			</div>,
		);
		const line = container.querySelector(".bt-skeleton--line") as HTMLElement;
		expect(rect(line).height).toBe(23);
		expect(getComputedStyle(line, "::after").height).toBe("12px");
		expect(getComputedStyle(line).backgroundImage).toBe("none");
	});

	describe("prefers-reduced-motion: reduce", () => {
		const emulate = (value: string) =>
			cdp().send("Emulation.setEmulatedMedia", {
				features: [{ name: "prefers-reduced-motion", value }],
			});
		afterEach(() => emulate(""));

		// 막대는 믹스인이 그리는 ::after 다 - 믹스인 안에서 멈춰야 앱 SCSS 가 직접 쓴 자리도 멈춘다
		it.each([
			["React", <Skeleton key="r" variant="line" data-testid="line" />],
			["Vanilla", <div key="v" className="bt-skeleton bt-skeleton--line" data-testid="line" />],
		])("%s line stops the shimmer of its bar", async (_, node) => {
			await emulate("reduce");
			const { getByTestId } = render(<div style={TYPO}>{node}</div>);
			expect(getComputedStyle(getByTestId("line"), "::after").animationName).toBe("none");
		});

		it("keeps the shimmer otherwise", () => {
			const { getByTestId } = render(<Skeleton variant="line" data-testid="line" />);
			expect(getComputedStyle(getByTestId("line"), "::after").animationName).not.toBe("none");
		});
	});
});
