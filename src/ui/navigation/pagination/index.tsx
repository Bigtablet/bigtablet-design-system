"use client";

import * as React from "react";
import { cn } from "../../../utils";
import { useLocaleText } from "../../system/locale-provider";
import { paginationItems } from "./items";
import "./style.scss";

interface PaginationBaseProps {
	/** 현재 페이지 번호 (1-based) */
	page: number;
	/** 전체 페이지 수 */
	totalPages: number;
	/** 이전 페이지 버튼 aria-label */
	prevLabel?: string;
	/** 다음 페이지 버튼 aria-label */
	nextLabel?: string;
	/** `<nav>` 랜드마크 이름 (기본값: "페이지 이동"). 스크린리더의 리전 목록에 그대로 뜬다 */
	navLabel?: string;
	/**
	 * 현재 쪽 칸을 입력칸으로 바꿔, 번호를 적고 Enter 로 바로 가게 한다 (기본값: false). 쪽이 수백·수천 개라
	 * 이전·다음과 `…` 로는 원하는 쪽에 닿기 어려운 목록에서 켠다. 범위 밖 값이나
	 * 숫자가 아닌 값은 이동하지 않고 오류로 표시하며 칸 아래에 안내 문구를 띄운다. Esc 나 포커스를 잃으면 현재 쪽 번호로 돌아간다
	 */
	showPageJump?: boolean;
	/** 현재 쪽 입력칸의 `aria-label` (기본값: "현재 {page}쪽 - 이동할 쪽 번호 (1–{totalPages})") */
	pageJumpLabel?: string;
}

// Pagination 은 controlled 전용 → 페이지 콜백이 필수다.
export type PaginationProps = PaginationBaseProps & {
	/** 페이지를 바꿀 때 호출된다 */
	onPageChange: (page: number) => void;
};

/**
 * 쪽 이동 입력값을 쪽 번호로 바꾼다. 천 단위 쉼표·공백은 무시한다.
 * 범위 밖은 끝 쪽으로 맞추지 않고 null 이다 - 999 를 적었는데 말없이 20쪽으로 가면 없는 쪽인지 모른다.
 * @returns 1 ~ totalPages 의 정수가 아니면 null
 */
const parsePageJump = (raw: string, totalPages: number) => {
	const text = raw.replace(/[\s,]/g, "");
	if (!/^\d+$/.test(text)) return null;
	const target = Number(text);
	return target >= 1 && target <= Math.max(1, totalPages) ? target : null;
};

/**
 * 페이지네이션을 렌더링한다.
 * 이전/다음 버튼과 페이지 목록을 구성해 전달된 콜백으로 페이지 변경을 전달한다.
 * @param props 페이지네이션 속성
 * @returns 렌더링된 페이지네이션 UI
 */
