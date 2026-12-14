"use client";

import { ChevronDown } from "lucide-react";
import type * as React from "react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { iconSize } from "../../../styles/icon";
import { cn, type SafeHTMLProps, splitAriaProps, useFormReset } from "../../../utils";
import { useListboxPopup } from "../../../utils/use-listbox-popup";
import { Spinner } from "../../feedback/spinner";
import { useLocaleText } from "../../system/locale-provider";
import { useFieldControl } from "../field";
import "./style.scss";

export interface ComboboxOption {
	/** 선택 시 돌려줄 값 */
	value: string;
	/** 목록과 트리거에 표시할 텍스트 */
	label: string;
	/** 비활성 - 키보드 이동에서 건너뛰고 선택되지 않는다 */
	disabled?: boolean;
}

export type ComboboxSize = "sm" | "md" | "lg";

export interface ComboboxProps
	extends Omit<SafeHTMLProps<React.HTMLAttributes<HTMLDivElement>>, "onChange" | "defaultValue"> {
	/** 선택된 값 (제어형). 주지 않으면 내부 상태로 동작한다 */
	value?: ComboboxOption | null;
	/** 비제어형 초기 선택. 감싼 `<form>` 이 reset 되면 이 값으로 돌아간다 */
	defaultValue?: ComboboxOption | null;
	/** 선택 변경 콜백. 열린 채 검색어가 비어 있을 때 Backspace · Delete 를 누르면 `null` 로 선택을 지운다 */
	onValueChange?: (option: ComboboxOption | null) => void;
	/**
	 * 검색어가 바뀔 때 호출. 서버에서 후보를 가져오는 자리다.
	 * `debounceMs` 만큼 기다린 뒤 호출되고, 늦게 도착한 응답은 버려진다.
	 */
	onSearch: (query: string) => Promise<ComboboxOption[]>;
	/** 검색어 입력 전에 보여줄 초기 후보 */
	defaultOptions?: ComboboxOption[];
	/** 검색 호출 간격 (기본값: 250ms) */
	debounceMs?: number;
	/** 입력 placeholder */
	placeholder?: string;
	/** 결과 없음 문구 */
	emptyMessage?: string;
	/** 검색 전 안내 문구 */
	idleMessage?: string;
	/** 크기 (기본값: "md") */
	size?: ComboboxSize;
	/** 비활성 여부 */
	disabled?: boolean;
	/** 전체 너비 차지 */
	fullWidth?: boolean;
	/** 목록 항목 렌더 커스터마이즈. 미지정 시 `label` */
	renderOption?: (option: ComboboxOption) => React.ReactNode;
	/** 접근성 이름 - `Field` 로 감싸면 그쪽 라벨이 우선한다 */
	"aria-label"?: string;
	/** 로딩 안내 */
	loadingLabel?: string;
}

/**
 * 후보를 서버에서 가져오는 선택 입력 (APG Combobox).
 *
 * `Dropdown` 도 `searchable` 로 타이핑 검색을 지원하지만 **이미 받아 둔 옵션 배열 안에서만**
 * 거른다. 담당자·회사·상품처럼 후보가 수백 개인 필드는 그 목록을 통째로 내려받을 수 없어
 * 소비자가 DS 를 우회해 직접 만들게 된다 - 우회가 시작되는 지점이 DS 이탈이 시작되는 지점이다.
 *
 * 팝업의 거동(개폐·활성 항목·키보드·바깥 클릭)은 `useListboxPopup` 을 `Dropdown` 과 공유한다.
 * 여기 있는 것은 **비동기 네 가지**뿐이다 - 디바운스, 로딩 표시, 응답 경합 차단,
 * "아직 검색 안 함" 과 "결과 없음" 의 구분.
 *
 * @example
 * ```tsx
 * <Combobox
 *   value={owner}
 *   onValueChange={setOwner}
 *   onSearch={(q) => api.searchUsers(q)}
 *   emptyMessage="일치하는 담당자가 없습니다"
 * />
 * ```
 */
