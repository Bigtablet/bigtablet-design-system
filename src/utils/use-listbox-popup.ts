"use client";

import type * as React from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAnchoredPosition } from "./use-anchored-position";

/** 팝업 목록의 한 항목이 최소한 갖춰야 하는 모양. 라벨·값 등 나머지는 소비자 몫이다. */
export interface ListboxItem {
	/** 비활성 항목은 키보드 이동에서 건너뛰고 선택되지 않는다 */
	disabled?: boolean;
	/** 트리거에서 글자를 치면 이 라벨로 찾아간다 (APG typeahead) */
	label?: string;
}

/** 글자 입력을 한 단어로 이어 붙이는 간격 - 이보다 늦게 치면 새로 찾는다 (APG 권장 500ms) */
const TYPEAHEAD_MS = 500;

export interface UseListboxPopupArgs<T extends ListboxItem> {
	/** 현재 목록에 보이는 항목 (검색 필터가 적용된 뒤의 배열) */
	items: T[];
	/** 항목이 확정될 때 호출 - Enter 또는 클릭 */
	onCommit: (item: T) => void;
	/** 트리거가 비활성이면 키보드 처리를 하지 않는다 */
	disabled?: boolean;
	/**
	 * 패널을 닫을 때 트리거로 포커스를 되돌릴지. 포커스가 패널 안(검색 입력)에 있는
	 * 형태에서 필요하다 - 안 되돌리면 닫는 순간 포커스가 body 로 유실된다.
	 */
	returnFocusOnClose?: boolean;
	/** 열릴 때 활성으로 둘 항목의 인덱스. 보통 선택된 항목 */
	initialActiveIndex?: (items: T[]) => number;
}

export interface UseListboxPopupResult {
	isOpen: boolean;
	setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
	/** 위로 열릴지 - 배치가 `top` 으로 flip 됐을 때 true */
	dropUp: boolean;
	/**
	 * 팝업을 **포탈로** 띄울 때 쓰는 fixed 좌표·폭. 목록을 트리거 옆에 `position: absolute` 로
	 * 두면 `overflow: hidden` 인 조상(카드·표 래퍼)이 잘라낸다 - `z-index` 로는 넘지 못한다.
	 * 실측(#586) - `overflow: hidden` 카드 안에서 170px 목록 중 46px 만 보였다.
	 */
	position: {
		/** fixed left(px) */
		x: number;
		/** fixed top(px) */
		y: number;
		/**
		 * 트리거 폭(px) - 포탈에서는 `width: 100%` 가 트리거를 가리키지 않는다.
		 * 소비처는 이 값을 `width` 가 아니라 `min-width` 로 준다(#596): 못박으면 좁은
		 * 트리거에서 목록이 자기 옵션 라벨을 잘라낸다.
		 */
		width: number;
		/**
		 * 뷰포트 가용 폭 상한(px). 트리거가 뷰포트보다 넓으면(좁은 화면의 넓은 폼) 배치는
		 * 이 값으로 좌표를 잡는데 패널 폭을 트리거 폭으로 두면 오른쪽이 잘린다.
		 */
		maxWidth: number;
		/**
		 * 배치된 방향의 가용 높이 상한(px). 목록이 길고 뷰포트가 낮으면 이걸 안 걸었을 때
		 * 패널이 화면 밖으로 나간다(#621).
		 */
		maxHeight: number;
		/** 최초 측정 전에는 false - 이때 숨겨 (0,0) 깜빡임을 막는다 */
		ready: boolean;
	};
	activeIndex: number;
	setActiveIndex: React.Dispatch<React.SetStateAction<number>>;
	/**
	 * 마우스가 가리킨 항목을 활성으로 둔다. `setActiveIndex` 와 달리 따라 스크롤하지 않는다 -
	 * 커서는 이미 그 옵션 위에 있다. 반쯤 잘린 옵션을 가리키면 목록이 커서 밑에서 움직여,
	 * 사용자는 "호버했더니 스크롤이 튄다" 고 느꼈다(#1262). 옵션의 `onMouseEnter` 에 쓴다.
	 */
	hoverActive: (index: number) => void;
	/** 바깥 클릭 감지 기준. 트리거와 패널을 함께 감싸는 요소에 붙인다 */
	wrapperRef: React.RefObject<HTMLDivElement | null>;
	/**
	 * 팝업 패널 전체. 배치 계산이 이 요소를 잰다 - `listRef` 는 스크롤 컨테이너라 검색바를
	 * 빼고 재게 되고, 그러면 flip 판정과 `top` 배치가 그만큼 어긋난다.
	 */
	panelRef: React.RefObject<HTMLDivElement | null>;
	/** 트리거 요소. 닫을 때 포커스를 되돌릴 대상 */
	triggerRef: React.RefObject<HTMLButtonElement | null>;
	/**
	 * 스크롤되는 목록 요소(`role="listbox"`). 붙이면 방향키로 옮긴 활성 항목을 따라 스크롤한다.
	 * 안 붙여도 나머지 동작은 그대로다 - 목록이 짧아 스크롤이 없는 경우.
	 */
	listRef: React.RefObject<HTMLDivElement | null>;
	/** 닫고 필요하면 트리거로 포커스를 되돌린다 */
	close: () => void;
	/** 방향키 이동 - 비활성 항목을 건너뛰고 양끝에서 순환한다 */
	moveActive: (dir: 1 | -1) => void;
	/** 현재 활성 항목을 확정한다 */
	commitActive: () => void;
	/** 트리거(button)용 키보드 핸들러 */
	onTriggerKeyDown: (event: React.KeyboardEvent<HTMLElement>) => void;
	/** 패널 안 입력(검색·콤보박스)용 키보드 핸들러 */
	onInputKeyDown: (event: React.KeyboardEvent<HTMLElement>) => void;
}

