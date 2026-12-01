"use client";

import * as React from "react";
import { cn, useFormReset } from "../../../utils";
import { useLocaleText } from "../../system/locale-provider";
import { DatePicker } from "../date-picker";
import type { DropdownSize } from "../dropdown";
import { FieldControlBoundary, useFieldControl } from "../field";
import "./style.scss";

export interface DateRange {
	/** 시작일 (`"YYYY-MM-DD"`). 아직 고르지 않았으면 undefined */
	start?: string;
	/** 종료일 (`"YYYY-MM-DD"`). 아직 고르지 않았으면 undefined */
	end?: string;
}

export interface DateRangePickerProps {
	/** 제어형 값. 주지 않으면 내부 상태로 동작한다 */
	value?: DateRange;
	/** 비제어형 초기 값. 감싼 `<form>` 이 reset 되면 이 값으로 돌아간다 */
	defaultValue?: DateRange;
	/** 범위 변경. 시작일이 종료일을 넘어서면 종료일이 비워진 값이 온다 */
	onValueChange?: (value: DateRange) => void;
	/** 시작일 select 묶음의 라벨 */
	startLabel?: string;
	/** 종료일 select 묶음의 라벨 */
	endLabel?: string;
	/** 고를 수 있는 가장 이른 날 - `"YYYY-MM-DD"` 또는 `"today"`. 종료일은 시작일이 하한이 된다 */
	min?: string;
	/** 고를 수 있는 가장 늦은 날 - `"YYYY-MM-DD"` 또는 `"today"` */
	max?: string;
	/** 날마다 막을지 정한다 - 시작일 · 종료일 모두에 걸린다 (`DatePicker` 와 같다) */
	isDateDisabled?: (date: string) => boolean;
	/** 비활성 여부 */
	disabled?: boolean;
	/**
	 * 필수 입력 여부. `Field` 안에서는 `Field` 의 `required` 가 이긴다.
	 * `role="group"` 에는 `aria-required` 를 붙일 수 없어 안쪽 컨트롤마다 내려보낸다.
	 */
	required?: boolean;
	/** 전체 너비 차지 (기본값: true) */
	fullWidth?: boolean;
	/**
	 * 칸 크기 (기본값: "md"). 안쪽 DatePicker 둘에 그대로 넘긴다 - sm · md 40px, lg 48px
	 * (좁은 화면은 한 단계 위).
	 */
	size?: DropdownSize;
	/**
	 * 날짜마다 지우기(×) 버튼 (#965). 시작일을 지우면 종료일도 함께 비운다 - 시작 없는 종료는 고를 수 없다
	 */
	clearable?: boolean;
}

/**
 * 시작일·종료일 한 쌍. `DatePicker` 둘을 묶는다.
 *
 * **거꾸로 된 범위를 만들 수 없다.** 종료일의 최소값이 시작일이라 애초에 이전 날짜가 목록에
 * 없고, 시작일을 종료일보다 뒤로 옮기면 종료일이 비워진다. 손으로 두 개를 나란히 두면 이
 * 검증을 화면마다 다시 쓰고, 대개 "조회" 버튼을 누른 뒤 서버 오류로 알게 된다.
 *
 * 종료일을 조용히 시작일로 맞추지 않고 **비운다** - 사용자가 고르지 않은 날짜를 고른 것처럼
 * 만들면 그대로 조회·저장된다.
 *
 * @example
 * ```tsx
 * <Field name="period" label="조회 기간">
 *   <DateRangePicker value={period} onValueChange={setPeriod} max="today" />
 * </Field>
 * ```
 */
