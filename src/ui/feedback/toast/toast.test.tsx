import { act, fireEvent, render, renderHook, screen, waitFor } from "@testing-library/react";
import type * as React from "react";
import { compile } from "sass-embedded";
import { describe, expect, it, vi } from "vitest";
import { stubPendingAnimation } from "../../../test/stub-animation";
import { ToastProvider } from "./index";
import { useToast } from "./use-toast";

// ── Helper ───────────────────────────────────────────────────────────────────

/**
 * ToastProvider 안에서 useToast를 호출해 버튼 클릭으로 토스트를 발생시키는 헬퍼 컴포넌트
 */
function ToastTrigger({
	fn,
	label = "trigger",
}: {
	fn: (t: ReturnType<typeof useToast>) => void;
	label?: string;
}) {
	const toast = useToast();
	return (
		<button type="button" onClick={() => fn(toast)}>
			{label}
		</button>
	);
}

// ── ToastProvider ────────────────────────────────────────────────────────────

describe("ToastProvider", () => {
	it("renders children", () => {
		render(
			<ToastProvider>
				<div data-testid="child">child content</div>
			</ToastProvider>,
		);

		expect(screen.getByTestId("child")).toBeInTheDocument();
		expect(screen.getByText("child content")).toBeInTheDocument();
	});

	it("renders without children", () => {
		expect(() => render(<ToastProvider>{null}</ToastProvider>)).not.toThrow();
	});
});

// ── useToast ─────────────────────────────────────────────────────────────────

describe("useToast", () => {
	it("throws when used outside ToastProvider", () => {
		const spy = vi.spyOn(console, "error").mockImplementation(() => {});

		expect(() => renderHook(() => useToast())).toThrow("[Bigtablet DS]");

		spy.mockRestore();
	});

	it("returns all toast functions when inside ToastProvider", () => {
		const wrapper = ({ children }: { children: React.ReactNode }) => (
			<ToastProvider>{children}</ToastProvider>
		);

		const { result } = renderHook(() => useToast(), { wrapper });

		expect(result.current.success).toBeDefined();
		expect(result.current.error).toBeDefined();
		expect(result.current.warning).toBeDefined();
		expect(result.current.info).toBeDefined();
		expect(result.current.message).toBeDefined();
	});
});

// ── Toast display ─────────────────────────────────────────────────────────────

describe("Toast display", () => {
	it("shows a toast when success() is called", () => {
		render(
			<ToastProvider>
				<ToastTrigger fn={(t) => t.success("저장 완료")} />
			</ToastProvider>,
		);

		fireEvent.click(screen.getByRole("button", { name: "trigger" }));

		expect(screen.getByRole("status")).toBeInTheDocument();
		expect(screen.getByText("저장 완료", { selector: ".toast_message" })).toBeInTheDocument();
	});

	it("shows a toast when error() is called", () => {
		render(
			<ToastProvider>
				<ToastTrigger fn={(t) => t.error("오류 발생")} />
			</ToastProvider>,
		);

		fireEvent.click(screen.getByRole("button", { name: "trigger" }));

		expect(screen.getByRole("alert")).toBeInTheDocument();
		expect(screen.getByText("오류 발생", { selector: ".toast_message" })).toBeInTheDocument();
	});

	it("shows a toast when warning() is called", () => {
		render(
			<ToastProvider>
				<ToastTrigger fn={(t) => t.warning("경고 메시지")} />
			</ToastProvider>,
		);

		fireEvent.click(screen.getByRole("button", { name: "trigger" }));

		expect(screen.getByRole("status")).toBeInTheDocument();
		expect(screen.getByText("경고 메시지", { selector: ".toast_message" })).toBeInTheDocument();
	});

	it("shows a toast when info() is called", () => {
		render(
			<ToastProvider>
				<ToastTrigger fn={(t) => t.info("정보 메시지")} />
			</ToastProvider>,
		);

		fireEvent.click(screen.getByRole("button", { name: "trigger" }));

		expect(screen.getByRole("status")).toBeInTheDocument();
		expect(screen.getByText("정보 메시지", { selector: ".toast_message" })).toBeInTheDocument();
	});

	it("shows a toast when message() is called", () => {
		render(
			<ToastProvider>
				<ToastTrigger fn={(t) => t.message("기본 메시지")} />
			</ToastProvider>,
		);

		fireEvent.click(screen.getByRole("button", { name: "trigger" }));

		expect(screen.getByRole("status")).toBeInTheDocument();
		expect(screen.getByText("기본 메시지", { selector: ".toast_message" })).toBeInTheDocument();
	});

	it("shows multiple toasts at once", () => {
		function MultiTrigger() {
			const t = useToast();
			return (
				<>
					<button type="button" onClick={() => t.success("첫 번째")}>
						first
					</button>
					<button type="button" onClick={() => t.error("두 번째")}>
						second
					</button>
				</>
			);
		}

		render(
			<ToastProvider>
				<MultiTrigger />
			</ToastProvider>,
		);

		fireEvent.click(screen.getByRole("button", { name: "first" }));
		fireEvent.click(screen.getByRole("button", { name: "second" }));

		// 첫 번째는 success(role="status"), 두 번째는 error(role="alert")
		expect(screen.getByRole("status")).toBeInTheDocument();
		expect(screen.getByRole("alert")).toBeInTheDocument();
		expect(screen.getByText("첫 번째", { selector: ".toast_message" })).toBeInTheDocument();
		expect(screen.getByText("두 번째", { selector: ".toast_message" })).toBeInTheDocument();
	});

	// 기본은 아래 - 위는 머리 오른쪽 주 동작 버튼을 가린다 (#1073)
	it("puts the container at bottom-right by default and top-right on request", () => {
		const { rerender } = render(<ToastProvider>child</ToastProvider>);
		expect(document.querySelector(".toast_container")).toHaveAttribute(
			"data-placement",
			"bottom-right",
		);
		rerender(<ToastProvider placement="top-right">child</ToastProvider>);
		expect(document.querySelector(".toast_container")).toHaveAttribute(
			"data-placement",
			"top-right",
		);
	});

	it("respects maxCount option", async () => {
		function SpamTrigger() {
			const t = useToast();
			return (
				<button
					type="button"
					onClick={() => {
						t.success("msg1");
						t.success("msg2");
						t.success("msg3");
						t.success("msg4");
					}}
				>
					spam
				</button>
			);
		}

		render(
			<ToastProvider maxCount={3}>
				<SpamTrigger />
			</ToastProvider>,
		);

		fireEvent.click(screen.getByRole("button", { name: "spam" }));

		// maxCount=3 - 밀려난 하나는 퇴출 모션 동안 잠깐 남아 있다가 사라진다
		await waitFor(
			() => {
				expect(document.querySelectorAll(".toast_item")).toHaveLength(3);
			},
			{ timeout: 1500 },
		);
	});
});

