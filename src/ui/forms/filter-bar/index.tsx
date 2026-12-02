"use client";

import * as React from "react";
import { cn, firstTabbable, type SafeHTMLProps } from "../../../utils";
import { Spinner } from "../../feedback/spinner";
import { Button } from "../../general/button";
import { useLocaleText } from "../../system/locale-provider";
import "./style.scss";

export type FilterBarSubmitMode = "submit" | "instant";

interface FilterBarBaseProps
	extends Omit<SafeHTMLProps<React.FormHTMLAttributes<HTMLFormElement>>, "onSubmit" | "onReset"> {
	/** 필터 입력들 (TextField · Dropdown · DatePicker 등). 반응형 grid 로 배치된다 */
	children: React.ReactNode;
	/** 필터 적용 방식 (기본값: submit) */
	submitMode?: FilterBarSubmitMode;
	/** 주면 초기화 버튼이 생긴다. 값을 비우는 건 소비자 몫이다 */
	onReset?: () => void;
	/** 초기화할 것이 있는가 (기본값: true). 이미 비어 있으면 false 로 */
	canReset?: boolean;
	/** 적용 중 - form 에 aria-busy. submit 모드에서는 검색 버튼 스피너와 중복 제출 방지도 적용한다 */
	isLoading?: boolean;
	/** 버튼 전체 비활성화 */
	disabled?: boolean;
	/** 초기화 버튼 문구 (기본값: 로케일 `filterBar.reset`) */
	resetLabel?: string;
	/** 필드 한 칸의 최소 폭 - 이보다 좁아지면 줄을 바꾼다 (기본값: 200) */
	fieldMinWidth?: number | string;
}

interface FilterBarSubmitProps {
	/** 버튼과 Enter 로 적용하는 기본 모드 */
	submitMode?: "submit";
	/** 검색 - Enter 또는 검색 버튼. 기본 폼 제출(페이지 이동)은 막는다 */
	onSubmit: () => void;
	/** 검색할 수 있는 상태인가 (기본값: true). false 면 검색 버튼과 Enter 제출이 막힌다 */
	canSubmit?: boolean;
	/** 검색 버튼 문구 (기본값: 로케일 `filterBar.submit`) */
	submitLabel?: string;
}

interface FilterBarInstantProps {
	/** 필드 변경 핸들러가 즉시 적용하는 모드. 검색 버튼과 Enter 제출을 만들지 않는다 */
	submitMode: "instant";
	onSubmit?: never;
	canSubmit?: never;
	submitLabel?: never;
}

export type FilterBarProps = FilterBarBaseProps & (FilterBarSubmitProps | FilterBarInstantProps);

/**
 * 목록 화면 상단의 필터 묶음 - 필드 배치 · Enter 제출 · 검색/초기화 버튼만 담당한다.
 * 필터 값과 URL·쿼리 상태는 소비자가 그대로 가진다. `DataView` 의 `toolbar.filters` 에도 넣을 수 있다.
 * `submitMode="instant"` 는 각 필드의 변경 핸들러가 값을 바로 적용할 때 검색 버튼을 생략한다.
 *
 * @example
 * ```tsx
 * <FilterBar onSubmit={() => setQuery(draft)} onReset={() => setDraft(EMPTY)} canReset={!isEmpty(draft)}>
 *   <TextField label="이름" value={draft.name} onValueChange={(name) => setDraft({ ...draft, name })} />
 *   <Dropdown label="상태" options={STATUS} value={draft.status} onValueChange={(status) => setDraft({ ...draft, status })} />
 * </FilterBar>
 * ```
 */
