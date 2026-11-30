"use client";

import { X } from "lucide-react";
import * as React from "react";
import { createPortal } from "react-dom";
import { iconSize } from "../../../styles/icon";
import { motion } from "../../../styles/motion";
import { renderSentences } from "../../../text";
import {
	cn,
	firstTabbable,
	lockBodyScroll,
	OverlayClosingContext,
	type SafeHTMLProps,
	unlockBodyScroll,
	useFocusTrap,
	useIsMounted,
	useOverlayEscape,
	usePresence,
	useReducedMotion,
	useSafeLayoutEffect,
} from "../../../utils";
import { useLocaleText } from "../../system/locale-provider";
import "./style.scss";

export type ModalFooterAlign = "end" | "between" | "start";

// onClick/onKeyDown/onPointerDown 은 오버레이 동작(오버레이 닫기 판정·Escape 격리)을 위해
// 컴포넌트가 전유하므로 타입에서 제외한다. style/className 은 병합되어 소비자 값도 반영된다.
export interface ModalProps
	extends Omit<
		SafeHTMLProps<React.HTMLAttributes<HTMLDivElement>>,
		"title" | "onClick" | "onKeyDown" | "onPointerDown"
	> {
	/** 모달 열림 여부 */
	open: boolean;
	/** 모달 닫기 콜백 */
	onClose?: () => void;
	/** 오버레이 클릭 시 닫기 여부 (기본값: true) */
	closeOnOverlay?: boolean;
	/**
	 * Escape 와 오버레이 클릭을 한 축으로 묶는다. 사용자에게는 둘 다 "실수로 닫기" 축이라
	 * 따로 다루면 한쪽만 막는 실수가 나온다. `false` 면 두 경로 모두 닫지 않는다.
	 *
	 * 주면 `closeOnOverlay` 를 이긴다. 안 주면 기존 동작 그대로다 - 오버레이는
	 * `closeOnOverlay`(기본 `true`), Escape 는 항상 켜짐.
	 */
	dismissible?: boolean;
	/** 모달 패널 너비 (기본값: 480) */
	width?: number | string;
	/** 모달 제목 (h2, heading_large_bold) */
	title?: React.ReactNode;
	/** 제목 아래 본문 설명 - paragraph로 자동 wrap */
	description?: React.ReactNode;
	/** 하단 액션 영역 (Button들). 미지정 시 footer 영역 자체가 안 보임 */
	footer?: React.ReactNode;
	/** Footer 정렬 (기본값: "end"). between은 좌우 분리 패턴 (destructive 액션 등) */
	footerAlign?: ModalFooterAlign;
	/** 우상단 X 닫기 아이콘 표시 여부 (기본값: true) */
	showCloseIcon?: boolean;
	/** X 닫기 버튼 접근성 레이블 */
	closeLabel?: string;
	/**
	 * 모달 접근성 레이블. `title` 이 없으면 이 값이 유일한 접근성 이름이다 - 폴백이 없으므로
	 * 둘 다 비우면 이름 없는 대화상자가 되고 axe `aria-dialog-name` 이 잡는다.
	 */
	"aria-label"?: string;
	/**
	 * 열릴 때 포커스를 둘 요소. 기본 순서(본문 첫 컨트롤 → 닫기 버튼 → 패널)가 틀린 자리로 가는
	 * 화면에서 쓴다 - 검색 모달의 검색 입력, 위험 확인 모달의 "취소" 버튼. 패널 안에 붙어
	 * 있는 요소여야 하고, 아니면 기본 순서로 떨어진다.
	 */
	initialFocusRef?: React.RefObject<HTMLElement | null>;
	/**
	 * 퇴출 애니메이션이 끝나 패널이 실제로 언마운트된 뒤 호출된다.
	 * `open` 을 끈 직후가 아니라 이 시점에 상세 데이터를 비워야 본문만 먼저 사라지지 않는다.
	 */
	onExited?: () => void;
}

/**
 * 모달을 렌더링한다.
 * CSS 진입/퇴출 모션 + 포커스 트랩 + 바디 스크롤 잠금.
 * @param props 모달 속성
 * @returns 열림 상태일 때 렌더링된 모달, 닫힘 상태면 null
 */