// ── Toast close ───────────────────────────────────────────────────────────────

describe("Toast close", () => {
	it("removes toast after close button click (spring exit)", async () => {
		render(
			<ToastProvider>
				<ToastTrigger fn={(t) => t.success("닫기 테스트")} />
			</ToastProvider>,
		);

		fireEvent.click(screen.getByRole("button", { name: "trigger" }));
		expect(screen.getByText("닫기 테스트", { selector: ".toast_message" })).toBeInTheDocument();

		fireEvent.click(screen.getByRole("button", { name: "닫기" }));

		// spring exit 완료 후 unmount (실제 RAF 진행 대기)
		await waitFor(
			() => {
				expect(
					screen.queryByText("닫기 테스트", { selector: ".toast_message" }),
				).not.toBeInTheDocument();
			},
			{ timeout: 1500 },
		);
	});

	it("does not double-close when close is called twice rapidly", async () => {
		render(
			<ToastProvider>
				<ToastTrigger fn={(t) => t.success("중복 닫기")} />
			</ToastProvider>,
		);

		fireEvent.click(screen.getByRole("button", { name: "trigger" }));

		const closeBtn = screen.getByRole("button", { name: "닫기" });
		// 빠르게 두 번 클릭 - closingRef 가 두 번째 호출 무시
		fireEvent.click(closeBtn);
		fireEvent.click(closeBtn);

		// 결국 단 한 번만 unmount 되고 토스트 사라짐
		await waitFor(
			() => {
				expect(
					screen.queryByText("중복 닫기", { selector: ".toast_message" }),
				).not.toBeInTheDocument();
			},
			{ timeout: 1500 },
		);
	});
});

// ── useToast error message ──────────────────────────────────────────────────

describe("useToast error message", () => {
	it("throws with the full Korean guidance message when used outside ToastProvider", () => {
		const spy = vi.spyOn(console, "error").mockImplementation(() => {});

		expect(() => renderHook(() => useToast())).toThrow("[Bigtablet DS] useToast는 <ToastProvider>");

		spy.mockRestore();
	});

	it("returns five distinct toast methods", () => {
		const wrapper = ({ children }: { children: React.ReactNode }) => (
			<ToastProvider>{children}</ToastProvider>
		);

		const { result } = renderHook(() => useToast(), { wrapper });

		expect(typeof result.current.success).toBe("function");
		expect(typeof result.current.error).toBe("function");
		expect(typeof result.current.warning).toBe("function");
		expect(typeof result.current.info).toBe("function");
		expect(typeof result.current.message).toBe("function");

		// 각 메서드는 서로 다른 함수 인스턴스여야 함
		const fns = new Set([
			result.current.success,
			result.current.error,
			result.current.warning,
			result.current.info,
			result.current.message,
		]);
		expect(fns.size).toBe(5);
	});
});

// ── Toast portal & a11y ─────────────────────────────────────────────────────

