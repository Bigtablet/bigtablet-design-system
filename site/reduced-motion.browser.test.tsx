// 모션 줄이기(prefers-reduced-motion: reduce)에서 문서 예제에 남는 움직임을 찾는다.
// 규칙은 AGENTS.md "Reduced motion 필수 준수" - 컴포넌트 SCSS 에 블록이 있어도 선택자가 실제 움직이는
// 요소를 놓치면 정적 검사로는 모른다. 예제를 그려 계산된 스타일로 본다.
import { render } from "@testing-library/react";
import type { ComponentType } from "react";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { cdp } from "vitest/browser";

const examples = import.meta.glob<{ default: ComponentType }>("./examples/**/*.tsx", {
	eager: true,
});

// browser-setup 은 레이아웃 측정을 위해 transition 을 0s 로 고정한다 - 여기서는 진짜 값을 봐야 해서 걷는다
let removed: HTMLStyleElement | undefined;
beforeAll(async () => {
	removed = [...document.head.querySelectorAll("style")].find((s) =>
		s.textContent?.includes("transition-duration: 0s !important"),
	);
	// 못 찾으면 transition 이 계속 0s 라 아래 검사가 조용히 무의미해진다 - 여기서 멈춘다
	expect(
		removed,
		"browser-setup 의 transition 고정 스타일을 찾지 못했다 - 문구가 바뀌었는지 확인",
	).toBeDefined();
	removed?.remove();
	await cdp().send("Emulation.setEmulatedMedia", {
		features: [{ name: "prefers-reduced-motion", value: "reduce" }],
	});
});
afterAll(async () => {
	if (removed) document.head.appendChild(removed);
	await cdp().send("Emulation.setEmulatedMedia", { features: [] });
});

const seconds = (list: string) =>
	Math.max(0, ...list.split(",").map((v) => Number.parseFloat(v) || 0));

// WCAG 2.3.3 의 "모션" 은 움직임 - 위치 · 크기 · 회전이 바뀌는 것이다. 색 · 배경 · 투명도가 서서히 바뀌는
// hover 는 움직임이 아니라 모션 줄이기에서도 둔다
const MOVING =
	/^(all|transform|translate|scale|rotate|width|height|max-height|max-width|min-height|grid-template-rows|grid-template-columns|top|right|bottom|left|inset|margin.*|padding.*)$/;
const movingTransition = (cs: CSSStyleDeclaration) => {
	const props = cs.transitionProperty.split(",").map((p) => p.trim());
	const durations = cs.transitionDuration.split(",").map((d) => Number.parseFloat(d) || 0);
	return props.filter((p, i) => MOVING.test(p) && (durations[i % durations.length] ?? 0) > 0);
};

/** 모션 줄이기에서도 움직이는 요소. 무한 반복(로딩 스피너 · 스켈레톤)은 진행 표시라 허용한다 */
function movingIn(container: HTMLElement) {
	const found: string[] = [];
	for (const el of [container, ...container.querySelectorAll<HTMLElement>("*")]) {
		for (const pseudo of [null, "::before", "::after"] as const) {
			const cs = getComputedStyle(el, pseudo);
			const name = `${el.className.toString().split(" ")[0] || el.tagName.toLowerCase()}${pseudo ?? ""}`;
			const moving = movingTransition(cs);
			if (moving.length > 0) found.push(`${name} transition ${moving.join(", ")}`);
			if (
				cs.animationName !== "none" &&
				seconds(cs.animationDuration) > 0 &&
				cs.animationIterationCount !== "infinite"
			) {
				found.push(`${name} animation ${cs.animationName} ${cs.animationDuration}`);
			}
		}
	}
	return [...new Set(found)];
}

describe("문서 예제 - 모션 줄이기", () => {
	it.each(Object.entries(examples).map(([file, mod]) => [file.slice(11, -4), mod.default]))(
		"%s",
		(_id, Example) => {
			const { container } = render(<Example />);
			expect(movingIn(container)).toEqual([]);
		},
	);
});
