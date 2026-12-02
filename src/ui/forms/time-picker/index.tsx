"use client";

import { X } from "lucide-react";
import * as React from "react";
import { iconSize } from "../../../styles/icon";
import { cn, useFormReset } from "../../../utils";
import { IconButton } from "../../general/icon-button";
import { useLocaleText } from "../../system/locale-provider";
import { Dropdown, type DropdownOption, type DropdownSize } from "../dropdown";
import { FieldControlBoundary, useFieldControl } from "../field";
import "./style.scss";

export interface TimePickerProps {
	/** 위에 표시할 라벨 */
	label?: string;
	/** 제어형 값 (`"HH:mm"`). 주지 않으면 내부 상태로 동작한다 */
	value?: string;
	/** 비제어형 초기 값 (`"HH:mm"`). 감싼 `<form>` 이 reset 되면 이 값으로 돌아간다 */
	defaultValue?: string;
	/** 선택 변경 */
	onValueChange?: (value: string) => void;
	/** 분 간격 (기본값: 5). 5·10·15·30 처럼 60 의 약수를 준다 */
	minuteStep?: number;
	/** 선택 가능한 가장 이른 시각 (`"HH:mm"`) */
	min?: string;
	/** 선택 가능한 가장 늦은 시각 (`"HH:mm"`) */
	max?: string;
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
	 * 칸 크기 (기본값: "md"). DatePicker · Dropdown 과 같은 높이 단계라 한 줄에 두면 맞는다
	 * - sm · md 40px, lg 48px (좁은 화면은 한 단계 위).
	 */
	size?: DropdownSize;
	/** 시 select 의 라벨/placeholder */
	hourLabel?: string;
	/** 분 select 의 라벨/placeholder */
	minuteLabel?: string;
	/** 지우기 버튼을 둔다 - 고른 시각을 비울 수 있다 (DatePicker `clearable` 과 같음) */
	clearable?: boolean;
	/** 지우기 버튼 aria-label (기본값: "시각 지우기") */
	clearLabel?: string;
}

/** `"HH:mm"` 을 분 단위 정수로. 형식이 아니면 null */
const toMinutes = (value: string | undefined) => {
	if (!value) return null;
	// 자리가 모자라면 NaN - 아래 isInteger 가 null 로 돌린다
	const [h = Number.NaN, m = Number.NaN] = value.split(":").map(Number);
	if (!Number.isInteger(h) || !Number.isInteger(m)) return null;
	if (h < 0 || h > 23 || m < 0 || m > 59) return null;
	return h * 60 + m;
};

const pad = (n: number) => String(n).padStart(2, "0");
/** 분 → `"HH:mm"` */
const clock = (minutes: number) => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;

/**
 * 시·분 선택. `DatePicker` 와 같은 방식으로 DS `Dropdown` 두 개를 조합한다.
 *
 * 손으로 만들면 갈리는 것들을 여기서 소유한다.
 *
 * - **분 간격** — 예약·근무 시간은 5분·30분 단위인데 60개 옵션을 다 그리면 고르기 어렵다
 * - **영업시간 밖 차단** — `min`/`max` 가 시 목록까지 좁힌다. 분만 걸러 두면 09:00 이
 *   최소인데 08시를 고를 수 있고, 그때 분 목록이 비어 막힌 화면이 된다
 * - **경계에서의 분 목록** — 최소가 09:30 이면 09시의 분은 30분부터 시작한다
 *
 * 값은 24시간 `"HH:mm"` 이다 - 12시간 표기는 화면 표시의 문제라 소비자가 포맷한다.
 *
 * @example
 * ```tsx
 * <Field name="pickupAt" label="픽업 시각">
 *   <TimePicker value={time} onValueChange={setTime} minuteStep={30} min="09:00" max="21:00" />
 * </Field>
 * ```
 */
