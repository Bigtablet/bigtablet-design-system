import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import * as React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { stubPendingAnimation } from "../../../test/stub-animation";
import { unlockBodyScroll } from "../../../utils";
import { Modal, ModalStep, ModalSteps } from "./index";

const stubReducedMotion = () => {
	vi.stubGlobal(
		"matchMedia",
		vi.fn().mockImplementation((query: string) => ({
			matches: query.includes("prefers-reduced-motion"),
			media: query,
			addEventListener: vi.fn(),
			removeEventListener: vi.fn(),
			addListener: vi.fn(),
			removeListener: vi.fn(),
			dispatchEvent: vi.fn(),
		})),
	);
};

describe("Modal", () => {
	afterEach(() => {
		// 잠금과 진행도 보고는 모듈 상태다 - 테스트가 중간에 실패해도 다음 테스트로 새지 않게.
		let guard = 0;
		while (document.body.dataset.openModals && guard++ < 10) unlockBodyScroll();
		document.body.removeAttribute("data-open-modals");
		document.documentElement.style.cssText = "";
		vi.unstubAllGlobals();
		// `unstubAllGlobals` 는 `vi.stubGlobal` 만 되돌린다 - `stubGutter` 가 건 프로토타입
		// 스파이(`Element.prototype.getBoundingClientRect`)는 남아 이후 테스트에서 모든
		// 요소가 1265x0 을 돌려준다. 설정에 `restoreMocks` 가 없어 여기서 직접 되돌린다.
		vi.restoreAllMocks();
	});

	it("renders without motion when prefers-reduced-motion is set", () => {
		vi.stubGlobal(
			"matchMedia",
			vi.fn().mockImplementation((query: string) => ({
				matches: query.includes("prefers-reduced-motion"),
				media: query,
				addEventListener: vi.fn(),
				removeEventListener: vi.fn(),
				addListener: vi.fn(),
				removeListener: vi.fn(),
				dispatchEvent: vi.fn(),
			})),
		);

		render(
			<Modal open onClose={() => {}} title="Reduced">
				Content
			</Modal>,
		);

		// reduced-motion 은 CSS(token.presence)가 transition 을 끈다. JS 는 인라인 모션 값을 쓰지 않는다.
		const panel = screen.getByRole("dialog").querySelector(".modal_panel") as HTMLElement;
		expect(panel).toBeInTheDocument();
		expect(panel.style.transform).toBe("");
		expect(panel.style.opacity).toBe("");
	});

	it("keeps Tab inside the panel even though the panel stops other keys from bubbling", () => {
		// 패널은 Escape 외의 키를 stopPropagation 으로 막는다(소비자 단축키 격리). React 는 그 호출을
		// 포탈 컨테이너(body)에서 네이티브 이벤트에 전달하므로 document 에 건 트랩은 Tab 을 못 받았다 -
		// 실측으로 마지막 탭 정지에서 Tab 을 치면 포커스가 딤 뒤 트리거로 나갔다. 트랩은 컨테이너에 건다.
		render(
			<Modal open onClose={() => {}} title="T" showCloseIcon={false}>
				<button type="button">first</button>
				<button type="button">last</button>
			</Modal>,
		);
		const last = screen.getByRole("button", { name: "last" });
		last.focus();
		fireEvent.keyDown(last, { key: "Tab" });
		// 첫 탭 정지는 스크롤 wrapper(.modal_body, tabIndex 0)다.
		expect(document.activeElement).toHaveClass("modal_body");

		fireEvent.keyDown(document.activeElement as HTMLElement, { key: "Tab", shiftKey: true });
		expect(document.activeElement).toBe(last);
	});

	it("renders when open", () => {
		render(
			<Modal open onClose={() => {}}>
				Modal content
			</Modal>,
		);
		expect(screen.getByRole("dialog")).toBeInTheDocument();
		expect(screen.getByText("Modal content")).toBeInTheDocument();
	});

	it("does not render when closed", () => {
		render(
			<Modal open={false} onClose={() => {}}>
				Modal content
			</Modal>,
		);
		expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
	});

	it("renders with title", () => {
		render(
			<Modal open onClose={() => {}} title="Modal Title">
				Content
			</Modal>,
		);
		expect(screen.getByText("Modal Title")).toBeInTheDocument();
	});

	it("calls onClose when overlay is clicked", () => {
		const handleClose = vi.fn();
		render(
			<Modal open onClose={handleClose}>
				Content
			</Modal>,
		);

		const overlay = screen.getByRole("dialog");
		fireEvent.pointerDown(overlay);
		fireEvent.click(overlay);
		expect(handleClose).toHaveBeenCalledTimes(1);
	});

	it("does not close on overlay click when closeOnOverlay is false", () => {
		const handleClose = vi.fn();
		render(
			<Modal open onClose={handleClose} closeOnOverlay={false}>
				Content
			</Modal>,
		);

		const overlay = screen.getByRole("dialog");
		fireEvent.pointerDown(overlay);
		fireEvent.click(overlay);
		expect(handleClose).not.toHaveBeenCalled();
	});

	it("does not close when clicking inside modal panel", () => {
		const handleClose = vi.fn();
		render(
			<Modal open onClose={handleClose}>
				<button type="button">Inside button</button>
			</Modal>,
		);

		fireEvent.click(screen.getByText("Inside button"));
		expect(handleClose).not.toHaveBeenCalled();
	});

	it("closes on Escape key press", () => {
		const handleClose = vi.fn();
		render(
			<Modal open onClose={handleClose}>
				Content
			</Modal>,
		);

		fireEvent.keyDown(document.querySelector(".modal_panel") as HTMLElement, { key: "Escape" });
		expect(handleClose).toHaveBeenCalledTimes(1);
	});

	it("has correct accessibility attributes", () => {
		render(
			<Modal open onClose={() => {}}>
				Content
			</Modal>,
		);

		const dialog = screen.getByRole("dialog");
		expect(dialog).toHaveAttribute("aria-modal", "true");
	});

	it("applies custom width", () => {
		render(
			<Modal open onClose={() => {}} width={800}>
				Content
			</Modal>,
		);

		const panel = screen.getByRole("dialog").querySelector(".modal_panel");
		expect(panel).toHaveStyle({ width: "800px" });
	});

	it("applies custom className to panel", () => {
		render(
			<Modal open onClose={() => {}} className="custom-modal">
				Content
			</Modal>,
		);

		const panel = screen.getByRole("dialog").querySelector(".modal_panel");
		expect(panel).toHaveClass("custom-modal");
	});

	it("keeps scroll locked when one of multiple open modals is closed", async () => {
		const anim = stubPendingAnimation();
		const { rerender } = render(
			<>
				<Modal open onClose={() => {}}>
					First
				</Modal>
				<Modal open onClose={() => {}}>
					Second
				</Modal>
			</>,
		);

		expect(document.documentElement.style.overflow).toBe("hidden");
		expect(document.body.dataset.openModals).toBe("2");

		// Close the second modal
		rerender(
			<>
				<Modal open onClose={() => {}}>
					First
				</Modal>
				<Modal open={false} onClose={() => {}}>
					Second
				</Modal>
			</>,
		);

		// First modal still open - scroll must remain locked
		expect(document.documentElement.style.overflow).toBe("hidden");
		// 닫힌 모달도 퇴출 애니메이션 동안 계속 렌더되므로 그 잠금이 아직 살아 있다.
		// 닫기 시작 즉시 풀면 `scrollbar-gutter` 보정이 사라져 거터에 빈 띠가 보인다.
		expect(document.body.dataset.openModals).toBe("2");

		// 두 번째의 퇴출이 끝나면 카운터가 내려가고, 첫 번째 잠금은 그대로 남는다.
		await act(async () => anim.finish());
		await waitFor(() => expect(document.body.dataset.openModals).toBe("1"));
		expect(document.documentElement.style.overflow).toBe("hidden");
	});

	it("releases the scroll lock when unmounted while still open", () => {
		// 전역 스택은 `{mounted && <Modal open />}` 로 붙였다 떼는 경우가 있다. 잠금이
		// `shouldRender` 에 묶여 있어도 unmount 시 effect cleanup 이 돌아야 풀린다.
		const { unmount } = render(
			<Modal open onClose={() => {}}>
				Body
			</Modal>,
		);
		expect(document.documentElement.style.overflow).toBe("hidden");

		unmount();

		expect(document.documentElement.style.overflow).not.toBe("hidden");
		expect(document.body.dataset.openModals).toBeUndefined();
	});

	it("releases the scroll lock under reduced motion", async () => {
		// 잠금이 `shouldRender` 에 묶여 있으므로, 퇴출 완료 콜백이 발화하지 않으면 페이지가
		// 영구히 잠긴다. reduced-motion 은 transition 이 없어 기다릴 애니메이션이 없는 경로다.
		stubReducedMotion();
		const { rerender } = render(
			<Modal open onClose={() => {}}>
				Body
			</Modal>,
		);
		expect(document.documentElement.style.overflow).toBe("hidden");

		rerender(
			<Modal open={false} onClose={() => {}}>
				Body
			</Modal>,
		);

		await waitFor(() => expect(document.documentElement.style.overflow).not.toBe("hidden"));
		expect(document.body.dataset.openModals).toBeUndefined();
	});

	it("activates the focus trap when toggled open after mounting closed", () => {
		// 닫힌 채로 마운트 → open=true 로 전환하는 일반적인 controlled 패턴에서도 트랩이 걸려야 함
		const { rerender } = render(
			<Modal open={false} onClose={() => {}} title="Trap">
				<button type="button">First action</button>
			</Modal>,
		);
		rerender(
			<Modal open onClose={() => {}} title="Trap">
				<button type="button">First action</button>
			</Modal>,
		);
		const panel = screen.getByRole("dialog").querySelector(".modal_panel");
		expect(panel?.contains(document.activeElement)).toBe(true);
	});

	it("renders the portal and traps focus when mounted already open (isMounted gate)", () => {
		// 마운트 시점부터 open=true - isMounted 게이트가 걸려 서버/첫 렌더엔 null 이지만,
		// mount effect 이후 포털이 붙고 focus trap 이 활성화되어야 한다. (가드가 영구 null 로
		// 깨지면 dialog 가 안 뜨고 이 테스트가 실패한다.)
		render(
			<Modal open onClose={() => {}} title="Trap">
				<button type="button">First action</button>
			</Modal>,
		);
		const panel = screen.getByRole("dialog").querySelector(".modal_panel");
		expect(panel).not.toBeNull();
		expect(panel?.contains(document.activeElement)).toBe(true);
	});

	it("calls onClose once on Escape from inside the modal (no duplicate handler)", () => {
		const handleClose = vi.fn();
		render(
			<Modal open onClose={handleClose}>
				Content
			</Modal>,
		);
		fireEvent.keyDown(document.querySelector(".modal_panel") as HTMLElement, { key: "Escape" });
		expect(handleClose).toHaveBeenCalledTimes(1);
	});

	it("forwards data props and merges consumer style", () => {
		render(
			<Modal
				open
				onClose={() => {}}
				data-testid="panel-x"
				style={{ backgroundColor: "rgb(255, 0, 0)" }}
			>
				Content
			</Modal>,
		);
		// 포털 렌더라 render container 밖(document.body)에 붙는다
		const panel = document.querySelector(".modal_panel") as HTMLElement;
		expect(panel).toHaveAttribute("data-testid", "panel-x");
		expect(panel.style.backgroundColor).toBe("rgb(255, 0, 0)");
	});

	// ── 오버레이 닫기 판정 ───────────────────────────────────────────────────
	// 패널에서 누르고 오버레이에서 놓으면 `click` 은 공통 조상인 오버레이에 디스패치된다.
	// 텍스트 선택 같은 정상 조작이 닫기로 이어져 폼 입력이 사라지던 버그.
	it("does not close when a drag starts in the panel and ends on the overlay", () => {
		const handleClose = vi.fn();
		render(
			<Modal open onClose={handleClose}>
				Content
			</Modal>,
		);
		const overlay = screen.getByRole("dialog");
		const panel = document.querySelector(".modal_panel") as HTMLElement;

		fireEvent.pointerDown(panel);
		fireEvent.click(overlay);
		expect(handleClose).not.toHaveBeenCalled();
	});

	it("does not close when a click lands on the panel", () => {
		const handleClose = vi.fn();
		render(
			<Modal open onClose={handleClose}>
				Content
			</Modal>,
		);
		const panel = document.querySelector(".modal_panel") as HTMLElement;
		fireEvent.pointerDown(panel);
		fireEvent.click(panel);
		expect(handleClose).not.toHaveBeenCalled();
	});

	// ── 접근성 이름 ──────────────────────────────────────────────────────────
	// 폴백("Dialog")을 없앴다 - 이름을 빼먹으면 조용히 영어로 채워지는 대신
	// 이름 없는 대화상자가 되어 axe `aria-dialog-name` 이 잡는다.
	it("leaves the dialog unnamed when neither title nor aria-label is given", () => {
		render(
			<Modal open onClose={() => {}}>
				Content
			</Modal>,
		);
		const overlay = screen.getByRole("dialog");
		expect(overlay).not.toHaveAttribute("aria-label");
		expect(overlay).not.toHaveAttribute("aria-labelledby");
	});

	it("names the dialog from aria-label when there is no title", () => {
		render(
			<Modal open onClose={() => {}} aria-label="설정">
				Content
			</Modal>,
		);
		expect(screen.getByRole("dialog", { name: "설정" })).toBeInTheDocument();
	});

	// role="document" 제거 - ARIA 1.0 시절 워크어라운드였고 현대 스크린리더엔 불필요하다.
	it("does not nest a document role inside the dialog", () => {
		render(
			<Modal open onClose={() => {}} title="제목">
				Content
			</Modal>,
		);
		expect(document.querySelector(".modal_panel")).not.toHaveAttribute("role");
	});

	// 본문 wrapper 는 스크롤을 위해 tabIndex=0 을 갖지만, 초기 포커스는 그 빈 div 가 아니라
	// 안쪽의 첫 상호작용 요소로 가야 한다. close 버튼이 없으면 wrapper 가 DOM 상 첫 매치가 된다.
	it("focuses the first control inside the body, not the scroll wrapper", () => {
		render(
			<Modal open onClose={() => {}} showCloseIcon={false} title="폼">
				<input aria-label="이름" />
			</Modal>,
		);
		expect(document.activeElement).toBe(screen.getByLabelText("이름"));
	});

	it("still keeps the scroll wrapper in the tab cycle", () => {
		render(
			<Modal open onClose={() => {}} showCloseIcon={false} title="폼">
				<input aria-label="이름" />
			</Modal>,
		);
		const body = document.querySelector(".modal_body") as HTMLElement;
		expect(body.tabIndex).toBe(0);
	});

	// ── 퇴출 수명 ────────────────────────────────────────────────────────────
	it("does not fire onExited for a modal that was never opened", () => {
		const onExited = vi.fn();
		render(
			<Modal open={false} onClose={() => {}} onExited={onExited}>
				Content
			</Modal>,
		);
		expect(onExited).not.toHaveBeenCalled();
	});

	// reduced-motion 에서 spring 이 immediate 라 퇴출이 한 틱에 끝난다 - 실제 타이밍을 기다리지
	// 않고 "언마운트된 뒤에 발화한다" 는 계약만 확인한다.
	it("fires onExited after the panel unmounts", async () => {
		vi.stubGlobal(
			"matchMedia",
			vi.fn().mockImplementation((query: string) => ({
				matches: query.includes("prefers-reduced-motion"),
				media: query,
				addEventListener: vi.fn(),
				removeEventListener: vi.fn(),
				addListener: vi.fn(),
				removeListener: vi.fn(),
				dispatchEvent: vi.fn(),
			})),
		);
		const onExited = vi.fn();
		const { rerender } = render(
			<Modal open onClose={() => {}} onExited={onExited} title="상세">
				Content
			</Modal>,
		);
		expect(onExited).not.toHaveBeenCalled();

		rerender(
			<Modal open={false} onClose={() => {}} onExited={onExited} title="상세">
				Content
			</Modal>,
		);
		await waitFor(() => expect(onExited).toHaveBeenCalledTimes(1));
		expect(document.querySelector(".modal_panel")).toBeNull();
		vi.unstubAllGlobals();
	});

	// ── children freeze ──────────────────────────────────────────────────────
	// 부모가 open 과 본문을 같은 값에 묶는 것은 흔한 형태다. 그때 본문이 먼저 사라지면
	// 제목만 남은 빈 패널이 페이드아웃해 두 단계로 닫히는 것이 보인다.
	it("keeps the last children through the exit animation", () => {
		stubPendingAnimation();
		const { rerender } = render(
			<Modal open onClose={() => {}} title="상세">
				<p>상세 내용</p>
			</Modal>,
		);
		expect(screen.getByText("상세 내용")).toBeInTheDocument();

		// 닫는 tick 에 부모가 데이터를 비운다
		rerender(<Modal open={false} onClose={() => {}} title="상세" />);
		expect(screen.getByText("상세 내용")).toBeInTheDocument();
	});

	it("lets new children win when reopened during the exit animation", () => {
		stubPendingAnimation();
		const { rerender } = render(
			<Modal open onClose={() => {}} title="상세">
				<p>첫 번째</p>
			</Modal>,
		);
		rerender(<Modal open={false} onClose={() => {}} title="상세" />);
		expect(screen.getByText("첫 번째")).toBeInTheDocument();

		rerender(
			<Modal open onClose={() => {}} title="상세">
				<p>두 번째</p>
			</Modal>,
		);
		expect(screen.getByText("두 번째")).toBeInTheDocument();
		expect(screen.queryByText("첫 번째")).not.toBeInTheDocument();
	});

	// ── dismissible ──────────────────────────────────────────────────────────
	it("blocks both Escape and overlay click when dismissible is false", () => {
		const handleClose = vi.fn();
		render(
			<Modal open onClose={handleClose} dismissible={false}>
				Content
			</Modal>,
		);
		const overlay = screen.getByRole("dialog");
		fireEvent.pointerDown(overlay);
		fireEvent.click(overlay);
		fireEvent.keyDown(document.querySelector(".modal_panel") as HTMLElement, { key: "Escape" });
		expect(handleClose).not.toHaveBeenCalled();
	});

	it("wins over closeOnOverlay when both are given", () => {
		const handleClose = vi.fn();
		render(
			<Modal open onClose={handleClose} closeOnOverlay={false} dismissible>
				Content
			</Modal>,
		);
		const overlay = screen.getByRole("dialog");
		fireEvent.pointerDown(overlay);
		fireEvent.click(overlay);
		expect(handleClose).toHaveBeenCalledTimes(1);
	});

	it("leaves Escape working when only closeOnOverlay is off", () => {
		const handleClose = vi.fn();
		render(
			<Modal open onClose={handleClose} closeOnOverlay={false}>
				Content
			</Modal>,
		);
		fireEvent.keyDown(document.querySelector(".modal_panel") as HTMLElement, { key: "Escape" });
		expect(handleClose).toHaveBeenCalledTimes(1);
	});

	// 열려 있는 동안 children 이 바뀌면 기억도 따라가야 한다. 초기값만 붙잡으면 닫을 때
	// 처음 열었을 때의 본문으로 되돌아간다.
	it("freezes the children it had when it closed, not the ones it opened with", () => {
		stubPendingAnimation();
		const { rerender } = render(
			<Modal open onClose={() => {}} title="상세">
				<p>첫 내용</p>
			</Modal>,
		);
		rerender(
			<Modal open onClose={() => {}} title="상세">
				<p>바뀐 내용</p>
			</Modal>,
		);
		rerender(<Modal open={false} onClose={() => {}} title="상세" />);

		expect(screen.getByText("바뀐 내용")).toBeInTheDocument();
		expect(screen.queryByText("첫 내용")).not.toBeInTheDocument();
	});

	// dismissible={false} 라도 Escape 스택에는 등록돼야 한다. 등록하지 않으면 최상단 자리를
	// 비워, Escape 가 아래에 있는 오버레이로 내려가 사용자가 보고 있지 않은 것이 닫힌다.
	it("consumes Escape instead of letting it reach the overlay beneath", () => {
		const outerClose = vi.fn();
		const innerClose = vi.fn();
		const { rerender } = render(
			<Modal open onClose={outerClose} title="아래">
				<Modal open={false} onClose={innerClose} dismissible={false} title="위">
					<button type="button">보호된 폼</button>
				</Modal>
			</Modal>,
		);
		// 아래 모달이 먼저, 위 모달을 나중에 연다 → 위 모달이 스택 최상단
		rerender(
			<Modal open onClose={outerClose} title="아래">
				<Modal open onClose={innerClose} dismissible={false} title="위">
					<button type="button">보호된 폼</button>
				</Modal>
			</Modal>,
		);

		fireEvent.keyDown(screen.getByText("보호된 폼"), { key: "Escape" });

		// 위 모달은 dismissible={false} 라 닫히지 않고, 아래 모달도 닫히지 않는다
		expect(innerClose).not.toHaveBeenCalled();
		expect(outerClose).not.toHaveBeenCalled();
	});

	// children 만 얼리면 같은 데이터에 묶인 footer/title 이 먼저 사라져 같은 버그가 재현된다.
	it("freezes title, description and footer along with children", () => {
		stubPendingAnimation();
		const { rerender } = render(
			<Modal
				open
				onClose={() => {}}
				title="항목 제목"
				description="항목 설명"
				footer={<button type="button">삭제</button>}
			>
				<p>항목 본문</p>
			</Modal>,
		);
		rerender(<Modal open={false} onClose={() => {}} />);

		expect(screen.getByText("항목 제목")).toBeInTheDocument();
		expect(screen.getByText("항목 설명")).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "삭제" })).toBeInTheDocument();
		expect(screen.getByText("항목 본문")).toBeInTheDocument();
	});

	// ── 등장/퇴출 애니메이션 ─────────────────────────────────────────────────
	// 모션은 CSS(token.presence)가 `data-state` 를 보고 한다. 처음부터 open=true 로 마운트돼도
	// `@starting-style` 이 진입을 그린다(#522 - 스프링 시절 `from` 누락으로 등장 모션이 사라졌던 버그).
	it("marks the overlay and panel open, then closed while the exit runs", () => {
		stubPendingAnimation();
		const { rerender } = render(
			<Modal open onClose={() => {}} title="상세">
				본문
			</Modal>,
		);
		const panel = document.querySelector(".modal_panel") as HTMLElement;
		const overlay = screen.getByRole("dialog");
		expect(overlay).toHaveAttribute("data-state", "open");
		expect(panel).toHaveAttribute("data-state", "open");

		rerender(
			<Modal open={false} onClose={() => {}} title="상세">
				본문
			</Modal>,
		);
		expect(overlay).toHaveAttribute("data-state", "closed");
		expect(panel).toHaveAttribute("data-state", "closed");
	});

	// 처음부터 열린 채 마운트돼도 퇴출 수명(onExited)은 같다.
	it("keeps the exit lifecycle intact after mounting already open", async () => {
		vi.stubGlobal(
			"matchMedia",
			vi.fn().mockImplementation((query: string) => ({
				matches: query.includes("prefers-reduced-motion"),
				media: query,
				addEventListener: vi.fn(),
				removeEventListener: vi.fn(),
				addListener: vi.fn(),
				removeListener: vi.fn(),
				dispatchEvent: vi.fn(),
			})),
		);
		const onExited = vi.fn();
		const { rerender } = render(
			<Modal open onClose={() => {}} onExited={onExited} title="상세">
				본문
			</Modal>,
		);
		rerender(
			<Modal open={false} onClose={() => {}} onExited={onExited} title="상세">
				본문
			</Modal>,
		);
		await waitFor(() => expect(onExited).toHaveBeenCalledTimes(1));
		expect(document.querySelector(".modal_panel")).toBeNull();
		vi.unstubAllGlobals();
	});
	it("puts initial focus on the first control in the body, not the close button", () => {
		// 첫 조작이 "닫기" 가 되면 Space/Enter 한 번에 모달이 사라지고, 폼 모달에서는 사용자가
		// Tab 을 한 번 더 쳐야 첫 입력에 닿는다.
		render(
			<Modal open onClose={() => {}} title="가입">
				<input aria-label="이메일" />
				<button type="button">보내기</button>
			</Modal>,
		);

		expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "이메일" }));
	});

	it("focuses the close button, not a footer action, when there is no body", () => {
		// 확인 모달은 children 없이 description + footer 만 쓰는 모양이 흔하다. 그때 본문이
		// 아예 그려지지 않아, 닫기 버튼만 건너뛰게 만들면 다음 후보가 footer 의 첫 버튼이 된다 -
		// 그 자리가 destructive 인 패턴이라 열자마자 삭제에 포커스가 놓인다.
		render(
			<Modal
				open
				onClose={() => {}}
				title="프로젝트 삭제"
				description="되돌릴 수 없습니다"
				footer={
					<>
						<button type="button">삭제</button>
						<button type="button">취소</button>
					</>
				}
			/>,
		);

		expect(document.activeElement).toBe(screen.getByRole("button", { name: "닫기" }));
	});

	// 닫기 버튼도 없으면 패널로 간다 - footer 의 destructive 버튼이 아니다 (#982)
	it("focuses the panel, not a footer action, when there is no body and no close button", () => {
		render(
			<Modal
				open
				title="프로젝트 삭제"
				footer={<button type="button">삭제</button>}
				className="confirm_panel"
			/>,
		);
		expect(document.activeElement).toHaveClass("confirm_panel");
	});

	it("still focuses the close button when the body has no control", () => {
		render(
			<Modal open onClose={() => {}} title="안내">
				읽고 닫으세요
			</Modal>,
		);

		expect(document.activeElement).toBe(screen.getByRole("button", { name: "닫기" }));
	});

	it("puts initial focus on initialFocusRef instead of the first body control", () => {
		const searchRef = React.createRef<HTMLInputElement>();
		render(
			<Modal open onClose={() => {}} title="검색" initialFocusRef={searchRef}>
				<button type="button">고급 필터</button>
				<input ref={searchRef} aria-label="검색어" />
			</Modal>,
		);

		expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "검색어" }));
	});

	it("lets initialFocusRef pick a footer button the default order would skip", () => {
		// 위험 확인 Modal - 기본 순서는 footer 를 건너뛰어 닫기 버튼으로 가지만, 소비자가 "취소" 를
		// 지정하면 그리로 간다.
		const cancelRef = React.createRef<HTMLButtonElement>();
		render(
			<Modal
				open
				onClose={() => {}}
				title="삭제"
				initialFocusRef={cancelRef}
				footer={
					<>
						<button type="button">삭제</button>
						<button type="button" ref={cancelRef}>
							취소
						</button>
					</>
				}
			/>,
		);

		expect(document.activeElement).toBe(screen.getByRole("button", { name: "취소" }));
	});

	// ── 뮤테이션 테스트(`pnpm test:mutation`)에서 살아남은 분기 ──────────────────────

	it("does not take Escape while closed", () => {
		const onClose = vi.fn();
		render(
			<Modal open={false} onClose={onClose}>
				Content
			</Modal>,
		);
		fireEvent.keyDown(document, { key: "Escape" });
		expect(onClose).not.toHaveBeenCalled();
	});

	it("tolerates Escape, overlay click and exit without callbacks", async () => {
		const { rerender } = render(<Modal open>Content</Modal>);
		const overlay = screen.getByRole("dialog");
		expect(() => {
			fireEvent.keyDown(document, { key: "Escape" });
			fireEvent.pointerDown(overlay);
			fireEvent.click(overlay);
		}).not.toThrow();
		rerender(<Modal open={false}>Content</Modal>);
		await waitFor(() => expect(document.querySelector(".modal_panel")).toBeNull());
	});

	it("does not close on an overlay click that never started on the overlay", () => {
		const onClose = vi.fn();
		render(
			<Modal open onClose={onClose}>
				Content
			</Modal>,
		);
		fireEvent.click(screen.getByRole("dialog"));
		expect(onClose).not.toHaveBeenCalled();
	});

	it("does not close when a press starts on the overlay but the click lands on the panel", () => {
		const onClose = vi.fn();
		render(
			<Modal open onClose={onClose}>
				Content
			</Modal>,
		);
		fireEvent.pointerDown(screen.getByRole("dialog"));
		fireEvent.click(document.querySelector(".modal_panel") as HTMLElement);
		expect(onClose).not.toHaveBeenCalled();
	});

	it("keeps keys other than Escape from reaching handlers above the modal", () => {
		const onKeyDown = vi.fn();
		render(
			<div onKeyDown={onKeyDown}>
				<Modal open onClose={() => {}}>
					<input aria-label="입력" />
				</Modal>
			</div>,
		);
		fireEvent.keyDown(screen.getByLabelText("입력"), { key: "a" });
		expect(onKeyDown).not.toHaveBeenCalled();
	});

	it("names the dialog from aria-label even when a title exists", () => {
		render(
			<Modal open onClose={() => {}} title="제목" aria-label="설정">
				Content
			</Modal>,
		);
		const dialog = screen.getByRole("dialog");
		expect(dialog).toHaveAttribute("aria-label", "설정");
		expect(dialog).not.toHaveAttribute("aria-labelledby");
	});

	it("names the dialog from its title when there is no aria-label", () => {
		render(
			<Modal open onClose={() => {}} title="제목">
				Content
			</Modal>,
		);
		expect(screen.getByRole("dialog", { name: "제목" })).toHaveAttribute(
			"aria-labelledby",
			document.querySelector(".modal_title")?.id,
		);
	});

	it("renders no title, description or footer slots when they are empty", () => {
		render(
			<Modal open onClose={() => {}}>
				Content
			</Modal>,
		);
		expect(document.querySelector(".modal_title")).toBeNull();
		expect(document.querySelector(".modal_description")).toBeNull();
		expect(document.querySelector(".modal_footer")).toBeNull();
	});

	it("aligns the footer to the end by default and to the requested side otherwise", () => {
		// 클래스 이름까지만 본다 - 실제 정렬(justify-content)은 jsdom 이 계산하지 않는다. 기본값
		// `footerAlign = "end"` 를 바꾸는 회귀를 막는 자리다.
		const { rerender } = render(
			<Modal open onClose={() => {}} footer={<button type="button">확인</button>}>
				Content
			</Modal>,
		);
		expect(document.querySelector(".modal_footer")).toHaveClass("modal_footer_end");
		rerender(
			<Modal
				open
				onClose={() => {}}
				footer={<button type="button">확인</button>}
				footerAlign="start"
			>
				Content
			</Modal>,
		);
		expect(document.querySelector(".modal_footer")).toHaveClass("modal_footer_start");
	});

	describe("exit animation", () => {
		it("stays mounted until the exit transition finishes, then reports onExited", async () => {
			const anim = stubPendingAnimation();
			const onExited = vi.fn();
			const ui = (open: boolean) => (
				<Modal open={open} onClose={() => {}} onExited={onExited}>
					Content
				</Modal>
			);
			const { rerender } = render(ui(false));
			rerender(ui(true));
			rerender(ui(false));
			// 퇴출 애니메이션이 도는 동안은 남아 있어야 한다 - 바로 사라지면 모션 없이 끊긴다
			expect(document.querySelector(".modal_panel")).not.toBeNull();
			expect(document.documentElement.style.overflow).toBe("hidden");
			expect(onExited).not.toHaveBeenCalled();

			await act(async () => anim.finish());
			expect(document.querySelector(".modal_panel")).toBeNull();
			expect(onExited).toHaveBeenCalledTimes(1);
		});

		it("does not report onExited when reopened during the exit", async () => {
			const anim = stubPendingAnimation();
			const onExited = vi.fn();
			const ui = (open: boolean) => (
				<Modal open={open} onClose={() => {}} onExited={onExited}>
					Content
				</Modal>
			);
			const { rerender } = render(ui(true));
			rerender(ui(false));
			rerender(ui(true));
			await act(async () => anim.finish());
			expect(onExited).not.toHaveBeenCalled();
			expect(document.querySelector(".modal_panel")).toHaveAttribute("data-state", "open");
		});
	});
});