export const Pagination = ({
	page: pageProp,
	totalPages,
	onPageChange,
	prevLabel: prevLabelProp,
	nextLabel: nextLabelProp,
	navLabel: navLabelProp,
	showPageJump = false,
	pageJumpLabel: pageJumpLabelProp,
}: PaginationProps) => {
	const t = useLocaleText();
	// 범위 밖 page(목록이 줄어 totalPages 보다 커진 경우)는 가장 가까운 쪽으로 보고 그린다 - 그대로 쓰면 현재 쪽
	// 표시가 없고 이전 버튼이 범위 밖 쪽(onPageChange(4))으로 갔다 (#984)
	const page = Math.min(Math.max(1, pageProp), Math.max(1, totalPages));
	// 입력 중인 값. null 이면 현재 쪽 번호를 보여 준다
	const [jumpDraft, setJumpDraft] = React.useState<string | null>(null);
	const [jumpInvalid, setJumpInvalid] = React.useState(false);
	const jumpInputRef = React.useRef<HTMLInputElement>(null);
	const jumpHintId = React.useId();

	// 적어서 이동한 뒤에도 같은 입력칸에 포커스가 남는다 - 새 번호를 선택해 두어 다음 입력이 덮어쓰게
	// biome-ignore lint/correctness/useExhaustiveDependencies: page 가 바뀔 때 다시 선택하려는 트리거다
	React.useEffect(() => {
		const input = jumpInputRef.current;
		if (input && document.activeElement === input) input.select();
	}, [page]);
	const prevLabel = prevLabelProp ?? t("pagination.prev");
	const nextLabel = nextLabelProp ?? t("pagination.next");
	const navLabel = navLabelProp ?? t("pagination.label");
	const prevDisabled = page <= 1;
	const nextDisabled = page >= totalPages;

	// 이전 · 다음으로 첫 · 끝 쪽에 닿으면 그 버튼이 disabled 가 되어 포커스가 body 로 빠졌다 -
	// 키보드 사용자가 처음부터 다시 Tab 을 눌러야 했다. 그때는 현재 쪽 버튼으로 옮긴다 (Vanilla 와 같다, #1237)
	const navRef = React.useRef<HTMLElement>(null);
	// 키보드(Enter · Space, click detail 0)로 누른 것만 기록한다. 쪽 입력칸(showPageJump)이 현재 쪽이면
	// 터치로 누를 때도 포커스를 옮겨 모바일 가상 키보드가 올라왔다 (FilterBar 초기화와 같은 판단)
	const pressedEdgeRef = React.useRef<HTMLButtonElement | null>(null);
	// 다음 포인터 누름(빈 곳 클릭 포함)이면 기록을 잊는다 - 부모가 쪽을 안 바꾼 기록이 나중의 무관한 변경에서
	// 포커스를 가져가지 않게
	const rememberEdge = (button: HTMLButtonElement) => {
		pressedEdgeRef.current = button;
		document.addEventListener(
			"pointerdown",
			() => {
				if (pressedEdgeRef.current === button) pressedEdgeRef.current = null;
			},
			{ once: true, capture: true },
		);
	};
	// biome-ignore lint/correctness/useExhaustiveDependencies: page 가 바뀐 뒤 포커스를 확인하려는 트리거다
	React.useEffect(() => {
		// 누른 버튼이 실제로 disabled 가 됐을 때만 옮긴다. Safari · macOS Firefox 는 클릭해도 버튼에 포커스를 주지 않아
		// activeElement 만 보면 마우스로 누를 때마다 옮겨 버린다. 다른 곳에 포커스가 있으면 건드리지 않는다
		const pressed = pressedEdgeRef.current;
		pressedEdgeRef.current = null;
		if (!pressed?.disabled) return;
		const active = document.activeElement;
		if (active && active !== document.body && active !== pressed) return;
		// 폭에 따라 한쪽만 보이는 칸이 있어 보이는 현재 쪽을 고른다
		const current = [
			...(navRef.current?.querySelectorAll<HTMLElement>('[aria-current="page"]') ?? []),
		].find((el) => el.offsetParent !== null);
		current?.focus();
	}, [page]);
	// 누른 기록은 쪽이 바뀔 때만 쓰고 비운다. 렌더마다 비우면 먼저 로딩 상태를 그리고 나중에 쪽을 바꾸는
	// 부모(서버에서 받아 온 뒤 이동)에서 기록이 사라져 포커스가 빠졌다. 남은 기록은 포커스를 빼앗지 못한다 -
	// 포커스가 body 나 누른 버튼에 있을 때만 옮기고, 그 버튼이 비활성이 되면 어차피 포커스가 빠진다

	const items = React.useMemo(() => paginationItems(page, totalPages), [page, totalPages]);

	const resetJump = () => {
		setJumpDraft(null);
		setJumpInvalid(false);
	};

	const jump = () => {
		if (jumpDraft === null) return;
		const target = parsePageJump(jumpDraft, totalPages);
		if (target === null) {
			setJumpInvalid(true); // 숫자가 아니거나 범위 밖이면 입력을 그대로 두어 고칠 수 있게
			return;
		}
		resetJump();
		if (target !== page) onPageChange(target);
	};

	const jumpValue = jumpDraft ?? String(page);

	return (
		<nav ref={navRef} className="pagination" aria-label={navLabel}>
			<button
				type="button"
				className="pagination_item"
				onClick={(e) => {
					if (e.detail === 0) rememberEdge(e.currentTarget);
					else pressedEdgeRef.current = null;
					onPageChange(page - 1);
				}}
				disabled={prevDisabled}
				aria-label={prevLabel}
			>
				‹
			</button>

			<ul className="pagination_pages">
				{items.map(({ value: it, only }, idx) => {
					// 한 폭에서만 보이는 칸 - 좁은 폭은 1 · … · 현재 · … · 끝 다섯 칸 (#1145)
					const onlyClassName = only && `pagination_${only}`;
					if (it === "ellipsis") {
						return (
							<li
								key={`e-${only ?? "all"}-${items[idx - 1]?.value}`}
								className={cn("pagination_ellipsis", onlyClassName)}
								aria-hidden="true"
							>
								…
							</li>
						);
					}

					const isActive = it === page;

					if (isActive && showPageJump) {
						// 키를 고정해 쪽이 바뀌어도 같은 입력칸이 남는다 - 이동한 뒤에도 포커스가 그대로
						return (
							<li key="current" className="pagination_page_jump">
								<input
									ref={jumpInputRef}
									type="text"
									inputMode="numeric"
									className={cn("pagination_page_input", {
										pagination_page_input_invalid: jumpInvalid,
									})}
									// 자릿수에 맞춰 폭을 바꾼다 (한 자리 쪽은 CSS min-width 가 번호 버튼 폭으로 받친다)
									size={Math.max(1, jumpValue.length)}
									value={jumpValue}
									aria-current="page"
									aria-invalid={jumpInvalid || undefined}
									aria-describedby={jumpInvalid ? jumpHintId : undefined}
									aria-label={
										pageJumpLabelProp ?? t("pagination.jumpLabel", { page, total: totalPages })
									}
									onFocus={(e) => e.currentTarget.select()}
									onChange={(e) => {
										setJumpDraft(e.target.value);
										setJumpInvalid(false);
									}}
									onKeyDown={(e) => {
										if (e.key === "Escape") {
											// 적다 만 값을 되돌렸으면 "처리했다" 고 알린다 - 바깥 Modal 이 같은 Escape 로 닫히지 않게 (#976)
											if (e.currentTarget.value !== String(page)) e.preventDefault();
											resetJump();
											return;
										}
										// 조합 중 Enter 는 IME 확정용. preventDefault - 바깥 <form> 이 제출되지 않게
										if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
										e.preventDefault();
										jump();
									}}
									onBlur={resetJump}
								/>
								{/* 왜 안 갔는지 눈으로도 보이게 - 칸 아래에 띄워(absolute) 줄 높이를 바꾸지 않는다.
								    늘 렌더해 두어야 문구가 들어갈 때 라이브 리전이 읽는다 */}
								<span id={jumpHintId} className="pagination_page_hint" role="status">
									{jumpInvalid
										? t("pagination.jumpInvalid", { total: Math.max(1, totalPages) })
										: ""}
								</span>
							</li>
						);
					}

					const buttonClassName = cn("pagination_page_button", { pagination_active: isActive });

					return (
						<li key={it} className={onlyClassName || undefined}>
							<button
								type="button"
								className={buttonClassName}
								onClick={() => onPageChange(it)}
								aria-current={isActive ? "page" : undefined}
							>
								{it}
							</button>
						</li>
					);
				})}
			</ul>

			<button
				type="button"
				className="pagination_item"
				onClick={(e) => {
					if (e.detail === 0) rememberEdge(e.currentTarget);
					else pressedEdgeRef.current = null;
					onPageChange(page + 1);
				}}
				disabled={nextDisabled}
				aria-label={nextLabel}
			>
				›
			</button>
		</nav>
	);
};