export const DateRangePicker = (props: DateRangePickerProps) => {
	const {
		value: valueProp,
		defaultValue,
		onValueChange: onValueChangeProp,
		startLabel: startLabelProp,
		endLabel: endLabelProp,
		min,
		max,
		isDateDisabled,
		disabled,
		required,
		fullWidth = true,
		size = "md",
		clearable = false,
	} = props;
	const t = useLocaleText();
	// value 를 주지 않으면 내부 상태로 동작한다 (#1225)
	const isControlled = "value" in props;
	const [innerValue, setInnerValue] = React.useState<DateRange | undefined>(defaultValue);
	const value = isControlled ? valueProp : innerValue;
	const onValueChange = (next: DateRange) => {
		if (!isControlled) setInnerValue(next);
		onValueChangeProp?.(next);
	};
	// 안쪽 DatePicker 둘은 이 값으로 제어되므로 form reset 은 여기서 받는다. 제어형은 소비자 상태가 출처다
	const rootRef = React.useRef<HTMLDivElement>(null);
	useFormReset(rootRef, () => {
		if (isControlled) return;
		setInnerValue(defaultValue);
		setClearedEnd(null);
	});
	const startLabel = startLabelProp ?? t("dateRange.start");
	const endLabel = endLabelProp ?? t("dateRange.end");

	const field = useFieldControl();
	// role="group" 은 aria-required 를 받지 못한다(axe aria-allowed-attr) - 필수 여부는
	// 안쪽 컨트롤마다 내려보낸다. Field 가 감싸면 Field 가 출처다.
	const isRequired = field ? field.required || undefined : required || undefined;

	const start = value?.start;
	const end = value?.end;
	// 시작일을 옮겨 비운 종료일 값. 말없이 비우면 사용자는 골라 둔 종료일이 사라진 걸 모른다.
	// 값으로 들고 있는 이유 - 비운 직후 렌더에는 바깥 value 가 아직 옛 종료일이라, 불리언이면
	// "종료일이 다시 채워졌다" 로 읽혀 안내가 바로 지워졌다. 지금 종료일이 비운 값과 다를 때만 거둔다
	const [clearedEnd, setClearedEnd] = React.useState<string | null>(null);
	if (clearedEnd !== null && end && end !== clearedEnd) setClearedEnd(null);
	const endCleared = clearedEnd !== null && end !== clearedEnd;

	const handleStartChange = (next: string) => {
		// 시작일을 지우면 종료일도 비운다 - 종료일은 시작일 없이 열리지 않는다
		if (!next) {
			setClearedEnd(null);
			return onValueChange({ start: undefined, end: undefined });
		}
		// 시작일이 종료일을 넘어서면 종료일을 비운다. 시작일로 맞춰 버리면 사용자가 고르지
		// 않은 날짜가 그대로 조회·저장된다. 비웠다는 사실은 아래 안내로 알린다.
		const clears = !!end && end < next;
		setClearedEnd(clears && end ? end : null);
		onValueChange({ start: next, end: clears ? undefined : end });
	};

	const handleEndChange = (next: string) => {
		setClearedEnd(null);
		onValueChange({ start, end: next || undefined });
	};

	// 안쪽 DatePicker 둘이 같은 상한 · 막는 날 · 크기를 받는다
	const shared = { max, isDateDisabled, size };

	return (
		<div
			ref={rootRef}
			className={cn("date_range_picker", {
				date_range_picker_full_width: fullWidth,
				date_range_picker_disabled: disabled,
			})}
		>
			{/* biome-ignore lint/a11y/useSemanticElements: DatePicker 와 같은 이유 - fieldset/legend 는 부모의 라벨 규약과 충돌한다 */}
			<div
				className="date_range_picker_fields"
				role="group"
				// Field 밖에서는 이름을 붙이지 않는다. 없는 id 를 가리키면 보조기술이 존재하지
				// 않는 요소를 참조한다 - 안쪽 DatePicker 두 개가 각자 라벨을 갖고 있다.
				aria-labelledby={field?.labelId}
				aria-describedby={field?.describedBy}
				aria-invalid={field?.invalid || undefined}
			>
				{/* 안쪽 DatePicker 둘은 Field 연결을 물려받으면 안 된다 - 물려받으면 둘 다 바깥
				    라벨("표시 기간")로 이름이 붙어 시작·종료를 구분할 수 없고, 더 안쪽 Dropdown
				    들의 id 까지 겹친다(#629). 끊으면 각자 `startLabel`·`endLabel` 로 돌아간다. */}
				<FieldControlBoundary>
					<DatePicker
						label={startLabel}
						value={start}
						onValueChange={handleStartChange}
						{...shared}
						min={min}
						required={isRequired}
						disabled={disabled}
						clearable={clearable}
						fullWidth
					/>
					<DatePicker
						label={endLabel}
						value={end}
						onValueChange={handleEndChange}
						{...shared}
						// 종료일의 하한은 시작일이다 - 이전 날짜는 목록에 아예 없다
						min={start ?? min}
						required={isRequired}
						// 시작일을 고르기 전에는 종료일을 열지 않는다 - 순서가 뒤집힌 입력을 막는다.
						disabled={disabled || !start}
						clearable={clearable}
						fullWidth
					/>
				</FieldControlBoundary>
			</div>
			{/* 늘 그려 두어야 문구가 들어갈 때 라이브 리전이 읽는다 */}
			<span className="date_range_picker_note" role="status">
				{endCleared ? t("dateRange.endCleared") : ""}
			</span>
		</div>
	);
};