export const Combobox = (allProps: ComboboxProps) => {
	const {
		value: valueProp,
		defaultValue = null,
		onValueChange,
		onSearch,
		defaultOptions = [],
		debounceMs = 250,
		placeholder: placeholderProp,
		emptyMessage: emptyMessageProp,
		idleMessage: idleMessageProp,
		size = "md",
		disabled = false,
		fullWidth = false,
		renderOption,
		"aria-label": ariaLabel,
		loadingLabel: loadingLabelProp,
		className,
		...props
	} = allProps;
	const t = useLocaleText();
	const placeholder = placeholderProp ?? t("combobox.placeholder");
	const emptyMessage = emptyMessageProp ?? t("combobox.empty");
	const idleMessage = idleMessageProp ?? t("combobox.idle");
	const loadingLabel = loadingLabelProp ?? t("combobox.loading");
	const generatedId = useId();
	const field = useFieldControl();
	const inputId = field?.inputId ?? generatedId;
	// 소비자 aria-* 는 래퍼가 아니라 실제 컨트롤(role=combobox 입력)로 간다.
	const { ariaProps, restProps } = splitAriaProps(props);
	const labelledBy = field?.labelId ?? ariaProps["aria-labelledby"];
	const listId = `${inputId}-listbox`;

	// value 를 주지 않으면 내부 상태로 동작한다 - 예전에는 value 없이 쓰면 고른 값이 칸에 남지 않았다 (#1225)
	const isControlled = "value" in allProps;
	const [innerValue, setInnerValue] = useState<ComboboxOption | null>(defaultValue);
	const value = isControlled ? valueProp : innerValue;
	const setValue = useCallback(
		(next: ComboboxOption | null) => {
			if (!isControlled) setInnerValue(next);
			onValueChange?.(next);
		},
		[isControlled, onValueChange],
	);

	const [query, setQuery] = useState("");
	const [options, setOptions] = useState<ComboboxOption[]>(defaultOptions);
	const [isLoading, setIsLoading] = useState(false);
	// 검색어를 한 번도 확정하지 않은 상태. "결과 없음" 과 구분해야 빈 목록이 실패처럼 보이지 않는다.
	const [hasSearched, setHasSearched] = useState(false);

	// 응답 경합 차단 - 늦게 도착한 이전 쿼리의 결과가 최신 목록을 덮지 않게 한다.
	// 타이핑이 빠르면 순서가 뒤집히고, 그러면 방금 친 글자와 무관한 후보가 남는다.
	const requestSeq = useRef(0);

	// defaultOptions 는 소비자가 인라인 배열로 넘기는 일이 많다. 의존성에 넣으면 매 렌더
	// 조회가 다시 걸리고, 빼고 suppress 하면 값이 낡는다. ref 로 최신값만 읽는다.
	// 대입은 렌더가 아니라 커밋 후에 한다 - 렌더 중 쓰면 React 가 버린 렌더의 값이
	// ref 에 남아 이후 effect 가 그것을 읽을 수 있다.
	const defaultOptionsRef = useRef(defaultOptions);
	useEffect(() => {
		defaultOptionsRef.current = defaultOptions;
	}, [defaultOptions]);

	// 선택하면 패널을 닫는다. 닫지 않으면 검색어가 비워지면서 effect 가 idle 로 되돌려,
	// 방금 고른 라벨 대신 "검색어를 입력하세요" 가 열린 채로 남는다.
	// close 는 아래 훅의 반환값이라 여기서 직접 참조할 수 없어 ref 를 거친다.
	const closeRef = useRef<() => void>(() => {});

	const commit = useCallback(
		(option: ComboboxOption) => {
			setValue(option);
			setQuery("");
			closeRef.current();
		},
		[setValue],
	);

	const popup = useListboxPopup<ComboboxOption>({
		items: options,
		onCommit: commit,
		disabled,
		// 상시 컨트롤이 입력창이라 포커스를 되돌릴 필요가 없다. triggerRef 는 장식용
		// chevron 버튼(tabIndex=-1)에 붙어 있어, 켜면 Escape 가 포커스를 그 숨은 버튼으로 던진다.
		returnFocusOnClose: false,
	});
	const { isOpen, setIsOpen, close, activeIndex, hoverActive } = popup;
	closeRef.current = close;

	// 고르지 않고 닫으면 검색어를 버린다. 남기면 닫힌 동안은 value.label 이 가려 주다가 다시
	// 여는 순간 예전 검색어가 되살아나고, 검색 effect 가 isOpen 에 걸려 있어 같은 조회를 또
	// 보낸다(#694 - 열고 닫기만으로 같은 요청이 6번). 닫히는 경로(Esc·바깥 클릭·토글)가 훅 안에
	// 흩어져 있어 isOpen 을 보고 한 곳에서 처리한다.
	useEffect(() => {
		if (!isOpen) setQuery("");
	}, [isOpen]);

	// onSearch 는 ref 로 잡는다. 문서에 적힌 사용법이 인라인 화살표 함수라 부모가 리렌더할
	// 때마다 정체가 바뀌는데, 그것을 의존성에 두면 리렌더마다 cleanup 이 디바운스 타이머를 지우고
	// requestSeq 를 올려 이미 날아간 요청까지 버린다. 부모가 debounceMs 보다 자주 리렌더하면
	// (형제 입력이 상태를 끌어올리는 폼, 타이머, 구독) 조회가 **영영 발화하지 않고** 스피너만 돈다.
	const onSearchRef = useRef(onSearch);
	useEffect(() => {
		onSearchRef.current = onSearch;
	});

	// 검색어가 바뀌면 디바운스 후 한 번만 조회한다.
	useEffect(() => {
		if (!isOpen) {
			// 디바운스 중에 닫으면 조회도 버리고 스피너도 끈다 - 남기면 닫힌 칸에 스피너가 계속 돌았다 (#985)
			requestSeq.current++;
			setIsLoading(false);
			return;
		}
		if (query === "") {
			// 진행 중인 요청을 무효화한다. 안 올리면 나중에 도착한 응답이 가드를 통과해
			// 방금 리셋한 상태를 낡은 검색 결과로 덮는다.
			requestSeq.current++;
			setOptions(defaultOptionsRef.current);
			setHasSearched(false);
			setIsLoading(false);
			return;
		}

		const seq = ++requestSeq.current;
		setIsLoading(true);
		const timer = setTimeout(() => {
			onSearchRef
				.current(query)
				.then((result) => {
					// 최신 요청이 아니면 버린다.
					if (seq !== requestSeq.current) return;
					setOptions(result);
					setHasSearched(true);
				})
				.catch(() => {
					if (seq !== requestSeq.current) return;
					setOptions([]);
					setHasSearched(true);
				})
				.finally(() => {
					if (seq !== requestSeq.current) return;
					setIsLoading(false);
				});
		}, debounceMs);

		return () => clearTimeout(timer);
	}, [query, isOpen, debounceMs]);

	// 비제어형이면 감싼 <form> reset 때 초기 선택으로 돌아간다 - 날짜 · 시각 입력과 같다 (#1225)
	useFormReset(popup.wrapperRef, () => {
		if (!isControlled) setInnerValue(defaultValue);
	});

	const rootClassName = cn(
		"combobox",
		`combobox_size_${size}`,
		{ combobox_full_width: fullWidth, combobox_disabled: disabled },
		className,
	);

	const showIdle = !isLoading && !hasSearched && options.length === 0;
	const showEmpty = !isLoading && hasSearched && options.length === 0;
	// 안내 문구만 있는 동안에는 listbox 를 렌더하지 않는다. 그때 aria-controls 를 남기면
	// 보조기술이 존재하지 않는 요소를 가리킨다.
	const hasList = !showIdle && !showEmpty;

	return (
		<div ref={popup.wrapperRef} className={rootClassName} {...restProps}>
			<div className="combobox_control">
				<input
					id={inputId}
					className="combobox_input"
					role="combobox"
					// 소비자 aria-* 를 **먼저** 펼친다. 뒤에 두면 아래 위젯 계산값
					// (aria-expanded·aria-controls·aria-activedescendant)을 덮어써 패널이 열려
					// 있는데 닫힌 것으로 읽히는 식이 된다. Radio 의 `{...props}` 선례와 같은 이유다.
					{...ariaProps}
					type="text"
					autoComplete="off"
					disabled={disabled}
					value={isOpen ? query : (value?.label ?? "")}
					placeholder={value ? value.label : placeholder}
					aria-expanded={isOpen}
					aria-controls={isOpen && hasList ? listId : undefined}
					aria-autocomplete="list"
					aria-activedescendant={
						isOpen && activeIndex >= 0 && options[activeIndex]
							? `${listId}-${options[activeIndex].value}`
							: undefined
					}
					aria-labelledby={labelledBy}
					aria-label={labelledBy ? undefined : ariaLabel}
					aria-describedby={field?.describedBy ?? ariaProps["aria-describedby"]}
					aria-invalid={field ? field.invalid || undefined : ariaProps["aria-invalid"]}
					aria-required={field ? field.required || undefined : ariaProps["aria-required"]}
					onChange={(event) => {
						setQuery(event.target.value);
						if (!isOpen) setIsOpen(true);
					}}
					onFocus={() => !disabled && setIsOpen(true)}
					// 포커스가 이미 있는 채로 닫혔으면(Esc) onFocus 가 다시 오지 않는다 - 클릭 · 화살표로도 연다.
					// 후보가 0개일 때 다시 열 방법이 타이핑뿐이었다 (#985)
					onClick={() => !disabled && !isOpen && setIsOpen(true)}
					onKeyDown={(event) => {
						if (!isOpen && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
							event.preventDefault();
							setIsOpen(true);
							return;
						}
						// 열린 채 검색어가 비어 있을 때 Backspace · Delete 를 누르면 고른 값을 지운다 - 지울 경로가 없었다
						// (#985). 닫힌 동안은 칸에 라벨이 보여 한 글자 지우기로 읽히므로 지우지 않는다
						if (
							isOpen &&
							(event.key === "Backspace" || event.key === "Delete") &&
							query === "" &&
							value
						) {
							setValue(null);
							return;
						}
						popup.onInputKeyDown(event);
					}}
				/>
				{isLoading && (
					<span className="combobox_spinner">
						<Spinner size={iconSize.sm} aria-label={loadingLabel} />
					</span>
				)}
				<button
					type="button"
					ref={popup.triggerRef}
					className="combobox_toggle"
					tabIndex={-1}
					disabled={disabled}
					aria-hidden="true"
					onClick={() => (isOpen ? close() : setIsOpen(true))}
				>
					<ChevronDown size={iconSize.lg} />
				</button>
			</div>

			{isOpen &&
				typeof document !== "undefined" &&
				createPortal(
					// Dropdown 과 같은 이유로 포탈이다 - 트리거 옆에 두면 `overflow: hidden` 조상이
					// 잘라낸다(#586). 좌표·폭은 배치 훅이 트리거를 재서 준다.
					// 진입 모션만 있다(style.scss) - 퇴출은 즉시 unmount (Dropdown 주석 참고).
					<div
						ref={popup.panelRef}
						className={cn("combobox_panel", { combobox_panel_up: popup.dropUp })}
						style={{
							position: "fixed",
							left: popup.position.x,
							top: popup.position.y,
							// 트리거 폭은 하한 - 못박으면 좁은 트리거에서 옵션 라벨이 잘린다(#596).
							// 실제 폭은 `width: max-content`(style.scss)가 내용 기준으로 정한다.
							minWidth: popup.position.width || undefined,
							// 트리거가 뷰포트보다 넓으면 좌표만 줄어들고 패널은 그대로 넘친다.
							maxWidth: popup.position.ready ? popup.position.maxWidth : undefined,
							// 배치된 방향에 남은 높이 - Dropdown 과 같은 이유(#621).
							maxHeight: popup.position.ready ? popup.position.maxHeight : undefined,
							visibility: popup.position.ready ? undefined : "hidden",
						}}
					>
						{!hasList ? (
							<p className="combobox_message" role="status">
								{showIdle ? idleMessage : emptyMessage}
							</p>
						) : (
							<div
								// 스크롤 컨테이너이자 listbox - 활성 항목을 훅이 따라 스크롤한다.
								ref={popup.listRef}
								id={listId}
								className="combobox_list"
								role="listbox"
							>
								{options.map((option, index) => (
									/* biome-ignore lint/a11y/useKeyWithClickEvents: 키보드는 입력의 onKeyDown 이 담당한다 - option 은 aria-activedescendant 로 가리키는 비포커스 요소다 (APG Combobox) */
									<div
										key={option.value}
										id={`${listId}-${option.value}`}
										role="option"
										// 포커스는 입력에 남는다. tabIndex 는 role=option 요소가 요구하는 형식일 뿐
										// 탭 순서에 들어가지 않는다 (Dropdown 과 동일).
										tabIndex={-1}
										aria-selected={value?.value === option.value}
										aria-disabled={option.disabled || undefined}
										className={cn("combobox_option", {
											is_active: index === activeIndex,
											is_disabled: option.disabled,
										})}
										onMouseEnter={() => !option.disabled && hoverActive(index)}
										onClick={() => !option.disabled && commit(option)}
									>
										{renderOption ? renderOption(option) : option.label}
									</div>
								))}
							</div>
						)}
					</div>,
					document.body,
				)}
		</div>
	);
};