export const Modal = ({
	open,
	onClose,
	closeOnOverlay = true,
	dismissible,
	width = 480,
	title,
	description,
	footer,
	footerAlign = "end",
	showCloseIcon = true,
	closeLabel: closeLabelProp,
	children,
	className,
	"aria-label": ariaLabel,
	initialFocusRef,
	onExited,
	...props
}: ModalProps) => {
	const t = useLocaleText();
	const closeLabel = closeLabelProp ?? t("modal.close");
	// 퇴출 애니메이션 동안 내용을 붙잡는다. 부모가 `open` 과 내용을 같은 값에 묶으면 닫는 tick 에
	// 내용이 먼저 비어, 빈 패널이 페이드아웃한다 - 두 단계로 닫히는 것이 눈에 보인다. 마지막으로
	// 열려 있던 값을 기억해 그 동안 그대로 그린다. 다시 열리면 `open` 이 true 라 새 값이 즉시 이긴다.
	//
	// 네 슬롯을 함께 얼린다. `children` 만 얼리면 같은 데이터에 묶인 `footer`(선택 항목에 종속된
	// 삭제 버튼 등)나 `title` 만 먼저 사라져 같은 버그가 다른 슬롯에서 재현된다.
	const lastContentRef = React.useRef({ children, title, description, footer });
	if (open) lastContentRef.current = { children, title, description, footer };
	const content = open ? { children, title, description, footer } : lastContentRef.current;

	// Escape·오버레이를 한 축으로 - dismissible 을 주면 그것이 이긴다.
	const overlayDismissible = dismissible ?? closeOnOverlay;
	const escapeDismissible = dismissible ?? true;

	const panelRef = React.useRef<HTMLDivElement>(null);
	/** 초기 포커스를 먼저 찾을 영역. 본문에 컨트롤이 있으면 그쪽이 이긴다. */
	const bodyRef = React.useRef<HTMLDivElement>(null);
	// 오버레이에서 누르기 시작했는지 - 패널에서 시작한 드래그를 오버레이에서 놓으면 `click` 이
	// 공통 조상인 오버레이에 디스패치되므로, target 검사만으로는 진짜 오버레이 클릭과 구분되지 않는다.
	const pressedOverlayRef = React.useRef(false);
	const titleId = React.useId();
	// 클라이언트 마운트 여부 - 서버/하이드레이션 첫 렌더에서는 포털을 만들지 않아 hydration
	// mismatch(서버 null vs 클라 포털)를 피한다. Toast/Alert 와 동일한 패턴을 훅으로 공유.
	const isMounted = useIsMounted();

	// 포커스 트랩 - 포털이 실제로 마운트된 뒤(isMounted) 활성화해야 panelRef 가 붙어 있다.
	// 초기 포커스는 본문 첫 컨트롤 → 닫기 버튼 → 패널 순서다. 본문 없이 footer 만 있는
	// 확인 모달에서 footer 의 destructive 버튼으로 포커스가 가지 않도록, 우선 영역을
	// 본문으로 못박는다.
	useFocusTrap(panelRef, open && isMounted, {
		preferWithin: bodyRef,
		initialFocus: initialFocusRef,
	});

	// 안쪽 오버레이는 바깥이 닫히는 동안에도 열려 있을 수 있다 - 그동안은 입력을 막는다
	const parentClosing = React.useContext(OverlayClosingContext);
	const closing = !open || parentClosing;

	// Escape 닫기 - 공유 오버레이 스택에 등록해 최상단일 때만 닫는다 (overlay-stack.ts 참고).
	// Tooltip/Popover 등 다른 오버레이와 조합될 때도 "최상단만 닫힘"(APG)이 일관되게 지켜진다.
	// 마운트 전(하이드레이션)엔 등록하지 않아 화면에 없는 모달이 Escape 스택 순서를 교란하지 않게 한다.
	// 등록 조건에 escapeDismissible 을 넣지 않는다. 등록하지 않으면 이 오버레이가 스택 최상단
	// 자리를 비워, Escape 가 아래에 있는 다른 오버레이로 내려가 그것이 대신 닫힌다. 등록해서
	// 최상단을 차지하고 - 스택이 stopImmediatePropagation 으로 전파를 끊는다 - 닫을지만 여기서 판정한다.
	// 바깥이 닫히는 중이면 스택 자리는 지키되(Escape 가 아래 오버레이로 새지 않게) 닫지는 않는다 - 퇴출 중 배경에서
	// 누른 Escape 가 안쪽 onClose 를 부르지 않게
	useOverlayEscape(open && isMounted, () => {
		if (escapeDismissible && !parentClosing) onClose?.();
	});

	// 퇴출 transition 이 끝날 때까지 마운트를 붙잡는다. 모션은 style.scss 의 token.presence 가 한다.
	// 열린 적 없는 모달은 마운트된 적이 없어 onExited 가 불리지 않는다.
	const overlayRef = React.useRef<HTMLDivElement>(null);
	const shouldRender = usePresence(open, [overlayRef, panelRef], onExited);
	const state = open ? "open" : "closed";

	// 바디 스크롤 잠금(중첩 모달 지원)
	React.useEffect(() => {
		// `open` 이 아니라 `shouldRender` 에 묶는다. `open` 기준이면 닫기 시작 즉시 cleanup 이
		// 돌아 `scrollbar-gutter` 와 `padding-right` 보정이 풀리는데, 오버레이는 퇴출
		// 애니메이션이 끝날 때까지(= shouldRender false) 계속 렌더된다. 그 구간에서 ICB 가
		// 거터만큼 줄어 오버레이가 거터를 못 덮고(빈 띠) 배경 콘텐츠가 그만큼 튄다.
		if (!shouldRender) return;

		lockBodyScroll();
		return () => {
			unlockBodyScroll();
		};
	}, [shouldRender]);

	// open 이 true 로 바뀌는 렌더에서 패널을 즉시 마운트해야 useFocusTrap effect 실행 시점에
	// panelRef.current 가 이미 붙어 있어 포커스 트랩이 정상 활성화된다. shouldRender 만 보면
	// 마운트가 한 렌더 늦어 트랩이 걸리지 않는다. shouldRender 는 퇴출 애니메이션 동안 마운트 유지용.
	if (!open && !shouldRender) return null;

	// SSR/하이드레이션 가드 - 서버(document 없음) 및 클라이언트 첫 렌더(isMounted=false)에서는
	// null 을 반환해 서버/클라 출력을 일치시킨다(hydration mismatch 방지). 마운트 후 open&&isMounted
	// 가 되는 렌더에서 패널이 붙고 useFocusTrap 이 그 시점에 활성화된다.
	if (typeof document === "undefined" || !isMounted) return null;

	const hasTitle = !!content.title;

	// 포털로 body 끝에 렌더 - 트리거 위치 인라인 렌더는 transform/filter 조상 아래서
	// position: fixed 의 containing block 이 뷰포트가 아니게 되어 오버레이가 깨진다
	// (앱의 hover lift·애니메이션 등 transform 조상은 흔하다). Alert/Toast 와 동일 패턴.
	return createPortal(
		// biome-ignore lint/a11y/useKeyWithClickEvents: 오버레이 클릭 닫기의 키보드 대응은 Escape(useOverlayEscape)다
		<div
			ref={overlayRef}
			className="modal"
			data-state={state}
			// 퇴출 중에는 입력을 받지 않는다 - CSS pointer-events 는 소비자가 패널에 준 인라인 style 에 진다.
			// 바깥 오버레이가 닫히는 중이어도 같다 (OverlayClosingContext)
			inert={closing || undefined}
			role="dialog"
			aria-modal="true"
			aria-labelledby={hasTitle && !ariaLabel ? titleId : undefined}
			aria-label={ariaLabel}
			onPointerDown={(e) => {
				pressedOverlayRef.current = e.target === e.currentTarget;
			}}
			onClick={(e) => {
				// 누른 곳과 놓은 곳이 모두 오버레이여야 닫는다. 패널에서 시작한 드래그(텍스트 선택 등)를
				// 오버레이에서 놓아도 닫히지 않는다 - 폼 모달에서 입력이 사라지던 원인.
				if (!overlayDismissible) return;
				if (e.target !== e.currentTarget) return;
				if (!pressedOverlayRef.current) return;
				onClose?.();
			}}
		>
			{/* 본문 · footer 어디에 둔 안쪽 오버레이든 이 오버레이가 닫히는 중인지 이어 받는다 */}
			<OverlayClosingContext.Provider value={closing}>
				{/* biome-ignore lint/a11y/noStaticElementInteractions: Escape 외 키가 오버레이 밖으로 새지 않게 막을 뿐이다 */}
				<div
					ref={panelRef}
					// {...props} 를 먼저 펼쳐 소비자의 data-*/aria-*/id/role 등은 통과시키되,
					// 아래 className/style(애니메이션)/onKeyDown 은 컴포넌트가 항상 이기도록 뒤에 배치한다.
					// Escape 는 공유 스택(useOverlayEscape)이 처리하고, 여기서는 그 외 키가 모달 밖으로
					// 새어 소비자 단축키를 건드리지 않게 막는다.
					// 패널 클릭을 stopPropagation 하지 않는다 - 오버레이가 target 으로 판정하므로 불필요하고,
					// 소비자 핸들러가 상위에서 이벤트를 못 받는 부작용만 남는다.
					{...props}
					className={cn("modal_panel", className)}
					data-state={state}
					style={{ ...props.style, width }}
					onKeyDown={(e) => {
						if (e.key !== "Escape") e.stopPropagation();
					}}
				>
					{showCloseIcon && onClose && (
						<button type="button" className="modal_close" onClick={onClose} aria-label={closeLabel}>
							<X size={iconSize.md} aria-hidden="true" />
						</button>
					)}
					{content.title && (
						<h2 id={titleId} className="modal_title">
							{content.title}
						</h2>
					)}
					{content.description && (
						<div className="modal_description">{renderSentences(content.description)}</div>
					)}
					{content.children && (
						// 본문이 스크롤 컨테이너라 키보드로도 스크롤할 수 있어야 한다(axe
						// `scrollable-region-focusable`). 넘치는지 여부를 측정해 조건부로 주는 방법도 있지만
						// ResizeObserver 를 들일 만큼의 이득이 없고, 포커스 트랩 안에서 탭 정지 하나가
						// 늘어나는 정도의 비용이다.
						// 다만 초기 포커스 대상에서는 제외한다 - 안쪽에 첫 입력이 있는데 빈 wrapper 에
						// 포커스가 놓이면 열자마자 어디에 있는지 알 수 없다.
						// 스크롤 가능한 영역은 키보드로도 스크롤할 수 있어야 한다 (WCAG 2.1.1) - 포커스
						// 가능해야 화살표 키가 먹는다.
						<div
							ref={bodyRef}
							className="modal_body"
							// biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable region needs keyboard scroll
							tabIndex={0}
							data-focus-trap-skip-autofocus=""
						>
							{content.children}
						</div>
					)}
					{content.footer && (
						// footer 는 초기 포커스 대상이 아니다 - 영역에 skip 표시 (useFocusTrap, #982)
						<div
							className={cn("modal_footer", `modal_footer_${footerAlign}`)}
							data-focus-trap-skip-autofocus=""
						>
							{content.footer}
						</div>
					)}
				</div>
			</OverlayClosingContext.Provider>
		</div>,
		document.body,
	);
};