export const FilterBar = ({
	children,
	submitMode = "submit",
	onSubmit,
	onReset,
	canSubmit = true,
	canReset = true,
	isLoading: loading = false,
	disabled = false,
	submitLabel: submitLabelProp,
	resetLabel: resetLabelProp,
	fieldMinWidth = 200,
	className,
	style,
	...props
}: FilterBarProps) => {
	const t = useLocaleText();
	const submitLabel = submitLabelProp ?? t("filterBar.submit");
	const resetLabel = resetLabelProp ?? t("filterBar.reset");
	const submitBlocked = disabled || loading || !canSubmit;
	const showSubmit = submitMode === "submit";
	const showActions = Boolean(onReset) || showSubmit;
	const fieldsRef = React.useRef<HTMLDivElement>(null);
	// 초기화하면 버튼이 곧 비활성(canReset=false)이 된다 - 키보드로 누르면 포커스가 그 버튼에서
	// body 로 빠져 처음부터 다시 Tab 을 눌러야 했다. 키보드로 눌렀고 그 버튼이 실제로 비활성이 됐을 때만
	// 첫 필터 칸으로 옮긴다: 버튼이 살아 있으면(canReset 기본 true) 포커스는 그 자리가 맞고,
	// 마우스 · 터치로 누른 경우까지 칸에 포커스를 주면 모바일에서 가상 키보드가 갑자기 올라온다.
	// 키보드(Enter · Space)로 생긴 click 은 detail 이 0 이다. Pagination 과 같은 패턴 (#1237)
	const pressedResetRef = React.useRef<HTMLButtonElement | null>(null);
	const handleReset = (e: React.MouseEvent<HTMLButtonElement>) => {
		// 매번 덮어쓴다 - 커밋 없이 끝난 키보드 누름이 다음 마우스 누름의 비활성화로 이어지지 않게
		pressedResetRef.current = e.detail === 0 ? e.currentTarget : null;
		// 다음 포인터 누름(빈 곳 클릭 포함)이면 기록을 잊는다 - 무시된 초기화가 나중의 무관한 비활성화로 이어지지 않게
		const pressed = pressedResetRef.current;
		if (pressed) {
			document.addEventListener(
				"pointerdown",
				() => {
					if (pressedResetRef.current === pressed) pressedResetRef.current = null;
				},
				{ once: true, capture: true },
			);
		}
		onReset?.();
	};
	// 커밋마다 보되, 누른 버튼이 실제로 비활성이 된 커밋에서만 쓰고 비운다. 첫 커밋에 비우면 먼저 로딩 상태를
	// 그리고 나중에 초기화하는 부모에서 기록이 사라졌다. 남은 기록은 포커스를 빼앗지 못한다 - 포커스가 body 나
	// 누른 버튼에 있을 때만 옮기고, 다음 클릭이 기록을 덮어쓴다
	React.useEffect(() => {
		const pressed = pressedResetRef.current;
		if (!pressed?.disabled || !fieldsRef.current) return;
		pressedResetRef.current = null;
		const active = document.activeElement;
		if (active && active !== document.body && active !== pressed) return;
		firstTabbable(fieldsRef.current)?.focus();
	});

	return (
		// biome-ignore lint/a11y/useSemanticElements: `<search>` 는 Safari 17 · Chrome 118 부터라 그 이전엔 랜드마크가 사라진다. form 에 role 을 두면 aria-label 과 form 속성이 한 요소에 모인다
		<form
			{...props}
			// 검색 폼이다 - 브라우저 기본 검증 말풍선 대신 소비자가 canSubmit 으로 막는다
			noValidate
			role="search"
			aria-busy={loading || undefined}
			className={cn("filter_bar", className)}
			style={
				{
					...style,
					"--filter-bar-field-min":
						typeof fieldMinWidth === "number" ? `${fieldMinWidth}px` : fieldMinWidth,
				} as React.CSSProperties
			}
			onSubmit={(e) => {
				e.preventDefault();
				if (!showSubmit) return;
				// Enter 는 버튼이 막혀 있어도 폼 제출을 일으킨다 - 같은 조건으로 거른다
				if (!submitBlocked) onSubmit?.();
			}}
		>
			<div ref={fieldsRef} className="filter_bar_fields">
				{children}
			</div>
			{showActions ? (
				<div className="filter_bar_actions">
					{onReset ? (
						<Button
							type="button"
							variant="text"
							disabled={disabled || !canReset}
							onClick={handleReset}
						>
							{resetLabel}
						</Button>
					) : null}
					{showSubmit ? (
						<Button
							type="submit"
							// loading 은 `disabled` 대신 `aria-disabled` - 버튼에 포커스가 있는 채 막히면 포커스가
							// body 로 빠진다. 제출 자체는 위 onSubmit 가드가 막는다.
							disabled={disabled || !canSubmit}
							aria-disabled={loading || undefined}
							// 스피너는 장식 - 상태는 폼의 aria-busy 가 전한다. 이름을 따로 주면 "검색 검색" 으로 읽힌다
							leadingIcon={
								loading ? (
									<span aria-hidden="true">
										<Spinner size={16} />
									</span>
								) : undefined
							}
						>
							{submitLabel}
						</Button>
					) : null}
				</div>
			) : null}
		</form>
	);
};