describe("Toast portal & a11y", () => {
	it("renders the toast container into document.body via createPortal", () => {
		render(
			<ToastProvider>
				<div data-testid="app-root">
					<ToastTrigger fn={(t) => t.success("포탈 테스트")} />
				</div>
			</ToastProvider>,
		);

		fireEvent.click(screen.getByRole("button", { name: "trigger" }));

		const container = document.querySelector(".toast_container");
		expect(container).not.toBeNull();
		// 포탈은 document.body 직속 자식으로 렌더링됨 (app-root 안이 아님)
		const appRoot = screen.getByTestId("app-root");
		expect(appRoot.contains(container)).toBe(false);
	});

	it("sets the proper aria attributes on the toast region", () => {
		render(
			<ToastProvider>
				<ToastTrigger fn={(t) => t.info("aria 검사")} />
			</ToastProvider>,
		);

		fireEvent.click(screen.getByRole("button", { name: "trigger" }));

		// 컨테이너는 랜드마크일 뿐 라이브 리전이 아니다 - 공지는 안쪽 숨은 영역이 맡는다 (#994)
		const region = screen.getByRole("region", { name: "알림" });
		expect(region).not.toHaveAttribute("aria-live");
		expect(screen.getByRole("status")).toHaveTextContent("aria 검사");
		// 메시지는 토스트 안에도 남는다 - 버튼이 어느 메시지에 붙었는지 알 수 있게
		expect(region.querySelector(".toast_live")).not.toHaveAttribute("aria-hidden");
	});

	it("uses role=alert only for error variant and role=status for the rest", () => {
		function AllVariants() {
			const t = useToast();
			return (
				<>
					<button type="button" onClick={() => t.success("s")}>
						s
					</button>
					<button type="button" onClick={() => t.warning("w")}>
						w
					</button>
					<button type="button" onClick={() => t.info("i")}>
						i
					</button>
					<button type="button" onClick={() => t.message("m")}>
						m
					</button>
					<button type="button" onClick={() => t.error("e")}>
						e
					</button>
				</>
			);
		}

		render(
			<ToastProvider>
				<AllVariants />
			</ToastProvider>,
		);

		fireEvent.click(screen.getByRole("button", { name: "s" }));
		fireEvent.click(screen.getByRole("button", { name: "w" }));
		fireEvent.click(screen.getByRole("button", { name: "i" }));
		fireEvent.click(screen.getByRole("button", { name: "m" }));
		fireEvent.click(screen.getByRole("button", { name: "e" }));

		// error 만 alert 영역에, 나머지 4개는 status 영역에 읽힌다 - 영역은 하나씩이다 (#994)
		expect(screen.getByRole("alert").querySelectorAll("p")).toHaveLength(1);
		expect(screen.getByRole("status").querySelectorAll("p")).toHaveLength(4);
	});

	it("respects custom closeLabel prop", () => {
		render(
			// 기본값이 "닫기" 이므로 커스텀 값은 그와 달라야 주입이 실제로 먹었는지 알 수 있다
			<ToastProvider closeLabel="Dismiss">
				<ToastTrigger fn={(t) => t.success("커스텀 라벨")} />
			</ToastProvider>,
		);

		fireEvent.click(screen.getByRole("button", { name: "trigger" }));

		expect(screen.getByRole("button", { name: "Dismiss" })).toBeInTheDocument();
		expect(screen.queryByRole("button", { name: "닫기" })).not.toBeInTheDocument();
	});

	it("names the toast region in Korean by default and lets the app override it", () => {
		const { unmount } = render(
			<ToastProvider>
				<ToastTrigger fn={(t) => t.success("기본 리전 이름")} />
			</ToastProvider>,
		);
		fireEvent.click(screen.getByRole("button", { name: "trigger" }));
		expect(screen.getByRole("region", { name: "알림" })).toBeInTheDocument();
		unmount();

		render(
			<ToastProvider regionLabel="Notifications">
				<ToastTrigger fn={(t) => t.success("커스텀 리전 이름")} />
			</ToastProvider>,
		);
		fireEvent.click(screen.getByRole("button", { name: "trigger" }));
		expect(screen.getByRole("region", { name: "Notifications" })).toBeInTheDocument();
		expect(screen.queryByRole("region", { name: "알림" })).not.toBeInTheDocument();
	});
});

// 비어 있는 리전이 랜드마크 목록에 늘 남지 않게 - 공지 영역은 첫 알림을 위해 처음부터 있다 (#1059)
describe("Toast region landmark", () => {
	it("is a landmark only while a toast is shown, and keeps the announcers ready", async () => {
		render(
			<ToastProvider>
				<ToastTrigger fn={(t) => t.success("저장했습니다")} />
			</ToastProvider>,
		);
		expect(screen.queryByRole("region")).not.toBeInTheDocument();
		expect(document.querySelectorAll(".toast_announcer")).toHaveLength(2);

		fireEvent.click(screen.getByRole("button", { name: "trigger" }));
		expect(screen.getByRole("region", { name: "알림" })).toBeInTheDocument();

		fireEvent.click(screen.getByRole("button", { name: "닫기" }));
		await waitFor(() => expect(document.querySelector(".toast_item")).toBeNull(), {
			timeout: 1500,
		});
		expect(screen.queryByRole("region")).not.toBeInTheDocument();
	});
});

// ── Toast tone classes ───────────────────────────────────────────────────

describe("Toast tone classes", () => {
	it.each([
		["success", "toast_progress_success", "toast_icon_success"],
		["error", "toast_progress_error", "toast_icon_error"],
		["warning", "toast_progress_warning", "toast_icon_warning"],
		["info", "toast_progress_info", "toast_icon_info"],
		["neutral", "toast_progress_neutral", "toast_icon_neutral"],
	] as const)(
		"applies %s tone classes to progress bar and icon",
		(tone, progressClass, iconClass) => {
			render(
				<ToastProvider>
					<ToastTrigger
						fn={(t) => {
							if (tone === "neutral") t.message("tone");
							else t[tone]("tone");
						}}
					/>
				</ToastProvider>,
			);

			fireEvent.click(screen.getByRole("button", { name: "trigger" }));

			const progress = document.querySelector(`.${progressClass}`);
			const icon = document.querySelector(`.${iconClass}`);
			expect(progress).not.toBeNull();
			expect(icon).not.toBeNull();
		},
	);

	it("sets --toast-duration CSS variable from duration prop", () => {
		render(
			<ToastProvider>
				<ToastTrigger fn={(t) => t.success("듀레이션 검사", 5000)} />
			</ToastProvider>,
		);

		fireEvent.click(screen.getByRole("button", { name: "trigger" }));

		const progress = document.querySelector(".toast_progress") as HTMLElement | null;
		expect(progress).not.toBeNull();
		expect(progress?.style.getPropertyValue("--toast-duration")).toBe("5000ms");
	});

	it("falls back to default 3000ms duration when not provided", () => {
		render(
			<ToastProvider>
				<ToastTrigger fn={(t) => t.success("기본 듀레이션")} />
			</ToastProvider>,
		);

		fireEvent.click(screen.getByRole("button", { name: "trigger" }));

		const progress = document.querySelector(".toast_progress") as HTMLElement | null;
		expect(progress?.style.getPropertyValue("--toast-duration")).toBe("3000ms");
	});

	it("keeps error toasts for 6000ms by default", () => {
		render(
			<ToastProvider>
				<ToastTrigger fn={(t) => t.error("실패")} />
			</ToastProvider>,
		);

		fireEvent.click(screen.getByRole("button", { name: "trigger" }));

		const progress = document.querySelector(".toast_progress") as HTMLElement | null;
		expect(progress?.style.getPropertyValue("--toast-duration")).toBe("6000ms");
	});
});

// ── Toast auto-dismiss ──────────────────────────────────────────────────────