// ── 단계 전환 (#1162) ─────────────────────────────────────────────────────────

/** 단계 전환 시간 · 곡선 - 진입 토큰(`$transition_enter_base`, 0.2s out-expo) */
const STEP_MS = Number.parseFloat(motion.transition.enterBase) * 1000;
const STEP_EASING = motion.easing.enter;
/** 새 단계가 밀려 들어오는 거리 (px) - 나아가면 오른쪽, 돌아가면 왼쪽에서 */
const STEP_SHIFT = 16;

const ModalStepContext = React.createContext<string | null>(null);

/** `height` 와 같은 기준(box-sizing)의 높이 - 애니메이션 시작 · 끝 값으로 쓴다 */
const contentHeight = (el: HTMLElement) => Number.parseFloat(getComputedStyle(el).height);

export interface ModalStepsProps {
	/** 보이는 단계의 `name` */
	active: string;
	/**
	 * 새 단계가 들어오는 방향. 없으면 `ModalStep` 순서로 정한다 - 뒤 단계로 가면 "forward"(오른쪽에서),
	 * 앞 단계로 돌아가면 "back"(왼쪽에서)
	 */
	direction?: "forward" | "back";
	/** `ModalStep` 들 */
	children: React.ReactNode;
}

export interface ModalStepProps extends SafeHTMLProps<React.HTMLAttributes<HTMLDivElement>> {
	/** 단계 이름 - `ModalSteps` 의 `active` 와 맞춘다 */
	name: string;
}