export const TimePicker = (props: TimePickerProps) => {
	const {
		label,
		value: valueProp,
		defaultValue = "",
		onValueChange: onValueChangeProp,
		minuteStep = 5,
		min: minProp,
		max: maxProp,
		disabled,
		required,
		fullWidth = true,
		size = "md",
		hourLabel: hourLabelProp,
		minuteLabel: minuteLabelProp,
		clearable = false,
		clearLabel: clearLabelProp,
	} = props;
	const t = useLocaleText();
	// value 를 주지 않으면 내부 상태로 동작한다 (#1225)
	const isControlled = "value" in props;
	const [innerValue, setInnerValue] = React.useState(defaultValue);
	const value = isControlled ? valueProp : innerValue;
	const onValueChange = (next: string) => {
		if (!isControlled) setInnerValue(next);
		onValueChangeProp?.(next);
	};
	const clearLabel = clearLabelProp ?? t("timePicker.clear");
	const hourLabel = hourLabelProp ?? t("timePicker.hour");
	const minuteLabel = minuteLabelProp ?? t("timePicker.minute");

	// Field 가 감싸면 Field 라벨이 그룹 이름이 된다.
	const field = useFieldControl();
	// role="group" 은 aria-required 를 받지 못한다(axe aria-allowed-attr) - 필수 여부는
	// 안쪽 컨트롤마다 내려보낸다. Field 가 감싸면 Field 가 출처다.
	const isRequired = field ? field.required || undefined : required || undefined;
	const groupId = React.useId();
	const constraintId = React.useId();

	const minMinutes = toMinutes(minProp);
	const maxMinutes = toMinutes(maxProp);
	const hasMin = minMinutes !== null;
	const hasMax = maxMinutes !== null;
	const min = minMinutes ?? 0;
	const max = maxMinutes ?? 23 * 60 + 59;

	const parsed = toMinutes(value);
	// 값이 없을 때 고르는 중인 시. 시만 골라도 분을 첫 칸으로 채워 값을 확정하면 고르지 않은 분이 저장된다 -
	// 분까지 고를 때까지 들고 있는다 (DatePicker 와 같음)
	const [draftHour, setDraftHour] = React.useState<number | null>(null);
	if (parsed !== null && draftHour !== null) setDraftHour(null);
	// 감싼 <form> 이 reset 되면 고르던 시도 버린다 (DatePicker 와 같은 이유)
	const rootRef = React.useRef<HTMLDivElement>(null);
	useFormReset(rootRef, () => {
		setDraftHour(null);
		// 비제어형이면 값도 초기값으로 - 제어형은 소비자 상태가 출처라 건드리지 않는다
		if (!isControlled) setInnerValue(defaultValue);
	});
	const hour = parsed === null ? draftHour : Math.floor(parsed / 60);
	const minute = parsed === null ? null : parsed % 60;

	/** 그 시에 고를 수 있는 분 - 간격과 범위를 함께 본다 */
	const minutesFor = React.useCallback(
		(h: number) => {
			const step = Math.max(1, Math.floor(minuteStep));
			return Array.from({ length: Math.ceil(60 / step) }, (_, i) => i * step).filter(
				(m) => m < 60 && h * 60 + m >= min && h * 60 + m <= max,
			);
		},
		[minuteStep, min, max],
	);

	// 고를 분이 하나도 없는 시는 뺀다 - minuteStep=30, min="09:45" 면 09시는 고를 수 없는데 목록에 남았다 (#986)
	const hourOptions = React.useMemo<DropdownOption[]>(() => {
		const first = Math.floor(min / 60);
		const last = Math.floor(max / 60);
		return Array.from({ length: Math.max(0, last - first + 1) }, (_, i) => first + i)
			.filter((h) => minutesFor(h).length > 0)
			.map((h) => ({ value: String(h), label: pad(h) }));
	}, [min, max, minutesFor]);

	// 경계 시각에서는 분도 좁힌다 - 최소가 09:30 이면 09시의 분은 30분부터다.
	const minuteOptions = React.useMemo<DropdownOption[]>(
		() => (hour === null ? [] : minutesFor(hour).map((m) => ({ value: String(m), label: pad(m) }))),
		[hour, minutesFor],
	);

	const emit = (h: number, m: number) => {
		setDraftHour(null);
		onValueChange(`${pad(h)}:${pad(m)}`);
	};

	const handleHourChange = (raw: string | null) => {
		if (!raw) return;
		const h = Number(raw);
		if (parsed === null) {
			setDraftHour(h);
			return;
		}
		// 시를 바꾸면 지금 분이 범위 밖일 수 있다 (09:00~ 에서 09시로 옮기면 00분은 밖).
		const candidates = minutesFor(h);
		const firstCandidate = candidates[0];
		if (firstCandidate === undefined) return;
		const keep = minute !== null && candidates.includes(minute) ? minute : firstCandidate;
		emit(h, keep);
	};

	const handleMinuteChange = (raw: string | null) => {
		if (!raw || hour === null) return;
		emit(hour, Number(raw));
	};

	const constraint =
		hasMin || hasMax ? t("timePicker.rangeSr", { min: clock(min), max: clock(max) }) : "";

	return (
		<div
			ref={rootRef}
			className={cn("time_picker", {
				time_picker_full_width: fullWidth,
				time_picker_disabled: disabled,
			})}
		>
			{label && (
				<span className="time_picker_label" id={groupId}>
					{label}
				</span>
			)}
			{constraint && (
				<span id={constraintId} className="time_picker_sr_only">
					{constraint}
				</span>
			)}
			{/* biome-ignore lint/a11y/useSemanticElements: DatePicker 와 같은 이유 - fieldset/legend 는 부모의 라벨 규약과 충돌한다. role=group 이 그 등가물이다 */}
			<div
				className="time_picker_fields"
				role="group"
				aria-labelledby={field?.labelId ?? (label ? groupId : undefined)}
				aria-describedby={
					[field?.describedBy, constraint ? constraintId : undefined].filter(Boolean).join(" ") ||
					undefined
				}
				aria-invalid={field?.invalid || undefined}
			>
				{/* 시·분 Dropdown 이 Field 의 `inputId` 를 나눠 가지면 둘의 id 가 같아진다(#629).
				    라벨·에러 연결은 바로 위 `role="group"` 이 담당한다. */}
				<FieldControlBoundary>
					<Dropdown
						size={size}
						label={hourLabel}
						placeholder={hourLabel}
						options={hourOptions}
						value={hour === null ? null : String(hour)}
						onValueChange={handleHourChange}
						required={isRequired}
						disabled={disabled}
					/>
					<Dropdown
						size={size}
						label={minuteLabel}
						placeholder={minuteLabel}
						options={minuteOptions}
						value={minute === null ? null : String(minute)}
						onValueChange={handleMinuteChange}
						required={isRequired}
						disabled={disabled || hour === null}
					/>
				</FieldControlBoundary>
				{/* 지울 값이 없어도 자리는 남긴다 - 버튼이 생기고 없어질 때 칸 폭이 흔들리지 않게 (DatePicker 와 같음) */}
				{clearable && !disabled && (
					<IconButton
						className={cn("time_picker_clear", { time_picker_clear_idle: hour === null })}
						size="sm"
						icon={<X size={iconSize.sm} />}
						aria-label={clearLabel}
						aria-hidden={hour === null || undefined}
						tabIndex={hour === null ? -1 : undefined}
						disabled={hour === null}
						onClick={(e) => {
							const first = e.currentTarget
								.closest(".time_picker_fields")
								?.querySelector<HTMLButtonElement>('[role="combobox"]');
							setDraftHour(null);
							// 고르는 중이면 값은 이미 비어 있다 - 같은 "" 를 또 내보내지 않는다
							if (parsed !== null) onValueChange("");
							first?.focus();
						}}
					/>
				)}
			</div>
		</div>
	);
};