describe("Toast auto-dismiss", () => {
	// 자동 닫힘(progress 애니메이션의 animationend → close)은 **jsdom 에서 구동할 수 없다**.
	// jsdom 에 `AnimationEvent` 생성자가 없어서 React 가 `onAnimationEnd` 를 아예 배선하지
	// 않는다 - 포탈 안이든 밖이든 핸들러가 한 번도 불리지 않는 것을 격리 실험으로 확인했다.
	// 여기 오래 skip 돼 있던 테스트는 그 이유로 통과할 수 없었고, 본문도 지금은 없는 260ms
	// 슬라이드아웃 setTimeout 을 기다리고 있었다. 지웠다.
	//
	// 대신 Chromium 실측으로 확인한다 - 토스트 3개를 띄우고 첫 번째를 마우스로 닫으면 포커스가
	// 이웃 토스트로 넘어가는데, 그 토스트의 progress 가 `running` 으로 남고 5초 뒤 전부
	// 사라진다. 키보드 Tab 으로 닫기 버튼에 가면 `:focus-visible` 이라 `paused` 가 된다
	// (WCAG 2.2.1). 그 대비가 style.scss 의 일시정지 규칙이 지키는 계약이다.

	it("toast remains in DOM during the exit transition then unmounts", async () => {
		const anim = stubPendingAnimation();
		render(
			<ToastProvider>
				<ToastTrigger fn={(t) => t.success("exiting 상태")} />
			</ToastProvider>,
		);

		fireEvent.click(screen.getByRole("button", { name: "trigger" }));
		const item = document.querySelector(".toast_item");
		expect(item).not.toBeNull();

		fireEvent.click(screen.getByRole("button", { name: "닫기" }));

		// 퇴출 transition 진행 중 - 잠시 DOM 유지
		expect(document.querySelector(".toast_item")).not.toBeNull();

		// transition 완료 후 unmount
		await act(async () => anim.finish());
		await waitFor(
			() => {
				expect(document.querySelector(".toast_item")).toBeNull();
			},
			{ timeout: 1500 },
		);
	});
});

// ── Toast unique ids & stack order ──────────────────────────────────────────

describe("Toast stack & ids", () => {
	it("appends newer toasts at the end of the container (corner side, #1154)", () => {
		function StackTrigger() {
			const t = useToast();
			return (
				<>
					<button type="button" onClick={() => t.success("첫째")}>
						a
					</button>
					<button type="button" onClick={() => t.success("둘째")}>
						b
					</button>
					<button type="button" onClick={() => t.success("셋째")}>
						c
					</button>
				</>
			);
		}

		render(
			<ToastProvider>
				<StackTrigger />
			</ToastProvider>,
		);

		fireEvent.click(screen.getByRole("button", { name: "a" }));
		fireEvent.click(screen.getByRole("button", { name: "b" }));
		fireEvent.click(screen.getByRole("button", { name: "c" }));

		const items = Array.from(document.querySelectorAll(".toast_item .toast_message")).map(
			(el) => el.textContent,
		);

		// 끝에 붙인다 - 기본(아래) 배치에서 모서리 쪽. 위 배치는 CSS column-reverse 가 뒤집는다
		expect(items).toEqual(["첫째", "둘째", "셋째"]);
	});

	it("removes the oldest toast when maxCount is exceeded", async () => {
		const anim = stubPendingAnimation();
		function SpamTrigger() {
			const t = useToast();
			return (
				<button
					type="button"
					onClick={() => {
						t.success("old");
						t.success("mid");
						t.success("new");
					}}
				>
					spam
				</button>
			);
		}

		render(
			<ToastProvider maxCount={2}>
				<SpamTrigger />
			</ToastProvider>,
		);

		fireEvent.click(screen.getByRole("button", { name: "spam" }));

		// maxCount=2 에 밀린 "old" 는 즉시 잘리지 않고 닫기 버튼과 같은 퇴출 모션을 탄다 -
		// 한 프레임에 사라지면 그 안의 포커스가 body 로 떨어진다.
		expect(screen.getByText("old", { selector: ".toast_message" })).toBeInTheDocument();
		expect(screen.getByText("mid", { selector: ".toast_message" })).toBeInTheDocument();
		expect(screen.getByText("new", { selector: ".toast_message" })).toBeInTheDocument();

		await act(async () => anim.finish());
		await waitFor(
			() => {
				expect(screen.queryByText("old", { selector: ".toast_message" })).not.toBeInTheDocument();
			},
			{ timeout: 1500 },
		);
		expect(screen.getByText("mid", { selector: ".toast_message" })).toBeInTheDocument();
		expect(screen.getByText("new", { selector: ".toast_message" })).toBeInTheDocument();
	});

	it("shows nothing for maxCount <= 0 instead of flashing a toast in and out", () => {
		// 지원 범위 밖이지만 타입은 막지 않는다. 예전 slice 동작(아무것도 렌더 안 함)을 유지한다.
		render(
			<ToastProvider maxCount={0}>
				<ToastTrigger fn={(t) => t.success("보이면 안 됨")} />
			</ToastProvider>,
		);

		fireEvent.click(screen.getByRole("button", { name: "trigger" }));

		expect(
			screen.queryByText("보이면 안 됨", { selector: ".toast_message" }),
		).not.toBeInTheDocument();
	});

	it("hands focus to an adjacent toast when the focused toast is evicted by maxCount", async () => {
		function StepTrigger() {
			const t = useToast();
			return (
				<>
					<button type="button" onClick={() => t.success("첫 번째")}>
						one
					</button>
					<button type="button" onClick={() => t.success("두 번째")}>
						two
					</button>
				</>
			);
		}

		render(
			<ToastProvider maxCount={1}>
				<StepTrigger />
			</ToastProvider>,
		);

		fireEvent.click(screen.getByRole("button", { name: "one" }));
		const firstClose = screen.getByRole("button", { name: "닫기" });
		firstClose.focus();
		expect(document.activeElement).toBe(firstClose);

		// 새 토스트가 첫 토스트를 밀어낸다. 밀려난 쪽에 있던 포커스는 body 가 아니라
		// 남아 있는 토스트의 닫기 버튼으로 가야 한다.
		fireEvent.click(screen.getByRole("button", { name: "two" }));

		await waitFor(
			() => {
				expect(
					screen.queryByText("첫 번째", { selector: ".toast_message" }),
				).not.toBeInTheDocument();
			},
			{ timeout: 1500 },
		);
		const remainingClose = screen.getByRole("button", { name: "닫기" });
		expect(document.activeElement).toBe(remainingClose);
	});

	it("merges the same tone and message into one toast without an id", () => {
		function MultiTrigger() {
			const t = useToast();
			return (
				<button
					type="button"
					onClick={() => {
						const a = t.success("같은 메시지");
						const b = t.success("같은 메시지");
						t.error("같은 메시지");
						t.success("다른 메시지");
						t.success("같은 메시지", { action: { label: "되돌리기", onClick: () => {} } });
						ids.push(a, b);
					}}
				>
					dup
				</button>
			);
		}
		const ids: string[] = [];

		render(
			<ToastProvider>
				<MultiTrigger />
			</ToastProvider>,
		);

		fireEvent.click(screen.getByRole("button", { name: "dup" }));

		// 같은 톤 · 같은 문구는 하나로 합치고 같은 id 를 돌려준다. 톤이 다르거나 액션이 붙으면 따로 쌓는다
		expect(ids[0]).toBe(ids[1]);
		expect(document.querySelectorAll(".toast_item")).toHaveLength(4);
	});

	it("hands focus to an adjacent toast when a focused toast is closed (WCAG 2.4.3)", async () => {
		function MultiTrigger() {
			const t = useToast();
			return (
				<button
					type="button"
					onClick={() => {
						t.success("첫 번째");
						t.success("두 번째");
					}}
				>
					two
				</button>
			);
		}

		render(
			<ToastProvider>
				<MultiTrigger />
			</ToastProvider>,
		);

		fireEvent.click(screen.getByRole("button", { name: "two" }));

		const closeButtons = screen.getAllByRole("button", { name: "닫기" });
		expect(closeButtons).toHaveLength(2);

		// 첫 번째(맨 위) 토스트의 닫기 버튼에 포커스를 두고 닫으면,
		// 포커스가 body 로 유실되지 않고 인접 토스트의 닫기 버튼으로 이관되어야 한다.
		closeButtons[0]!.focus();
		fireEvent.click(closeButtons[0]!);

		await waitFor(() => {
			expect(document.activeElement).toBe(closeButtons[1]);
		});
	});
});