/** 아래 공간이 이보다 좁고 위가 더 넓을 때만 위로 연다. 작은 iframe 에서 무분별한 dropUp 방지. */
/** 트리거와 목록 사이 간격(px). 기존 `margin-top: 4px` 와 같은 값. */
const LIST_GAP = 4;
/** 뷰포트 가장자리 최소 여백(px). Popover 와 같은 값. */
const LIST_PADDING = 8;

/**
 * 트리거 + 팝업 목록의 개폐·활성 항목·키보드·바깥 클릭·열림 방향을 담당한다.
 *
 * `Dropdown` 이 이 로직을 인라인으로 갖고 있었다. `Combobox` 가 같은 동작(APG Combobox 키보드
 * 규약, 비활성 건너뛰기, dropUp)을 필요로 하는데, 복사하면 두 벌이 갈린다 - 이 저장소에서
 * "형제 구현 한쪽만 고침" 이 이미 네 번 났다.
 *
 * 목록의 **내용**(검색·다중 선택·비동기)은 소비자가 갖는다. 이 훅은 팝업의 **거동**만 안다.
 */
export function useListboxPopup<T extends ListboxItem>({
	items,
	onCommit,
	disabled = false,
	returnFocusOnClose = false,
	initialActiveIndex,
}: UseListboxPopupArgs<T>): UseListboxPopupResult {
	const [isOpen, setIsOpen] = useState(false);
	const [activeIndex, setActiveIndex] = useState(-1);
	/** typeahead 로 친 글자와 마지막 입력 시각 */
	const typeaheadRef = useRef({ text: "", at: 0 });
	/** Home/End 가 "열면서 이 자리로" 라고 지정한 인덱스. 열림 효과가 한 번 쓰고 비운다. */
	const pendingActiveRef = useRef<number | null>(null);
	/**
	 * 마우스가 가리켜 **바꾼** 활성 인덱스. 따라 스크롤 효과가 이 값과 같은 활성 항목을 한 번 건너뛰고 비운다.
	 * 이미 활성인 항목을 다시 가리키면 남기지 않는다 - 상태가 그대로라 효과가 돌지 않아 비울 기회가 없고,
	 * 남은 값이 나중에 방향키로 그 항목에 돌아올 때의 스크롤을 삼킨다.
	 */
	const hoveredIndexRef = useRef(-1);
	/** 커밋된 활성 인덱스. `hoverActive` 가 "값이 실제로 바뀌는지" 를 판정할 때 읽는다. */
	const activeIndexRef = useRef(activeIndex);
	useEffect(() => {
		activeIndexRef.current = activeIndex;
	}, [activeIndex]);

	const wrapperRef = useRef<HTMLDivElement>(null);
	const triggerRef = useRef<HTMLButtonElement>(null);
	const listRef = useRef<HTMLDivElement>(null);
	const panelRef = useRef<HTMLDivElement>(null);

	const close = useCallback(() => {
		setIsOpen(false);
		if (returnFocusOnClose) triggerRef.current?.focus();
	}, [returnFocusOnClose]);

	// 바깥 클릭으로 닫기. 트리거로 포커스를 되돌리지 않는다 - 사용자가 다른 곳을 눌렀다.
	// 열려 있을 때만 건다 - Menu·Popover 와 같은 규칙이다. 상시 등록하면 화면에 있는 닫힌
	// 팝업 수만큼 document mousedown 리스너가 쌓여, 목록 화면(행마다 Dropdown)에서 클릭 한 번에
	// 수십 개의 핸들러가 돈다.
	useEffect(() => {
		if (!isOpen) return;
		const handleOutsideClick = (event: MouseEvent) => {
			const target = event.target as Node;
			// 목록은 포탈로 body 에 붙으므로 wrapper 밖이다 - 함께 봐야 옵션 클릭이 닫기로
			// 먹히지 않는다.
			if (wrapperRef.current?.contains(target) || panelRef.current?.contains(target)) return;
			setIsOpen(false);
		};
		document.addEventListener("mousedown", handleOutsideClick);
		return () => document.removeEventListener("mousedown", handleOutsideClick);
	}, [isOpen]);

	const moveActive = useCallback(
		(dir: 1 | -1) => {
			if (items.length === 0) return;
			if (!isOpen) {
				setIsOpen(true);
				return;
			}
			let i = activeIndex;
			if (i === -1) {
				// 활성 없음에서 첫 입력: 아래(dir=1)면 -1 유지 → 첫 step 이 0(첫 항목),
				// 위(dir=-1)면 0 으로 두어 → 첫 step 이 len-1(마지막 항목).
				// 보정하지 않으면 위 방향에서 (-1-1+len)%len = len-2 로 마지막을 건너뛴다.
				i = dir === 1 ? -1 : 0;
			}
			const len = items.length;
			for (let step = 0; step < len; step++) {
				i = (i + dir + len) % len;
				const item = items[i];
				if (item && !item.disabled) {
					setActiveIndex(i);
					break;
				}
			}
		},
		[items, isOpen, activeIndex],
	);

	const commitActive = useCallback(() => {
		const item = items[activeIndex];
		if (!item || item.disabled) return;
		onCommit(item);
	}, [activeIndex, items, onCommit]);

	const firstEnabled = useCallback(() => items.findIndex((o) => !o.disabled), [items]);
	const lastEnabled = useCallback(() => {
		for (let i = items.length - 1; i >= 0; i--) {
			const item = items[i];
			if (item && !item.disabled) return i;
		}
		return -1;
	}, [items]);

	/**
	 * 친 글자로 시작하는 항목으로 간다 (APG listbox typeahead). 연 목록처럼 항목이 많으면 방향키로
	 * 한참 내려가야 했다 - "2000" 을 치면 2000 으로 간다. 같은 글자를 거듭 치면 그 글자로 시작하는
	 * 다음 항목으로 넘어간다. 닫혀 있으면 열면서 그 자리로 간다.
	 */
	const typeahead = useCallback(
		(char: string) => {
			const now = Date.now();
			const prev = typeaheadRef.current;
			const text = now - prev.at > TYPEAHEAD_MS ? char : prev.text + char;
			typeaheadRef.current = { text, at: now };
			const query = text.toLowerCase();
			// 같은 글자만 거듭 쳤으면 그 글자 하나로 다음 항목을 찾는다
			const repeated = [...query].every((c) => c === query[0]);
			const needle = repeated ? (query[0] ?? "") : query;
			const len = items.length;
			// 한 글자 · 반복 입력은 현재 다음부터, 이어 치는 중이면 현재 자리부터 본다 - 지금 항목이 계속 맞으면 머문다
			const from = repeated ? activeIndex + 1 : Math.max(0, activeIndex);
			for (let step = 0; step < len; step++) {
				const i = (from + step) % len;
				const item = items[i];
				if (item && !item.disabled && item.label?.toLowerCase().startsWith(needle)) {
					if (!isOpen) pendingActiveRef.current = i;
					setIsOpen(true);
					setActiveIndex(i);
					return;
				}
			}
		},
		[items, activeIndex, isOpen],
	);

	const onTriggerKeyDown = useCallback(
		(event: React.KeyboardEvent<HTMLElement>) => {
			if (disabled) return;
			// 글자 하나(조합키 없이)는 typeahead. 공백은 이어 치는 중일 때만 글자로 본다 - 아니면 열기 키다
			if (
				event.key.length === 1 &&
				!event.ctrlKey &&
				!event.metaKey &&
				!event.altKey &&
				!event.nativeEvent.isComposing &&
				(event.key !== " " ||
					(typeaheadRef.current.text && Date.now() - typeaheadRef.current.at <= TYPEAHEAD_MS))
			) {
				event.preventDefault();
				typeahead(event.key);
				return;
			}
			switch (event.key) {
				case " ":
				case "Enter":
					event.preventDefault();
					if (!isOpen) setIsOpen(true);
					else commitActive();
					break;
				case "ArrowDown":
					event.preventDefault();
					moveActive(1);
					break;
				case "ArrowUp":
					event.preventDefault();
					moveActive(-1);
					break;
				case "Home":
					event.preventDefault();
					// 닫힌 상태에서 누르면 열기와 활성 지정이 같은 배치에 들어가는데, 아래 "열릴 때"
					// 효과가 `isOpen` 변화에 반응해 그 값을 덮어쓴다. 의도를 ref 로 넘겨 효과가
					// 그것을 먼저 쓰게 한다. **닫혀 있을 때만** 채운다 - 이미 열려 있으면 그 효과가
					// 다시 돌지 않아 ref 를 비울 기회가 없고, 다음에 클릭으로 열 때 남아 있던 값이
					// initialActiveIndex(현재 선택값 등)를 덮어쓴다.
					if (!isOpen) pendingActiveRef.current = firstEnabled();
					setIsOpen(true);
					setActiveIndex(firstEnabled());
					break;
				case "End":
					event.preventDefault();
					if (!isOpen) pendingActiveRef.current = lastEnabled();
					setIsOpen(true);
					setActiveIndex(lastEnabled());
					break;
				case "Escape":
					// 닫혀 있으면 손대지 않는다. preventDefault 는 오버레이 스택에 "자식이 처리했다"
					// 는 신호라, 닫힌 목록이 그걸 보내면 Modal 안에서 Esc 로 Modal 을 못 닫는다(#697).
					if (!isOpen) break;
					event.preventDefault();
					setIsOpen(false);
					break;
				case "Tab":
					// APG Combobox: Tab 은 리스트를 닫고 자연스러운 포커스 이동을 허용
					// (preventDefault 하지 않는다).
					setIsOpen(false);
					break;
			}
		},
		[disabled, isOpen, commitActive, moveActive, firstEnabled, lastEnabled, typeahead],
	);

	const onInputKeyDown = useCallback(
		(event: React.KeyboardEvent<HTMLElement>) => {
			// 열린 채로 런타임에 비활성화될 수 있다. 그때 Enter 가 통과하면 값이 바뀐다.
			if (disabled) return;
			// IME 조합 중 Enter 는 조합 확정용 - 선택·이동·닫기를 트리거하지 않는다.
			if (event.nativeEvent.isComposing) return;
			switch (event.key) {
				case "ArrowDown":
					event.preventDefault();
					moveActive(1);
					break;
				case "ArrowUp":
					event.preventDefault();
					moveActive(-1);
					break;
				case "Enter":
					event.preventDefault();
					commitActive();
					break;
				case "Escape":
					// 닫혀 있으면 손대지 않는다 - 트리거 핸들러와 같은 이유(#697). Combobox 는 이
					// 핸들러를 상시 입력에 걸어 두므로, 여기서 preventDefault 하면 두 번째 Esc 가
					// 부모 Modal 에 닿지 못한다.
					if (!isOpen) break;
					event.preventDefault();
					close();
					break;
				case "Tab":
					// 닫으면서 트리거로 포커스를 되돌리고, 브라우저 기본 Tab 이동이 이어진다.
					close();
					break;
			}
			// Home/End 는 커서 이동에 양보한다 - 입력 안에서는 텍스트 조작이 우선이다.
		},
		[disabled, isOpen, moveActive, commitActive, close],
	);

	// 열릴 때 활성 인덱스를 정한다. 소비자가 준 initialActiveIndex 가 있으면 그것을, 없으면
	// 첫 활성 항목을 쓴다. Home/End 로 연 경우에는 그 키가 지정한 자리가 이긴다.
	// biome-ignore lint/correctness/useExhaustiveDependencies: initialActiveIndex 와 items 는 매 렌더 새 값일 수 있어 의존성에서 뺀다 - 이 효과는 "열리는 순간" 에만 돌아야 한다
	useEffect(() => {
		if (!isOpen) return;
		const pending = pendingActiveRef.current;
		pendingActiveRef.current = null;
		if (pending !== null && pending >= 0) {
			setActiveIndex(pending);
			return;
		}
		const preferred = initialActiveIndex?.(items) ?? -1;
		setActiveIndex(preferred >= 0 ? preferred : items.findIndex((o) => !o.disabled));
	}, [isOpen]);

	// 열려 있는 동안 목록이 바뀌면 **범위를 벗어났을 때만** 되돌린다. 무조건 되돌리면 소비자가
	// `options={[...]}` 를 인라인으로 주는 흔한 경우에 부모가 리렌더할 때마다 방향키로 옮겨 둔
	// 활성 표시가 첫 항목으로 튀고, 그 상태에서 Enter 를 치면 엉뚱한 항목이 커밋된다.
	useEffect(() => {
		if (!isOpen) return;
		setActiveIndex((current) => {
			if (current >= 0 && current < items.length && !items[current]?.disabled) return current;
			const preferred = initialActiveIndex?.(items) ?? -1;
			return preferred >= 0 ? preferred : items.findIndex((o) => !o.disabled);
		});
	}, [isOpen, items, initialActiveIndex]);

	// 방향키로 옮긴 활성 항목이 스크롤 밖에 있으면 따라 스크롤한다. 포커스는 트리거·입력에
	// 남으므로(APG) 브라우저가 알아서 스크롤해 주지 않는다 - 옵션 20개 목록에서 아래로 내려가면
	// 활성 표시가 보이지 않는 채로 움직였다.
	// biome-ignore lint/correctness/useExhaustiveDependencies: items 는 본문에서 읽지 않는 재실행 트리거다 - 아래 주석
	useEffect(() => {
		if (!isOpen) {
			// 다음에 열 때 선택 항목으로 스크롤하는 것까지 막지 않도록 지난 호버를 잊는다.
			hoveredIndexRef.current = -1;
			return;
		}
		if (activeIndex < 0) return;
		if (hoveredIndexRef.current === activeIndex) {
			// 비워 둔다 - 같은 인덱스에 검색 결과가 바뀌어 들어오면(items 변경) 그때는 스크롤해야 한다.
			hoveredIndexRef.current = -1;
			return;
		}
		const list = listRef.current;
		if (!list) return;
		const option = list.querySelectorAll<HTMLElement>('[role="option"]')[activeIndex];
		// `block: "nearest"` - 필요한 만큼만 움직이고 페이지 스크롤은 건드리지 않는다.
		option?.scrollIntoView?.({ block: "nearest" });
		// items 도 의존성이다 - 인덱스가 그대로여도 그 자리의 항목이 바뀔 수 있다(Dropdown 검색
		// 필터, Combobox 비동기 검색). 그때 스크롤 위치를 그대로 두면 새 활성 항목이 화면 밖에 남는다.
	}, [isOpen, activeIndex, items]);

	// 배치는 Popover·Tooltip 과 같은 훅에 맡긴다 - flip·shift·scroll/resize 재계산을 이미 갖고
	// 있고, 포탈로 띄우므로 조상의 `overflow: hidden` 이 잘라내지 못한다(#586).
	const anchored = useAnchoredPosition({
		open: isOpen,
		anchorRef: wrapperRef,
		floatingRef: panelRef,
		placement: "bottom",
		// 트리거 왼쪽 변에 맞춘다 - 목록이 컨트롤의 연장으로 읽혀야 한다.
		align: "start",
		gap: LIST_GAP,
		padding: LIST_PADDING,
	});

	// 트리거가 스크롤로 화면 밖에 나가면 닫는다 - 가리킬 대상 없이 떠 있는 목록은 어느
	// 컨트롤의 것인지 읽히지 않는다(#624). 목록엔 잃을 상태가 없어 닫아도 무해하다.
	// 포커스가 패널 안(검색 입력)에 있었으면 트리거로 되돌리되 `preventScroll` 로 되돌린다 -
	// 그냥 focus 하면 브라우저가 방금 벗어난 트리거로 화면을 되감는다.
	useEffect(() => {
		// `ready` 를 기다린다 - 측정 전 상태로 닫으면 방금 연 팝업이 즉시 닫힌다.
		if (!isOpen || !anchored.ready || !anchored.anchorHidden) return;
		// 포커스 복귀는 `close()` 와 같은 계약을 따른다 - 옵션을 무시하고 되돌리면 이 훅의
		// 닫힘 경로 둘이 서로 다르게 동작한다(#624 리뷰).
		const focusInPanel = !!panelRef.current?.contains(document.activeElement);
		setIsOpen(false);
		if (focusInPanel && returnFocusOnClose) triggerRef.current?.focus({ preventScroll: true });
	}, [isOpen, anchored.ready, anchored.anchorHidden, returnFocusOnClose]);

	const hoverActive = useCallback((index: number) => {
		// 커밋된 값으로 돌아오는 요청도 버리지 않는다 - 커밋 전에 b→a 로 지나가면 앞서 예약된 b 를
		// 덮어야 포인터 아래의 a 가 활성으로 남는다(#1263 리뷰). 다만 값이 바뀌지 않으면 스크롤
		// effect 가 돌지 않아 표시가 남으므로, 그때는 억제 표시를 지운다.
		hoveredIndexRef.current = index === activeIndexRef.current ? -1 : index;
		setActiveIndex(index);
	}, []);

	return {
		isOpen,
		setIsOpen,
		dropUp: anchored.placement === "top",
		position: {
			x: anchored.x,
			y: anchored.y,
			width: anchored.anchorWidth,
			maxWidth: anchored.maxWidth,
			maxHeight: anchored.maxHeight,
			ready: anchored.ready,
		},
		activeIndex,
		setActiveIndex,
		hoverActive,
		wrapperRef,
		triggerRef,
		listRef,
		panelRef,
		close,
		moveActive,
		commitActive,
		onTriggerKeyDown,
		onInputKeyDown,
	};
}