/**
 * 모달 안의 단계 하나. 보이지 않는 단계도 마운트된 채 `hidden` 이라, 돌아가면 입력한 값이 그대로 남는다.
 */
export const ModalStep = ({ name, ...props }: ModalStepProps) => {
	const active = React.useContext(ModalStepContext);
	return <div {...props} data-modal-step={name} hidden={active !== name} />;
};

/**
 * 같은 모달 안에서 단계를 바꿔 끼운다 (입력 → 본인 확인 → 결과). 창은 그대로 두고 패널 높이를 이전 높이에서
 * 새 높이로 이어 바꾸고, 새 단계는 방향에 맞춰 옆에서 밀려 들어온다 - 내용을 한 번에 바꾸면 높이가 툭 바뀌어
 * 모달 위에 모달이 뜬 것처럼 보였다. 포커스는 새 단계로 옮기고, 돌아가면 그 단계에서 마지막으로 있던 곳으로
 * 돌린다. reduced-motion 이거나 모달이 닫히는 중이면 바로 바꾼다.
 *
 * @example
 * ```tsx
 * <Modal open={open} onClose={close} title="기기 등록" footer={step === "form" ? <Next /> : <Done />}>
 *   <ModalSteps active={step}>
 *     <ModalStep name="form">...</ModalStep>
 *     <ModalStep name="verify">...</ModalStep>
 *   </ModalSteps>
 * </Modal>
 * ```
 */