// ── dismiss / update / action ────────────────────────────────────────────────

describe("Toast programmatic control", () => {
	it("returns an id from every show method", () => {
		let ids: unknown[] = [];
		render(
			<ToastProvider>
				<ToastTrigger
					fn={(t) => {
						ids = [t.success("a"), t.error("b"), t.warning("c"), t.info("d"), t.message("e")];
					}}
				/>
			</ToastProvider>,
		);

		fireEvent.click(screen.getByRole("button", { name: "trigger" }));

		expect(ids).toHaveLength(5);
		for (const id of ids) expect(id).toMatch(/^toast_\d+$/);
		expect(new Set(ids).size).toBe(5);
	});

	it("dismiss(id) leaves through the same exit path as the close button", async () => {
		const anim = stubPendingAnimation();
		let id = "";
		render(
			<ToastProvider>
				<ToastTrigger fn={(t) => (id = t.info("닫힐 것"))} label="show" />
				<ToastTrigger fn={(t) => t.dismiss(id)} label="dismiss" />
			</ToastProvider>,
		);

		fireEvent.click(screen.getByRole("button", { name: "show" }));
		fireEvent.click(screen.getByRole("button", { name: "dismiss" }));

		// 즉시 잘라내지 않는다 - 퇴출 모션 동안 남아 있다가 사라진다.
		expect(screen.getByText("닫힐 것", { selector: ".toast_message" })).toBeInTheDocument();
		await act(async () => anim.finish());
		await waitFor(
			() => {
				expect(
					screen.queryByText("닫힐 것", { selector: ".toast_message" }),
				).not.toBeInTheDocument();
			},
			{ timeout: 1500 },
		);
	});

	// 같은 id 는 새로 쌓지 않고 그 자리에서 갱신한다 - 막대를 새로 돌리고 문구를 다시 공지한다 (#1154)
	it("show with the same id refreshes the toast in place instead of stacking", () => {
		vi.useFakeTimers();
		const ids: string[] = [];
		render(
			<ToastProvider>
				<ToastTrigger fn={(t) => ids.push(t.info("저장했습니다", { id: "save" }))} />
			</ToastProvider>,
		);

		fireEvent.click(screen.getByRole("button", { name: "trigger" }));
		const progress = document.querySelector(".toast_progress");
		act(() => {
			vi.advanceTimersByTime(1000);
		});
		expect(screen.getByRole("status")).toBeEmptyDOMElement();
		fireEvent.click(screen.getByRole("button", { name: "trigger" }));

		expect(ids).toEqual(["save", "save"]);
		expect(document.querySelectorAll(".toast_item")).toHaveLength(1);
		// 같은 문구도 다시 공지하고, 막대는 새로 마운트돼 처음부터 센다
		expect(screen.getByRole("status")).toHaveTextContent("저장했습니다");
		expect(document.querySelector(".toast_progress")).not.toBe(progress);
		vi.useRealTimers();
	});

	it("a refreshed toast takes the new message, tone and dismiss by id", async () => {
		const anim = stubPendingAnimation();
		render(
			<ToastProvider>
				<ToastTrigger fn={(t) => t.info("저장 중", { id: "save" })} label="a" />
				<ToastTrigger fn={(t) => t.success("저장 완료", { id: "save" })} label="b" />
				<ToastTrigger fn={(t) => t.dismiss("save")} label="c" />
			</ToastProvider>,
		);

		fireEvent.click(screen.getByRole("button", { name: "a" }));
		fireEvent.click(screen.getByRole("button", { name: "b" }));
		expect(document.querySelectorAll(".toast_item")).toHaveLength(1);
		expect(screen.getByText("저장 완료", { selector: ".toast_message" })).toBeInTheDocument();
		expect(document.querySelector(".toast_icon_success")).not.toBeNull();

		fireEvent.click(screen.getByRole("button", { name: "c" }));
		expect(document.querySelector(".toast_item")).toHaveAttribute("data-state", "closed");
		// 닫히는 중인 같은 id 는 갱신하지 않고 새로 띄운다 - React key 는 내부 uid 라 겹치지 않는다
		fireEvent.click(screen.getByRole("button", { name: "a" }));
		expect(
			Array.from(document.querySelectorAll(".toast_item"), (el) => el.getAttribute("data-state")),
		).toEqual(["closed", "open"]);
		await act(async () => anim.finish());
	});

	it("a toast closed by its button is not refreshed by the same id while it exits", async () => {
		const anim = stubPendingAnimation();
		render(
			<ToastProvider>
				<ToastTrigger fn={(t) => t.info("저장했습니다", { id: "save" })} />
			</ToastProvider>,
		);
		fireEvent.click(screen.getByRole("button", { name: "trigger" }));
		fireEvent.click(screen.getByRole("button", { name: "닫기" }));
		fireEvent.click(screen.getByRole("button", { name: "trigger" }));

		const states = () =>
			Array.from(document.querySelectorAll(".toast_item"), (el) => el.getAttribute("data-state"));
		expect(states()).toEqual(["closed", "open"]);
		// 닫힌 것의 퇴출이 끝나도 새 알림은 남는다
		await act(async () => anim.finish());
		await waitFor(() => expect(states()).toEqual(["open"]));
	});

	it("never hands out an auto id that a caller already chose", () => {
		const ids: string[] = [];
		render(
			<ToastProvider>
				<ToastTrigger
					fn={(t) => {
						ids.push(t.info("a", { id: "toast_999999" }));
						ids.push(t.info("b"));
					}}
				/>
			</ToastProvider>,
		);
		fireEvent.click(screen.getByRole("button", { name: "trigger" }));
		expect(ids[0]).toBe("toast_999999");
		expect(ids[1]).not.toBe("toast_999999");
		expect(document.querySelectorAll(".toast_item")).toHaveLength(2);
	});

	// 큰 직접 고른 id 둘이 섞여도 자동 id 가 그중 하나와 겹치지 않는다 - 같은 배치에서 앞서 넣은 것까지 본다
	it("skips auto ids already taken in the queue, even within the same batch", () => {
		const ids: string[] = [];
		render(
			<ToastProvider>
				<ToastTrigger
					fn={(t) => {
						// 자동 다음 번호를 직접 고른 뒤, 큰 수를 섞는다 (예전 "시퀀스 밀기" 방식이 겹치던 순서)
						const next = `toast_${Number(t.info("probe").slice(6)) + 1}`;
						ids.push(t.info("첫째", { id: next }));
						ids.push(t.info("큰 수", { id: "toast_999999999999999" }));
						ids.push(t.info("둘째"));
					}}
				/>
			</ToastProvider>,
		);
		fireEvent.click(screen.getByRole("button", { name: "trigger" }));
		expect(new Set(ids).size).toBe(3);
		expect(document.querySelectorAll(".toast_item")).toHaveLength(4);
	});

	// 안전 정수를 넘는 id 로 시퀀스를 밀면 ++ 가 값을 못 바꿔 자동 id 끼리 겹쳤을 것이다
	it("keeps auto ids distinct after a caller id beyond the safe integer range", () => {
		const ids: string[] = [];
		render(
			<ToastProvider>
				<ToastTrigger
					fn={(t) => {
						ids.push(t.info("a", { id: "toast_9007199254740992" }));
						ids.push(t.info("b"));
						ids.push(t.info("c"));
					}}
				/>
			</ToastProvider>,
		);
		fireEvent.click(screen.getByRole("button", { name: "trigger" }));
		expect(new Set(ids).size).toBe(3);
		expect(document.querySelectorAll(".toast_item")).toHaveLength(3);
	});

	// 닫히면서 자리를 접는다 - auto 높이는 transition 이 안 돌아 지금 높이를 박는다 (#1154)
	it("pins the current height inline when closing so the slot can collapse", async () => {
		const anim = stubPendingAnimation();
		const spy = vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(62);
		render(
			<ToastProvider>
				<ToastTrigger fn={(t) => t.info("접힘")} />
			</ToastProvider>,
		);
		fireEvent.click(screen.getByRole("button", { name: "trigger" }));
		fireEvent.click(screen.getByRole("button", { name: "닫기" }));

		expect(
			document.querySelector<HTMLElement>(".toast_item")?.style.getPropertyValue("--toast-height"),
		).toBe("62px");
		spy.mockRestore();
		await act(async () => anim.finish());
	});

	it("dismiss ignores unknown ids", async () => {
		render(
			<ToastProvider>
				<ToastTrigger
					fn={(t) => {
						t.info("남는다");
						t.dismiss("toast_nope");
					}}
				/>
			</ToastProvider>,
		);

		fireEvent.click(screen.getByRole("button", { name: "trigger" }));
		expect(screen.getByText("남는다", { selector: ".toast_message" })).toBeInTheDocument();
	});

	it("update(id, patch) changes message and tone in place", () => {
		let id = "";
		render(
			<ToastProvider>
				<ToastTrigger
					fn={(t) => (id = t.info("업로드 중…", { duration: Infinity }))}
					label="show"
				/>
				<ToastTrigger
					fn={(t) => t.update(id, { message: "업로드 완료", tone: "error" })}
					label="update"
				/>
			</ToastProvider>,
		);

		fireEvent.click(screen.getByRole("button", { name: "show" }));
		expect(screen.getByRole("status")).toHaveTextContent("업로드 중…");

		fireEvent.click(screen.getByRole("button", { name: "update" }));
		// 같은 토스트 하나가 바뀐다 - 새로 뜨지 않는다.
		expect(
			screen.queryByText("업로드 중…", { selector: ".toast_message" }),
		).not.toBeInTheDocument();
		expect(screen.getByRole("alert")).toHaveTextContent("업로드 완료");
		expect(screen.getAllByRole("button", { name: "닫기" })).toHaveLength(1);
	});

	// 0 이하도 Infinity 와 같다 - 0ms 진행 바가 animationend 로 바로 닫아 토스트가 안 보였다 (#1071)
	it.each([Infinity, 0, -1])("does not auto-dismiss when duration is %s", (duration) => {
		render(
			<ToastProvider>
				<ToastTrigger fn={(t) => t.info("계속 떠 있음", { duration })} />
			</ToastProvider>,
		);

		fireEvent.click(screen.getByRole("button", { name: "trigger" }));

		// 진행 바가 없으면 onAnimationEnd 도 없다 - 자동 닫힘 경로 자체가 빠진다.
		expect(document.querySelector(".toast_progress")).toBeNull();
		expect(screen.getByText("계속 떠 있음", { selector: ".toast_message" })).toBeInTheDocument();
	});

	it("restarts the progress bar when update changes duration", () => {
		let id = "";
		render(
			<ToastProvider>
				<ToastTrigger fn={(t) => (id = t.info("진행", { duration: 9000 }))} label="show" />
				<ToastTrigger fn={(t) => t.update(id, { duration: 4000 })} label="finish" />
			</ToastProvider>,
		);

		fireEvent.click(screen.getByRole("button", { name: "show" }));
		const before = document.querySelector<HTMLElement>(".toast_progress");
		expect(before?.style.getPropertyValue("--toast-duration")).toBe("9000ms");

		fireEvent.click(screen.getByRole("button", { name: "finish" }));
		const after = document.querySelector<HTMLElement>(".toast_progress");
		expect(after?.style.getPropertyValue("--toast-duration")).toBe("4000ms");
		// CSS 애니메이션은 같은 요소에서 값만 바꾸면 이어서 돈다 - 새 duration 으로 처음부터
		// 다시 돌려면 요소가 다시 마운트돼야 한다. key 가 그 일을 한다.
		expect(after).not.toBe(before);
	});

	it("shows a persistent toast without a progress bar, then gives it one on update", () => {
		let id = "";
		render(
			<ToastProvider>
				<ToastTrigger fn={(t) => (id = t.info("진행", { duration: Infinity }))} label="show" />
				<ToastTrigger fn={(t) => t.update(id, { duration: 4000 })} label="finish" />
			</ToastProvider>,
		);

		fireEvent.click(screen.getByRole("button", { name: "show" }));
		expect(document.querySelector(".toast_progress")).toBeNull();

		fireEvent.click(screen.getByRole("button", { name: "finish" }));
		const bar = document.querySelector<HTMLElement>(".toast_progress");
		expect(bar?.style.getPropertyValue("--toast-duration")).toBe("4000ms");
	});

	it("runs the action then closes the toast", async () => {
		const onClick = vi.fn();
		render(
			<ToastProvider>
				<ToastTrigger
					fn={(t) => t.message("삭제됨", { action: { label: "실행 취소", onClick } })}
				/>
			</ToastProvider>,
		);

		fireEvent.click(screen.getByRole("button", { name: "trigger" }));
		fireEvent.click(screen.getByRole("button", { name: "실행 취소" }));

		expect(onClick).toHaveBeenCalledTimes(1);
		await waitFor(
			() => {
				expect(
					screen.queryByText("삭제됨", { selector: ".toast_message" }),
				).not.toBeInTheDocument();
			},
			{ timeout: 1500 },
		);
	});

	it("runs the action only once when the button is hit again during the exit", async () => {
		const onClick = vi.fn();
		render(
			<ToastProvider>
				<ToastTrigger
					fn={(t) => t.message("삭제됨", { action: { label: "실행 취소", onClick } })}
				/>
			</ToastProvider>,
		);

		fireEvent.click(screen.getByRole("button", { name: "trigger" }));
		const action = screen.getByRole("button", { name: "실행 취소" });
		// 퇴출 모션 동안 버튼은 DOM 에 남아 있다 - 더블클릭·연속 Enter 를 흉내낸다.
		fireEvent.click(action);
		fireEvent.click(action);
		fireEvent.keyDown(action, { key: "Enter" });

		expect(onClick).toHaveBeenCalledTimes(1);
		await waitFor(
			() => {
				expect(
					screen.queryByText("삭제됨", { selector: ".toast_message" }),
				).not.toBeInTheDocument();
			},
			{ timeout: 1500 },
		);
	});

	it("moves the announcement from status to alert when update turns it into an error, keeping the item node", () => {
		let id = "";
		render(
			<ToastProvider>
				<ToastTrigger
					fn={(t) => (id = t.info("업로드 중…", { duration: Infinity }))}
					label="show"
				/>
				<ToastTrigger fn={(t) => t.update(id, { tone: "error", message: "실패" })} label="fail" />
				<ToastTrigger fn={(t) => t.update(id, { message: "재시도 중" })} label="retry" />
			</ToastProvider>,
		);

		fireEvent.click(screen.getByRole("button", { name: "show" }));
		const itemBefore = document.querySelector(".toast_item");
		expect(screen.getByRole("status")).toHaveTextContent("업로드 중…");

		// 보조기술은 긴급도를 노드 삽입 시점에 정한다 - 실패는 alert 영역에 새 노드로 들어가야 assertive 로 읽힌다
		fireEvent.click(screen.getByRole("button", { name: "fail" }));
		const failLine = screen.getByRole("alert").querySelector("p");
		expect(failLine).toHaveTextContent("실패");
		// 바깥 토스트 노드는 그대로다 - 진입 모션이 다시 돌지 않고 버튼 포커스도 살아 있다.
		expect(document.querySelector(".toast_item")).toBe(itemBefore);

		// 문구가 바뀌면 새 노드로 다시 넣는다 - 같은 노드의 텍스트만 바꾸면 놓치는 보조기술이 있다
		fireEvent.click(screen.getByRole("button", { name: "retry" }));
		const retryLine = Array.from(screen.getByRole("alert").querySelectorAll("p")).at(-1);
		expect(retryLine).toHaveTextContent("재시도 중");
		expect(retryLine).not.toBe(failLine);
	});

	// 공지 영역은 문구만 담는다 - 닫기 · 액션 버튼 이름이 섞이지 않는다 (#994)
	it("announces only the message, not the close or action button names", () => {
		render(
			<ToastProvider>
				<ToastTrigger
					fn={(t) =>
						t.message("삭제했습니다", { action: { label: "실행 취소", onClick: () => {} } })
					}
				/>
			</ToastProvider>,
		);
		fireEvent.click(screen.getByRole("button", { name: "trigger" }));
		expect(screen.getByRole("status")).toHaveTextContent(/^삭제했습니다$/);
		expect(screen.getByRole("region", { name: "알림" })).not.toHaveAttribute("aria-live");
	});

	it("update(id, { action: null }) removes the action button", () => {
		let id = "";
		render(
			<ToastProvider>
				<ToastTrigger
					fn={(t) => {
						id = t.message("삭제됨", {
							duration: Infinity,
							action: { label: "실행 취소", onClick: vi.fn() },
						});
					}}
					label="show"
				/>
				<ToastTrigger fn={(t) => t.update(id, { action: null })} label="strip" />
			</ToastProvider>,
		);

		fireEvent.click(screen.getByRole("button", { name: "show" }));
		expect(screen.getByRole("button", { name: "실행 취소" })).toBeInTheDocument();

		fireEvent.click(screen.getByRole("button", { name: "strip" }));
		expect(screen.queryByRole("button", { name: "실행 취소" })).not.toBeInTheDocument();
	});

	it("still accepts a bare duration number as the second argument", () => {
		render(
			<ToastProvider>
				<ToastTrigger fn={(t) => t.success("옛 호출", 7000)} />
			</ToastProvider>,
		);

		fireEvent.click(screen.getByRole("button", { name: "trigger" }));
		const bar = document.querySelector<HTMLElement>(".toast_progress");
		expect(bar?.style.getPropertyValue("--toast-duration")).toBe("7000ms");
	});

	// 공지 문구는 읽힌 뒤 비운다 - 리전을 훑을 때 토스트 안 메시지와 겹치지 않게 (#994)
	describe("Toast announcer clears after announcing", () => {
		it("empties the status region after a second", async () => {
			vi.useFakeTimers();
			render(
				<ToastProvider>
					<ToastTrigger fn={(t) => t.info("잠깐", { duration: Infinity })} />
				</ToastProvider>,
			);
			fireEvent.click(screen.getByRole("button", { name: "trigger" }));
			expect(screen.getByRole("status")).toHaveTextContent("잠깐");
			await act(async () => {
				vi.advanceTimersByTime(1000);
			});
			expect(screen.getByRole("status")).toBeEmptyDOMElement();
			expect(screen.getByText("잠깐", { selector: ".toast_message" })).toBeInTheDocument();
			vi.useRealTimers();
		});
	});
});