// 같은 모달 안에서 단계를 바꾼다 (#1162) - 모션은 브라우저 테스트가 본다 (jsdom 에는 animate 가 없다)
describe("ModalSteps", () => {
	function Wizard({ step }: { step: string }) {
		return (
			<Modal open onClose={() => {}} title="기기 등록">
				<ModalSteps active={step}>
					<ModalStep name="form">
						<input aria-label="이름" />
						<button type="button">다음</button>
					</ModalStep>
					<ModalStep name="verify">
						<input aria-label="인증 번호" />
					</ModalStep>
				</ModalSteps>
			</Modal>
		);
	}

	it("shows only the active step and keeps the others mounted with their values", async () => {
		const { rerender } = render(<Wizard step="form" />);
		const name = screen.getByRole("textbox", { name: "이름" }) as HTMLInputElement;
		fireEvent.change(name, { target: { value: "내 노트북" } });
		expect(screen.queryByRole("textbox", { name: "인증 번호" })).toBeNull();

		rerender(<Wizard step="verify" />);
		expect(screen.queryByRole("textbox", { name: "이름" })).toBeNull();
		expect(screen.getByRole("textbox", { name: "인증 번호" })).toHaveFocus();

		rerender(<Wizard step="form" />);
		expect(screen.getByRole("textbox", { name: "이름" })).toHaveValue("내 노트북");
	});

	it("returns focus to where it was in a step when going back", () => {
		const { rerender } = render(<Wizard step="form" />);
		const next = screen.getByRole("button", { name: "다음" });
		next.focus();
		rerender(<Wizard step="verify" />);
		rerender(<Wizard step="form" />);
		expect(next).toHaveFocus();
	});

	// ModalStep 을 래퍼로 감싸도 DOM 순서로 방향을 정한다 - 직접 자식만 보던 때는 방향이 늘 한쪽이었다
	it("finds wrapped steps and their order from the DOM", () => {
		const Wrapped = ({ step }: { step: string }) => (
			<Modal open onClose={() => {}} title="감싼 단계">
				<ModalSteps active={step}>
					<div>
						<ModalStep name="a">
							<input aria-label="가" />
						</ModalStep>
					</div>
					{/* biome-ignore lint/complexity/noUselessFragments: Fragment 로 감싼 단계도 찾는지 보는 입력이다 */}
					<>
						<ModalStep name="b">
							<input aria-label="나" />
						</ModalStep>
					</>
				</ModalSteps>
			</Modal>
		);
		const { rerender } = render(<Wrapped step="a" />);
		rerender(<Wrapped step="b" />);
		expect(screen.getByRole("textbox", { name: "나" })).toHaveFocus();
	});
});