export const ModalSteps = ({ active, direction, children }: ModalStepsProps) => {
	const rootRef = React.useRef<HTMLDivElement>(null);
	const reducedMotion = useReducedMotion();
	const previousRef = React.useRef(active);
	/**
	 * 마지막으로 잰 패널 높이 - 바뀌기 전 높이는 커밋 뒤에는 읽을 수 없어 ResizeObserver 로 늘 들고 있는다.
	 * 패널이 content-box 라 `height` 와 같은 기준인 내용 높이다 (offsetHeight 면 안쪽 여백 64px 만큼 커졌다가 끝에 툭 줄었다)
	 */
	const heightRef = React.useRef<number | null>(null);
	const runningRef = React.useRef<Animation[]>([]);
	/** 전환 동안 넘침을 숨긴 요소와 원래 값 */
	const clipRef = React.useRef<(readonly [HTMLElement, string])[] | null>(null);
	/** 단계마다 마지막으로 포커스가 있던 요소 - 돌아갈 때 그 자리로 */
	const focusRef = React.useRef(new Map<string, HTMLElement>());

	// 단계마다 마지막 포커스 자리를 적어 둔다 - 숨긴 뒤에는 어디 있었는지 알 수 없다
	React.useEffect(() => {
		const root = rootRef.current;
		if (!root) return;
		const onFocusIn = (e: FocusEvent) => {
			const target = e.target as HTMLElement;
			const name = target.closest<HTMLElement>("[data-modal-step]")?.dataset.modalStep;
			if (name) focusRef.current.set(name, target);
		};
		root.addEventListener("focusin", onFocusIn);
		return () => root.removeEventListener("focusin", onFocusIn);
	}, []);

	React.useEffect(() => {
		const panel = rootRef.current?.closest<HTMLElement>(".modal_panel");
		if (!panel || typeof ResizeObserver === "undefined") return;
		heightRef.current = contentHeight(panel);
		const observer = new ResizeObserver(() => {
			heightRef.current = contentHeight(panel);
		});
		observer.observe(panel);
		return () => observer.disconnect();
	}, []);

	useSafeLayoutEffect(() => {
		const previous = previousRef.current;
		if (previous === active) return;
		previousRef.current = active;
		const root = rootRef.current;
		const panel = root?.closest<HTMLElement>(".modal_panel");
		// 이 ModalSteps 의 단계들 - DOM 순서라 ModalStep 을 래퍼 · Fragment 로 감싸도 방향이 맞는다. 안에 겹친
		// 다른 ModalSteps 의 단계는 뺀다
		const steps = root
			? Array.from(root.querySelectorAll<HTMLElement>("[data-modal-step]")).filter(
					(el) => el.closest(".modal_steps") === root,
				)
			: [];
		const stepIndex = (name: string) => steps.findIndex((el) => el.dataset.modalStep === name);
		const incoming = steps[stepIndex(active)];
		if (!root || !panel || !incoming || panel.dataset.state === "closed") return;

		for (const animation of runningRef.current) animation.cancel();
		runningRef.current = [];
		// 앞 전환이 숨긴 넘침은 여기서 먼저 되돌린다 - 이번 전환이 애니메이션 없이 끝나는 경로(reduced-motion 으로
		// 바뀜 등)면 아무도 되돌리지 않아 긴 내용이 스크롤되지 않았다. 애니메이션을 돌리면 아래에서 다시 숨긴다
		if (clipRef.current) {
			for (const [el, value] of clipRef.current) el.style.overflow = value;
			clipRef.current = null;
		}
		const from = heightRef.current;
		if (!reducedMotion && from !== null && typeof panel.animate === "function") {
			const forward = direction ? direction === "forward" : stepIndex(active) > stepIndex(previous);
			const timing = { duration: STEP_MS, easing: STEP_EASING };
			// 전환 동안 넘침을 숨긴다 - 창이 새 내용보다 잠깐 작아 본문 스크롤바(15px)가 생기고 내용이 그만큼
			// 좁아졌다. 끝나면(취소돼도) 원래 값으로
			// 본문(.modal_body)도 - 패널이 줄어드는 동안 제 스크롤바를 띄운다
			const clipped = [panel, root.closest<HTMLElement>(".modal_body")].filter(
				(el): el is HTMLElement => el !== null,
			);
			clipRef.current = clipped.map((el) => [el, el.style.overflow] as const);
			for (const el of clipped) el.style.overflow = "hidden";
			const height = panel.animate(
				[{ height: `${from}px` }, { height: `${contentHeight(panel)}px` }],
				timing,
			);
			const content = incoming.animate(
				[
					{ opacity: 0, transform: `translateX(${forward ? STEP_SHIFT : -STEP_SHIFT}px)` },
					{ opacity: 1, transform: "none" },
				],
				timing,
			);
			runningRef.current = [height, content];
			void Promise.allSettled([height.finished]).then(() => {
				// 다음 전환이 이어받았으면 그쪽이 이미 되돌렸다
				if (runningRef.current[0] !== height || !clipRef.current) return;
				for (const [el, value] of clipRef.current) el.style.overflow = value;
				clipRef.current = null;
			});
		}

		// 숨긴 단계 안에 포커스가 남지 않게 - 그 단계에서 마지막 자리, 없으면 첫 컨트롤, 그것도 없으면 패널 첫 컨트롤.
		// 포커스가 어디 있든 옮긴다: 단계를 바꾸는 단추는 보통 footer 에 있고, 단계마다 footer 가 바뀌어 그 단추도
		// 사라지거나 다음 단계에서 다시 눌러야 할 단추가 된다 - 새 단계의 첫 입력으로 가야 이어서 쓸 수 있다 (#1162)
		const remembered = focusRef.current.get(active);
		const target =
			(remembered?.isConnected && incoming.contains(remembered) && remembered) ||
			firstTabbable(incoming) ||
			firstTabbable(panel);
		target?.focus();
	}, [active]);

	return (
		<ModalStepContext.Provider value={active}>
			<div ref={rootRef} className="modal_steps">
				{children}
			</div>
		</ModalStepContext.Provider>
	);
};