// ── 안전 영역 ──

/**
 * 토스트 가장자리 거리는 기기 안전 영역을 본다 (#1297) - BottomNav 가 없으면 `--bt-bottom-inset` 이 0 이라
 * 홈 인디케이터 위에, 가로 모드에서는 노치 밑에 토스트가 겹쳤다. Chromium 은 `env(safe-area-inset-*)` 를
 * 흉내 낼 수 없어 컴파일된 선언으로 본다. 안전 영역이 0 일 때 자리가 그대로인지는 브라우저 테스트가 본다.
 */

const toastDeclarations = (file: string, container: string) => {
	const { css } = compile(file, { loadPaths: [process.cwd()] });
	const found: Record<string, string[]> = {};
	for (const [, selector = "", body = ""] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
		// 배치 속성이 붙은 꼴(`.toast_container[data-placement=…]`)도 컨테이너 규칙이다
		const own = new RegExp(`${container.replace(".", "\\.")}(\\[[^\\]]*\\])*$`);
		if (!own.test(selector.trim())) continue;
		for (const [, prop = "", value = ""] of body.matchAll(/([\w-]+):\s*([^;]+);/g)) {
			found[prop] = [...(found[prop] ?? []), value];
		}
	}
	return found;
};

describe.each([
	["src/ui/feedback/toast/style.scss", ".toast_container"],
	["src/vanilla/bigtablet.scss", ".bt-toast-container"],
])("%s", (file, container) => {
	const d = toastDeclarations(file, container);

	it.each([
		["bottom", "safe-area-inset-bottom"],
		["top", "safe-area-inset-top"],
		["left", "safe-area-inset-left"],
		["right", "safe-area-inset-right"],
		["max-height", "safe-area-inset-bottom"],
		["max-width", "safe-area-inset-left"],
	])("%s 는 %s 를 본다", (prop, inset) => {
		expect(d[prop]?.length).toBeGreaterThan(0);
		for (const value of d[prop] ?? []) if (value !== "auto") expect(value).toContain(inset);
	});

	it("BottomNav 높이(안전 영역 포함)와 안전 영역을 더하지 않고 큰 쪽을 쓴다", () => {
		expect(d.bottom?.[0]).toContain(
			"max(var(--bt-bottom-inset, 0px), env(safe-area-inset-bottom, 0px))",
		);
	});
});