describe("Modal closing", () => {
	// 안쪽 모달은 body 에 따로 포털로 그려져 바깥 오버레이의 inert 가 닿지 않는다 - 바깥이 퇴출 중일 때 안쪽 버튼을
	// 다시 눌러 동작이 되풀이되지 않게 닫힘 상태를 이어 받는다
	it("makes itself and a nested modal inert while it plays its exit", () => {
		stubPendingAnimation();
		const nested = (open: boolean) => (
			<Modal open={open} onClose={() => {}} aria-label="바깥">
				<Modal open onClose={() => {}} aria-label="안쪽">
					<button type="button">다시 실행</button>
				</Modal>
			</Modal>
		);
		const { rerender } = render(nested(true));
		const outer = () => document.querySelector('[aria-label="바깥"]');
		const inner = () => document.querySelector('[aria-label="안쪽"]');
		expect(outer()).not.toHaveAttribute("inert");
		expect(inner()).not.toHaveAttribute("inert");

		rerender(nested(false));
		expect(outer()).toHaveAttribute("inert");
		expect(inner()).toHaveAttribute("inert");
	});

	it("passes the closing state to an overlay placed in the footer too", () => {
		stubPendingAnimation();
		const nested = (open: boolean) => (
			<Modal
				open={open}
				onClose={() => {}}
				aria-label="바깥"
				footer={
					<Modal open onClose={() => {}} aria-label="footer 안쪽">
						확인
					</Modal>
				}
			>
				본문
			</Modal>
		);
		const { rerender } = render(nested(true));
		const inner = () => document.querySelector('[aria-label="footer 안쪽"]');
		expect(inner()).not.toHaveAttribute("inert");
		rerender(nested(false));
		expect(inner()).toHaveAttribute("inert");
	});

	it("keeps Escape from closing a nested modal while the parent closes, without letting it fall through", () => {
		stubPendingAnimation();
		const outerClose = vi.fn();
		const innerClose = vi.fn();
		const below = vi.fn();
		const nested = (open: boolean) => (
			<>
				<Modal open onClose={below} aria-label="아래" />
				<Modal open={open} onClose={outerClose} aria-label="바깥">
					<Modal open onClose={innerClose} aria-label="안쪽">
						안쪽
					</Modal>
				</Modal>
			</>
		);
		const { rerender } = render(nested(true));
		// 대조: 바깥이 열려 있으면 Escape 는 맨 위인 안쪽을 닫는다
		fireEvent.keyDown(document, { key: "Escape" });
		expect(innerClose).toHaveBeenCalledTimes(1);

		rerender(nested(false));
		fireEvent.keyDown(document, { key: "Escape" });
		expect(innerClose).toHaveBeenCalledTimes(1);
		expect(below).not.toHaveBeenCalled();
	});
});
