import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { cdp } from "vitest/browser";
import { Switch } from "./index";
import "./style.scss";
import "../../../vanilla/scss/_switch.scss";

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

/** 손잡이의 트랙 안 여백(왼쪽·위·오른쪽)을 잰다. */
const insets = (track: HTMLElement) => {
	const t = track.getBoundingClientRect();
	const h = (track.firstElementChild as HTMLElement).getBoundingClientRect();
	return { left: h.left - t.left, top: h.top - t.top, right: t.right - h.right };
};

// 꺼짐: 작은 손잡이가 위·옆 6px. 켜짐: 큰 손잡이가 위·오른쪽 2px (두 크기 모두)
const OFF = { left: 6, top: 6 };
const ON = { top: 2, right: 2 };

describe("Switch thumb position (Chromium)", () => {
	it.each(["sm", "md"] as const)("centers the React %s thumb with equal insets", async (size) => {
		const { rerender } = render(<Switch aria-label="알림" size={size} checked={false} />);
		const track = screen.getByRole("switch");
		await expect.poll(() => insets(track)).toMatchObject(OFF);

		rerender(<Switch aria-label="알림" size={size} checked />);
		await expect.poll(() => insets(track)).toMatchObject(ON);
	});

	it.each(["sm", "md"] as const)("places the Vanilla %s thumb like React", async (size) => {
		render(
			<button
				type="button"
				className={`bt-switch bt-switch--${size}`}
				role="switch"
				aria-checked="false"
			>
				<span className="bt-switch__thumb" />
			</button>,
		);
		const track = screen.getByRole("switch");
		await expect.poll(() => insets(track)).toMatchObject(OFF);

		track.classList.add("bt-switch--on");
		await expect.poll(() => insets(track)).toMatchObject(ON);
	});
});

// 손잡이 · 켜진 트랙을 배경으로만 그린다 - 고대비에서도 켬/끔이 보여야 한다 (#1001)
describe("Switch in forced-colors mode (Chromium)", () => {
	it("draws the thumb in CanvasText and the on track in Highlight, React and Vanilla", async () => {
		await emulateForcedColors("active");
		try {
			render(
				<>
					<Switch aria-label="끔" />
					<Switch aria-label="켬" defaultChecked />
				</>,
			);
			const host = document.createElement("div");
			host.innerHTML =
				'<button class="bt-switch" aria-label="v끔"><span class="bt-switch__thumb"></span></button>' +
				'<button class="bt-switch bt-switch--on" aria-label="v켬"><span class="bt-switch__thumb"></span></button>';
			document.body.appendChild(host);

			const thumb = (name: string) =>
				getComputedStyle(
					screen.getByRole(name.startsWith("v") ? "button" : "switch", { name })
						.firstElementChild as Element,
				).backgroundColor;
			const track = (name: string) =>
				getComputedStyle(screen.getByRole(name.startsWith("v") ? "button" : "switch", { name }))
					.backgroundColor;
			for (const off of ["끔", "v끔"]) expect(thumb(off)).toBe(systemColor("CanvasText"));
			for (const on of ["켬", "v켬"]) {
				expect(track(on)).toBe(systemColor("Highlight"));
				expect(thumb(on)).toBe(systemColor("HighlightText"));
			}
			host.remove();
		} finally {
			await emulateForcedColors("none");
		}
	});
});

// lg 를 sm → md 와 같은 비율로 더했다 - 켜진 손잡이는 위 · 아래 · 오른쪽 여백이 같아야 한다 (#1227)
describe("Switch lg size (Chromium)", () => {
	it("draws a 56x32 track with an evenly inset thumb", () => {
		const { container } = render(<Switch size="lg" defaultChecked aria-label="알림" />);
		const track = (container.querySelector(".switch") as HTMLElement).getBoundingClientRect();
		const thumb = (container.querySelector(".switch_thumb") as HTMLElement).getBoundingClientRect();
		expect([track.width, track.height]).toEqual([56, 32]);
		expect([thumb.width, thumb.height]).toEqual([28, 28]);
		expect(Math.round(track.right - thumb.right)).toBe(Math.round(thumb.top - track.top));
		expect(Math.round(thumb.bottom)).toBe(Math.round(track.bottom - (thumb.top - track.top)));
	});
});

describe("Switch touch target (Chromium, #1301)", () => {
	it.each(["sm", "md"] as const)(
		"makes the %s hit area at least 44x44 on touch devices (React · Vanilla)",
		async (size) => {
			render(
				<>
					<Switch size={size} aria-label="알림" />
					<button
						type="button"
						className={`bt-switch bt-switch--${size}`}
						role="switch"
						aria-checked="false"
						aria-label="바닐라"
					>
						<span className="bt-switch__thumb" />
					</button>
				</>,
			);
			await cdp().send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
			try {
				for (const el of screen.getAllByRole("switch")) {
					const after = getComputedStyle(el, "::after");
					expect(Number.parseFloat(after.height), el.className).toBeGreaterThanOrEqual(44);
					expect(Number.parseFloat(after.width), el.className).toBeGreaterThanOrEqual(44);
				}
			} finally {
				await cdp().send("Emulation.setTouchEmulationEnabled", { enabled: false });
			}
		},
	);
});
