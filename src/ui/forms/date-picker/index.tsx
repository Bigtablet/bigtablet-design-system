"use client";

import { Calendar, X } from "lucide-react";
import * as React from "react";
import { iconSize } from "../../../styles/icon";
import { cn, useFormReset } from "../../../utils";
import { IconButton } from "../../general/icon-button";
import { Popover } from "../../overlay/popover";
import { useLocaleName, useLocaleText } from "../../system/locale-provider";
import { DateCalendar } from "../date-calendar";
import { Dropdown, type DropdownOption, type DropdownSize } from "../dropdown";
import { FieldControlBoundary, useFieldControl } from "../field";
import "./style.scss";

type DatePickerMode = "year-month" | "year-month-day";
/** 연·월·일 한 점. 월은 1부터. */
interface CalendarDate {
	year: number;
	month: number;
	day: number;
}

const pad2 = (n: number) => String(n).padStart(2, "0");
const toIso = ({ year, month, day }: CalendarDate) => `${year}-${pad2(month)}-${pad2(day)}`;
const fromIso = (iso: string): CalendarDate => {
	const [year = 0, month = 0, day = 0] = iso.split("-").map(Number);
	return { year, month, day };
};
/** 비교용 정수. 일이 0(월까지만 준 값)이면 `emptyDay` 로 읽는다 - 하한은 1일, 상한은 31 */
const pointOf = ({ year, month, day }: CalendarDate, emptyDay: number) =>
	year * 10000 + month * 100 + (day || emptyDay);
/** 범위 안내 문구에 넣을 값 - 일이 없으면(월까지만 준 값) `"YYYY-MM"` */
/** 범위 안내에 보일 날짜 - 달력 머리 · 고른 값과 같은 로케일 형식("2026년 11월 30일"). ISO 는 값에만 쓴다 */
const boundLabel = (d: CalendarDate, intlLocale: string) => {
	// setFullYear - 숫자 인자 Date 생성자는 0~99 년에 1900 을 더한다 ("0099-01-01" 이 1999년으로 보였다)
	const date = new Date(2000, 0, 1);
	date.setFullYear(d.year, d.month - 1, d.day || 1);
	return new Intl.DateTimeFormat(
		intlLocale,
		d.day ? { year: "numeric", month: "long", day: "numeric" } : { year: "numeric", month: "long" },
	).format(date);
};
/** `min` · `max` 값 - `"today"` 또는 `"YYYY-MM(-DD)"`. 읽을 수 없으면 null */
const parseBound = (raw: string | undefined, today: CalendarDate): CalendarDate | null => {
	if (!raw) return null;
	if (raw === "today") return today;
	const { year, month, day } = fromIso(raw);
	return year > 0 ? { year, month: month || 0, day: day || 0 } : null;
};

type DatePickerVariant = "dropdown" | "calendar";

interface DatePickerBaseProps {
	/** 데이트 피커 위에 표시할 라벨 텍스트 */
	label?: string;
	/** 제어형 날짜 값 ("YYYY-MM" 또는 "YYYY-MM-DD" 형식). 주지 않으면 내부 상태로 동작한다 */
	value?: string;
	/** 비제어형 초기 값. 감싼 `<form>` 이 reset 되면 이 값으로 돌아간다 */
	defaultValue?: string;
	/**
	 * 고르는 방식 (기본값: "dropdown").
	 * - `"dropdown"`: 연 · 월 · 일 드롭다운 3개. 생년월일처럼 먼 과거의 연도를 고를 때 맞다.
	 * - `"calendar"`: 날짜 칸 하나 + 월 달력 팝오버. 일정처럼 가까운 날을 요일과 함께 볼 때 맞다.
	 */
	variant?: DatePickerVariant;
	/** `variant="calendar"` 에서 값이 없을 때 칸에 보일 문구 (기본값: "날짜 선택") */
	placeholder?: string;
	/**
	 * 고를 수 있는 가장 이른 날 - `"YYYY-MM-DD"` (MonthPicker 는 `"YYYY-MM"`) 또는 `"today"`.
	 * 연 목록도 이 해부터 시작한다 (없으면 1950)
	 */
	min?: string;
	/**
	 * 고를 수 있는 가장 늦은 날 - `"YYYY-MM-DD"` (MonthPicker 는 `"YYYY-MM"`) 또는 `"today"`.
	 * 연 목록도 이 해에서 끝난다 (없으면 현재 연도 + 10)
	 */
	max?: string;
	/**
	 * 날마다 막을지 정한다 - `"YYYY-MM-DD"` 를 받아 true 면 고를 수 없다 (휴무일 · 마감일 등).
	 * `min` · `max` 와 함께 걸린다. MonthPicker 에는 없다.
	 * 월 목록을 만들 때 한 달의 날마다 부르므로 안정된 참조(`useCallback` · 모듈 함수)로 넘긴다 -
	 * 인라인 함수면 렌더마다 목록을 다시 계산한다
	 */
	isDateDisabled?: (date: string) => boolean;
	/** 비활성화 여부 */
	disabled?: boolean;
	/**
	 * 필수 입력 여부. `Field` 안에서는 `Field` 의 `required` 가 이긴다.
	 * `role="group"` 에는 `aria-required` 를 붙일 수 없어 안쪽 컨트롤마다 내려보낸다.
	 */
	required?: boolean;
	/** 데이트 피커가 컨테이너의 전체 너비를 차지할지 여부 */
	fullWidth?: boolean;
	/**
	 * 칸 크기 (기본값: "md"). Dropdown · TextField · Button 과 같은 높이 단계라 한 줄에 두면 맞는다
	 * - sm · md 40px, lg 48px (좁은 화면은 한 단계 위).
	 */
	size?: DropdownSize;
	/**
	 * 값이 있을 때 지우기(×) 버튼을 둔다 - 누르면 `onValueChange("")` (#965). 조회 조건처럼
	 * "값 없음 = 조건 없음" 인 칸에 쓴다. 필수 칸에는 두지 않는다. 달력형은 칸에서 Delete · Backspace 로도 지운다
	 */
	clearable?: boolean;
	/** 지우기 버튼 이름 (기본값: 로케일 `datePicker.clear`) */
	clearLabel?: string;
	/** 연도 select의 라벨/플레이스홀더 */
	yearLabel?: string;
	/** 월 select의 라벨/플레이스홀더 */
	monthLabel?: string;
	/** 일 select의 라벨/플레이스홀더 */
	dayLabel?: string;
}

export type DatePickerProps = DatePickerBaseProps & {
	/** 값이 바뀔 때 호출된다 - `YYYY-MM-DD` */
	onValueChange?: (value: string) => void;
};

/** 구현이 받는 props - `mode` 는 `MonthPicker` 만 쓰는 내부 값이라 공개 타입에 없다 */
type DateFieldsProps = DatePickerProps & { mode?: DatePickerMode };

/** 숫자를 두 자리 문자열로 보정한다. */
const pad = (n: number) => String(n).padStart(2, "0");

/** 해당 연/월의 일 수를 구한다. */
const getDaysInMonth = (year: number, month: number) => new Date(year, month, 0).getDate();

/** start~end 범위의 숫자 배열을 생성한다. */
const range = (start: number, end: number) =>
	Array.from({ length: end - start + 1 }, (_, i) => start + i);

/**
 * 연/월/일 선택형 데이트 피커를 렌더링한다.
 * 내부적으로 DS Dropdown 3개를 조합해 드롭다운 UX 일관성을 유지한다.
 */
export const DatePicker = (props: DatePickerProps) => <DateFields {...props} />;

/** DatePicker · MonthPicker 의 공통 구현. `mode="year-month"` 면 연 · 월만 그린다 */
export const DateFields = (props: DateFieldsProps) => {
	const {
		label,
		value: valueProp,
		defaultValue = "",
		onValueChange: onValueChangeProp,
		mode = "year-month-day",
		variant = "dropdown",
		placeholder: placeholderProp,
		min: minProp,
		max: maxProp,
		isDateDisabled,
		disabled,
		required,
		fullWidth = true,
		size = "md",
		clearable = false,
		clearLabel: clearLabelProp,
		yearLabel: yearLabelProp,
		monthLabel: monthLabelProp,
		dayLabel: dayLabelProp,
	} = props;
	const t = useLocaleText();
	const localeName = useLocaleName();
	const yearLabel = yearLabelProp ?? t("datePicker.year");
	const monthLabel = monthLabelProp ?? t("datePicker.month");
	const dayLabel = dayLabelProp ?? t("datePicker.day");
	// Field 가 감싸면 Field 라벨이 그룹 이름이 된다.
	const field = useFieldControl();
	// role="group" 은 aria-required 를 받지 못한다(axe aria-allowed-attr) - 필수 여부는
	// 안쪽 컨트롤마다 내려보낸다. Field 가 감싸면 Field 가 출처다.
	const isRequired = field ? field.required || undefined : required || undefined;
	const clearLabel = clearLabelProp ?? t("datePicker.clear");
	// value 를 주지 않으면 내부 상태로 동작한다 (#1225)
	const isControlled = "value" in props;
	const [innerValue, setInnerValue] = React.useState(defaultValue);
	const value = isControlled ? valueProp : innerValue;
	const onValueChange = React.useCallback(
		(next: string) => {
			if (!isControlled) setInnerValue(next);
			onValueChangeProp?.(next);
		},
		[isControlled, onValueChangeProp],
	);
	// 값이 없을 때 고르는 중인 연 · 월. 연만 골라도 월 · 일을 01 로 채워 값을 확정하면, 일을 안 고르고
	// 넘어간 사용자의 값이 말없이 1월 1일로 저장된다 - 다 고를 때까지 여기 들고 있다가 그때 내보낸다.
	const [draft, setDraft] = React.useState({ year: 0, month: 0 });
	const resetDraft = React.useCallback(() => setDraft({ year: 0, month: 0 }), []);
	// 값이 바깥에서 채워지면 고르던 것은 버린다 - 나중에 값을 비웠을 때 지난 연 · 월이 되살아나지 않게
	if (value && (draft.year || draft.month)) setDraft({ year: 0, month: 0 });
	// 감싼 <form> 이 reset 되어도 버린다 - 값은 이미 "" 라 바뀐 게 없어 위 조건으로는 알 수 없고, 칸에만 연 · 월이 남아
	// 폼 값과 어긋났다. 소비자 상태로 리셋하는 경우는 알 수 없다 - 그때는 `key` 를 바꿔 다시 마운트한다 (COMPONENTS 문서)
	const rootRef = React.useRef<HTMLDivElement>(null);
	// 비제어형이면 값도 초기값으로 돌린다 - 제어형은 소비자 상태가 출처라 건드리지 않는다
	useFormReset(rootRef, () => {
		resetDraft();
		if (!isControlled) setInnerValue(defaultValue);
	});
	// 값이 있거나 고르는 중일 때만 - 비활성 칸은 지울 수 없다
	const onClear =
		clearable && (value || draft.year) && !disabled
			? () => {
					resetDraft();
					// 고르는 중이면 값은 이미 비어 있다 - 같은 "" 를 또 내보내면 소비자 쪽 dirty · 요청이 한 번 더 돈다
					if (value) onValueChange("");
				}
			: undefined;
	const groupId = React.useId();
	const constraintId = React.useId();

	// today 값을 마운트 시점에 한 번만 계산
	const { todayYear, todayMonth, todayDay } = React.useMemo(() => {
		const now = new Date();
		return {
			todayYear: now.getFullYear(),
			todayMonth: now.getMonth() + 1,
			todayDay: now.getDate(),
		};
	}, []);

	// value 파싱 (NaN → 0으로 통일). 값이 없으면 고르는 중인 연 · 월을 보인다
	const parsed = React.useMemo(() => {
		if (!value) return { year: draft.year, month: draft.month, day: 0 };
		const [y, m, d] = value.split("-").map(Number);
		return {
			year: y || 0,
			month: m || 0,
			day: d || 0,
		};
	}, [value, draft]);

	// 범위 - 월까지만 주면(`"YYYY-MM"`) 일은 0. 아래 계산이 하한은 1일, 상한은 그 달 말일로 읽는다.
	const { lo, hi } = React.useMemo(() => {
		const today = { year: todayYear, month: todayMonth, day: todayDay };
		return { lo: parseBound(minProp, today), hi: parseBound(maxProp, today) };
	}, [minProp, maxProp, todayYear, todayMonth, todayDay]);
	// 스크린리더 안내 - 상한이 오늘이면 "오늘까지", 아니면 날짜를 그대로 읽는다
	const intlLocale = localeName === "en" ? "en-US" : "ko-KR";
	// Intl 포매터는 만드는 비용이 커 범위 · 로케일이 바뀔 때만 다시 만든다
	const { minLabel, maxLabel } = React.useMemo(
		() => ({
			minLabel: lo ? boundLabel(lo, intlLocale) : undefined,
			maxLabel: hi ? boundLabel(hi, intlLocale) : undefined,
		}),
		[lo, hi, intlLocale],
	);
	const untilToday = maxProp === "today";

	const { year, month, day } = parsed;

	// ── 범위 계산 ────────────────────────────────────────────────────────

	// 연 목록은 하한·상한이 있으면 그 해까지, 없으면 1950 ~ 현재 연도 + 10
	const minYear = lo?.year ?? 1950;
	const maxYear = hi?.year ?? todayYear + 10;

	const minMonth = lo && year === lo.year ? Math.min(12, Math.max(1, lo.month)) : 1;

	const maxMonth = hi && year === hi.year ? Math.min(12, Math.max(1, hi.month || 12)) : 12;

	/**
	 * 주어진 연·월에서 고를 수 있는 일의 범위. **목록과 emit 이 같은 계산을 써야 한다** -
	 * 목록만 좁히면 연·월을 바꿀 때 예전 일이 그대로 emit 되어, 소비자 상태에는 범위 밖 날짜가
	 * 들어가고 화면의 일 Dropdown 은 그 값을 목록에서 못 찾아 빈 칸으로 보인다.
	 */
	const dayBoundsFor = React.useCallback(
		(yy: number, mm: number) => {
			if (!yy || !mm) return { min: 1, max: 31 };
			const daysInMonth = getDaysInMonth(yy, mm);
			const first =
				lo && lo.month > 0 && yy === lo.year && mm === lo.month
					? Math.min(daysInMonth, Math.max(1, lo.day))
					: 1;
			const last =
				hi && yy === hi.year && mm === hi.month
					? Math.min(daysInMonth, hi.day || daysInMonth)
					: daysInMonth;
			// `first > last` 는 두 제약의 교집합이 빈 경우다 - `min="2026-09-20"` 과
			// `max="today"`(오늘 2026-09-15) 를 함께 주면 그렇게 된다.
			// `Math.max` 로 넓히면 **미래 날짜가 선택 가능해진다** - 이 컴포넌트가 막으려는
			// 바로 그 값이다. 좁은 쪽(last)을 그대로 두어 일 목록이 비고, emit 은 last 를 넘지 않는다.
			return { min: first, max: last };
		},
		[lo, hi],
	);
	/** 그 연·월에 고를 수 있는 날 - 범위 안이면서 `isDateDisabled` 가 막지 않은 날 */
	const daysFor = React.useCallback(
		(yy: number, mm: number) => {
			const bounds = dayBoundsFor(yy, mm);
			if (bounds.max < bounds.min) return [];
			const days = range(bounds.min, bounds.max);
			return isDateDisabled
				? days.filter((d) => !isDateDisabled(`${yy}-${pad(mm)}-${pad(d)}`))
				: days;
		},
		[dayBoundsFor, isDateDisabled],
	);

	/** 그 달이 고를 날을 하나라도 가졌는지. year-month 모드는 날을 고르지 않아 `isDateDisabled` 를 보지 않는다 */
	const monthSelectable = React.useCallback(
		(yy: number, mm: number) => {
			if (mode === "year-month") {
				const bounds = dayBoundsFor(yy, mm);
				return bounds.max >= bounds.min;
			}
			return daysFor(yy, mm).length > 0;
		},
		[mode, dayBoundsFor, daysFor],
	);

	// ── DropdownOption[] 변환 ──────────────────────────────────────────────

	// 하한은 연 목록도 좁힌다. 월·일만 좁히면 하한보다 이전 **연도**가 그대로 남아
	// (min="2020-01-01" 인데 1950 이 목록 첫 항목이었다) 그 해를 고르는 순간 제약이
	// 무의미해진다 - 월·일 제한은 `year === lo.year` 일 때만 걸리기 때문이다.
	const yearOptions = React.useMemo<DropdownOption[]>(
		() =>
			range(minYear, maxYear).map((y) => ({
				value: String(y),
				label: String(y),
			})),
		[minYear, maxYear],
	);

	// 그 달에 고를 수 있는 날이 하나도 없으면 월 목록에서도 뺀다. `minMonth`/`maxMonth` 는 일을
	// 보지 않으므로, `min="2026-09-20"` + `max="today"`(오늘 2026-09-15) 처럼 같은 달 안에서
	// 교집합이 비거나 `isDateDisabled` 가 그 달을 다 막은 경우를 잡지 못한다. 목록에만 남겨 두면
	// 골라도 아무 일이 없는 항목이 된다 - 이 파일이 세운 "목록과 emit 이 같은 계산을 쓴다" 원칙이 깨지는 자리다.
	const monthOptions = React.useMemo<DropdownOption[]>(
		() =>
			range(minMonth, maxMonth)
				.filter((m) => !year || monthSelectable(year, m))
				.map((m) => ({
					value: String(m),
					label: pad(m),
				})),
		[minMonth, maxMonth, monthSelectable, year],
	);

	/** 교집합이 비면 고를 수 있는 일이 없다 - 목록을 비워 그 상태를 화면에도 드러낸다. */
	const dayOptions = React.useMemo<DropdownOption[]>(
		() =>
			(year && month ? daysFor(year, month) : range(1, 31)).map((d) => ({
				value: String(d),
				label: pad(d),
			})),
		[year, month, daysFor],
	);

	// ── emit: 선택 값을 포맷팅해 onValueChange 로 전달 ─────────────────────────

	/**
	 * 마지막 관문. 목록을 아무리 좁혀도 **월 단위로 넘어가는 경로**가 남는다 -
	 * `min="2026-12-01"` + `max="today"`(오늘 2026-09-15) 처럼 교집합이 비면 월 목록에 12 가
	 * 남고, 그것을 고르면 `dayBoundsFor` 는 그 달의 일수만 보므로 미래 날짜가 그대로 나간다.
	 * 여기서 한 번 더 확인해 범위 밖이면 **아무것도 내보내지 않는다** - 잘못된 값을 소비자 상태에
	 * 넣는 것보다 낫고, 화면에는 빈 일 목록으로 충돌 상태가 드러난다.
	 */
	const withinRange = React.useCallback(
		(yy: number, mm: number, dd: number) => {
			const point = pointOf({ year: yy, month: mm, day: dd }, 1);
			if (lo && point < pointOf(lo, 1)) return false;
			if (hi && point > pointOf(hi, 31)) return false;
			return true;
		},
		[lo, hi],
	);

	const emit = React.useCallback(
		(yy: number, mm: number, dd?: number) => {
			if (mode === "year-month") {
				// 목록과 **같은 계산**을 쓴다. 대표일을 하나 골라 검사하면 목록에는 있는데 고르면
				// 아무 반응이 없는 달이 생긴다.
				if (!monthSelectable(yy, mm)) return;
				resetDraft();
				onValueChange(`${yy}-${pad(mm)}`);
				return;
			}
			const days = daysFor(yy, mm);
			const first = days[0];
			// 교집합이 비거나 모두 막혔으면 내보낼 날이 없다.
			if (first === undefined) return;
			// 연·월을 옮기면 예전 일이 그 달에 없거나 막혔을 수 있다 - 그 뒤의 가장 가까운 날, 없으면 마지막 날
			const want = dd ?? first;
			const safeDay = days.includes(want)
				? want
				: (days.find((d) => d > want) ?? days[days.length - 1] ?? first);
			if (!withinRange(yy, mm, safeDay)) return;
			resetDraft();
			onValueChange(`${yy}-${pad(mm)}-${pad(safeDay)}`);
		},
		[mode, onValueChange, monthSelectable, daysFor, withinRange, resetDraft],
	);

	// ── 핸들러: 연/월 변경 시 하위 값 자동 보정 ──────────────────────────

	const handleYearChange = React.useCallback(
		(raw: string | null) => {
			if (!raw) return;
			const newYear = Number(raw);
			let newMonth = month;
			const newMinMonth = lo && newYear === lo.year ? Math.max(1, lo.month) : 1;
			const newMaxMonth = hi && newYear === hi.year ? hi.month || 12 : 12;
			if (newMonth > 0 && newMonth < newMinMonth) newMonth = newMinMonth;
			if (newMonth > newMaxMonth) newMonth = newMaxMonth;

			// 아직 다 고르지 않았으면 연만 바꿔 들고 있는다 - 월 · 일을 대신 채워 값을 확정하지 않는다
			if (!value) {
				setDraft({ year: newYear, month: draft.month ? newMonth : 0 });
				return;
			}
			emit(newYear, newMonth || newMinMonth, day || undefined);
		},
		[value, draft.month, month, day, lo, hi, emit],
	);

	const handleMonthChange = React.useCallback(
		(raw: string | null) => {
			if (!raw || !year) return;
			// 고르는 중이면 연 · 월까지만 들고 있는다. 월까지 고르는 MonthPicker 는 여기서 다 골랐다
			if (!value && mode === "year-month-day") {
				setDraft({ year, month: Number(raw) });
				return;
			}
			emit(year, Number(raw), day || undefined);
		},
		[value, mode, year, day, emit],
	);

	const handleDayChange = React.useCallback(
		(raw: string | null) => {
			if (!raw || !year || !month) return;
			emit(year, month, Number(raw));
		},
		[year, month, emit],
	);

	// ── 렌더링 ───────────────────────────────────────────────────────────

	const rootClassName = cn("date_picker", `date_picker_size_${size}`, {
		date_picker_full_width: fullWidth,
		date_picker_disabled: disabled,
	});

	const constraintParts: string[] = [];
	// 범위 안내 문구는 prop 이 아니라 LocaleProvider `messages` 로 바꾼다 (min · max · today 가 같은 길)
	if (minLabel) constraintParts.push(t("datePicker.minDateSr").replace("{date}", minLabel));
	if (untilToday) constraintParts.push(t("datePicker.rangeUntilTodaySr"));
	else if (maxLabel) constraintParts.push(t("datePicker.maxDateSr").replace("{date}", maxLabel));
	const constraintDesc = constraintParts.join(". ");

	if (variant === "calendar" && mode === "year-month-day") {
		return (
			<CalendarField
				rootClassName={rootClassName}
				label={label}
				labelId={field?.labelId ?? (label ? groupId : undefined)}
				describedBy={
					[field?.describedBy, constraintDesc ? constraintId : undefined]
						.filter(Boolean)
						.join(" ") || undefined
				}
				invalid={field?.invalid}
				inputId={field?.inputId}
				groupId={groupId}
				constraintId={constraintId}
				constraintDesc={constraintDesc}
				disabled={disabled}
				selected={year && month && day ? { year, month, day } : null}
				today={{ year: todayYear, month: todayMonth, day: todayDay }}
				// 범위(min · max)와 막는 날(isDateDisabled)을 따로 넘긴다 - 하나로 합치면 달력이 "지난 날" 과
				// "주말이라 막힌 날" 을 같은 회색으로 그려 왜 못 누르는지 구분되지 않았다
				isDateDisabled={isDateDisabled}
				minDate={(() => {
					const month = lo && minYear === lo.year ? Math.max(1, lo.month) : 1;
					const day = lo && minYear === lo.year && lo.month === month ? Math.max(1, lo.day) : 1;
					return { year: minYear, month, day };
				})()}
				maxDate={(() => {
					const month = hi && maxYear === hi.year ? hi.month || 12 : 12;
					const last = getDaysInMonth(maxYear, month);
					const day =
						hi && maxYear === hi.year && hi.month === month && hi.day
							? Math.min(last, hi.day)
							: last;
					return { year: maxYear, month, day };
				})()}
				intlLocale={intlLocale}
				placeholder={placeholderProp ?? t("datePicker.placeholder")}
				dialogLabel={label ?? t("datePicker.calendar")}
				prevLabel={t("datePicker.prevMonth")}
				nextLabel={t("datePicker.nextMonth")}
				onSelect={(d) => emit(d.year, d.month, d.day)}
				onClear={onClear}
				clearLabel={clearLabel}
			/>
		);
	}

	return (
		<div ref={rootRef} className={rootClassName}>
			{label && (
				<span className="date_picker_label" id={groupId}>
					{label}
				</span>
			)}
			{constraintDesc && (
				<span id={constraintId} className="date_picker_sr_only">
					{constraintDesc}
				</span>
			)}
			{/* biome-ignore lint/a11y/useSemanticElements: <fieldset> would conflict with parent label/legend conventions; role=group is the WAI-ARIA equivalent */}
			<div
				className="date_picker_fields"
				role="group"
				aria-labelledby={field?.labelId ?? (label ? groupId : undefined)}
				aria-describedby={
					[field?.describedBy, constraintDesc ? constraintId : undefined]
						.filter(Boolean)
						.join(" ") || undefined
				}
				aria-invalid={field?.invalid || undefined}
			>
				{/* 내부 Dropdown 들은 Field 의 `inputId` 를 물려받으면 안 된다 - 셋이 같은 id 가
				    되어 `<label for>` 가 전부 첫 번째 목록을 가리킨다(#629). 라벨·에러 연결은
				    바로 위 `role="group"` 이 이미 담당한다. */}
				<FieldControlBoundary>
					<Dropdown
						size={size}
						label={yearLabel}
						placeholder={yearLabel}
						options={yearOptions}
						value={year ? String(year) : null}
						onValueChange={handleYearChange}
						required={isRequired}
						disabled={disabled}
					/>

					<Dropdown
						size={size}
						label={monthLabel}
						placeholder={monthLabel}
						options={monthOptions}
						value={month ? String(month) : null}
						onValueChange={handleMonthChange}
						required={isRequired}
						disabled={disabled || !year}
					/>

					{mode === "year-month-day" && (
						<Dropdown
							size={size}
							label={dayLabel}
							placeholder={dayLabel}
							options={dayOptions}
							value={day ? String(day) : null}
							onValueChange={handleDayChange}
							required={isRequired}
							disabled={disabled || !month}
						/>
					)}
				</FieldControlBoundary>
				{/* 지울 값이 없어도 자리는 남긴다 - 값을 고를 때 버튼이 생기며 세 칸 폭이 줄고, 지우면 다시 늘었다 */}
				{clearable && !disabled && (
					<IconButton
						className={cn("date_picker_clear", { date_picker_clear_idle: !onClear })}
						size="sm"
						icon={<X size={iconSize.sm} />}
						aria-label={clearLabel}
						aria-hidden={!onClear || undefined}
						tabIndex={onClear ? undefined : -1}
						disabled={!onClear}
						onClick={(e) => {
							// 지우면 이 버튼이 숨어 포커스가 body 로 떨어진다 - 연도 칸으로 돌린다.
							// 버튼의 부모가 아니라 칸 묶음에서 찾는다 - IconButton 이 감싸는 요소가 있으면 부모가 묶음이 아니다
							const first = e.currentTarget
								.closest(".date_picker_fields")
								?.querySelector<HTMLButtonElement>('[role="combobox"]');
							onClear?.();
							first?.focus();
						}}
					/>
				)}
			</div>
		</div>
	);
};

interface CalendarFieldProps {
	rootClassName: string;
	label: string | undefined;
	labelId: string | undefined;
	describedBy: string | undefined;
	invalid: boolean | undefined;
	inputId: string | undefined;
	groupId: string;
	constraintId: string;
	constraintDesc: string;
	disabled: boolean | undefined;
	selected: CalendarDate | null;
	today: CalendarDate;
	/** 그 밖에 막는 날 (범위와 따로 - 달력이 다르게 그린다) */
	isDateDisabled: ((date: string) => boolean) | undefined;
	minDate: CalendarDate;
	maxDate: CalendarDate;
	intlLocale: string;
	placeholder: string;
	dialogLabel: string;
	prevLabel: string;
	nextLabel: string;
	onSelect: (date: CalendarDate) => void;
	/** 지우기 - 지울 값이 있을 때만 준다 */
	onClear: (() => void) | undefined;
	clearLabel: string;
}

/**
 * `variant="calendar"` - 날짜 칸 하나 + 월 달력 팝오버. 칸은 Dropdown 트리거와 같은 높이 · 테두리라
 * 옆에 TimePicker · Dropdown 을 나란히 둬도 줄이 맞는다.
 *
 * 칸에는 요일까지 보인다("2026년 10월 12일 (월)") - 일정은 "다음 주 화요일" 처럼 요일로 생각하는데,
 * 드롭다운 3개에서는 요일을 따로 계산해야 했다.
 */
const CalendarField = ({
	rootClassName,
	label,
	labelId,
	describedBy,
	invalid,
	inputId,
	groupId,
	constraintId,
	constraintDesc,
	disabled,
	selected,
	today,
	isDateDisabled,
	minDate,
	maxDate,
	intlLocale,
	placeholder,
	dialogLabel,
	prevLabel,
	nextLabel,
	onSelect,
	onClear,
	clearLabel,
}: CalendarFieldProps) => {
	const [open, setOpen] = React.useState(false);
	const valueId = React.useId();
	const valueText = React.useMemo(() => {
		if (!selected) return null;
		const date = new Date(selected.year, selected.month - 1, selected.day);
		// 달력 머리("2026년 11월") · 범위 안내와 같은 형식("2026년 11월 30일 (월)") - 예전에는 "2026. 11. 30. (월)" 로
		// 자리마다 달랐다. Intl 은 한국어 요일을 괄호 없이 붙여("… 30일 월") 요일만 따로 감싼다
		if (intlLocale.startsWith("ko")) {
			const day = new Intl.DateTimeFormat(intlLocale, {
				year: "numeric",
				month: "long",
				day: "numeric",
			}).format(date);
			const weekday = new Intl.DateTimeFormat(intlLocale, { weekday: "short" }).format(date);
			return `${day} (${weekday})`;
		}
		return new Intl.DateTimeFormat(intlLocale, {
			year: "numeric",
			month: "short",
			day: "numeric",
			weekday: "short",
		}).format(date);
	}, [selected, intlLocale]);

	return (
		<div className={cn(rootClassName, "date_picker_calendar")}>
			{label && (
				<span className="date_picker_label" id={groupId}>
					{label}
				</span>
			)}
			{constraintDesc && (
				<span id={constraintId} className="date_picker_sr_only">
					{constraintDesc}
				</span>
			)}
			<div className={cn("date_picker_field", onClear && "date_picker_field_clearable")}>
				<Popover
					open={open && !disabled}
					onOpenChange={setOpen}
					placement="bottom"
					aria-label={dialogLabel}
					className="date_picker_popover"
					trigger={
						<button
							type="button"
							// Field 의 `<label for>` 가 이 칸을 가리킨다 - 칸이 하나뿐이라 드롭다운 3개 때의
							// id 충돌(#629)이 없다.
							id={inputId}
							className="date_picker_trigger"
							disabled={disabled}
							// 이름 = 라벨 + 지금 값. 값만 읽히면 무엇의 날짜인지 모른다.
							aria-labelledby={[labelId, valueId].filter(Boolean).join(" ")}
							aria-describedby={describedBy}
							aria-invalid={invalid || undefined}
							onKeyDown={(e) => {
								// 수정 키와 함께면 브라우저 · 보조기술 단축키라 건드리지 않는다
								const modified = e.ctrlKey || e.metaKey || e.altKey;
								if (onClear && !modified && (e.key === "Delete" || e.key === "Backspace")) {
									e.preventDefault();
									onClear();
								}
							}}
						>
							<Calendar
								size={iconSize.md}
								aria-hidden="true"
								className="date_picker_trigger_icon"
							/>
							<span
								id={valueId}
								className={
									valueText ? "date_picker_trigger_value" : "date_picker_trigger_placeholder"
								}
							>
								{valueText ?? placeholder}
							</span>
						</button>
					}
					content={
						<DateCalendar
							value={selected ? toIso(selected) : null}
							today={toIso(today)}
							min={toIso(minDate)}
							max={toIso(maxDate)}
							isDateDisabled={isDateDisabled}
							prevMonthLabel={prevLabel}
							nextMonthLabel={nextLabel}
							onValueChange={(iso) => {
								onSelect(fromIso(iso));
								setOpen(false);
							}}
						/>
					}
				/>
				{onClear && (
					// 칸 안에 둘 수 없어(버튼 안 버튼) 칸 오른쪽에 겹친다. 지운 뒤 포커스는 칸으로 - 이 버튼은 사라진다
					<IconButton
						className="date_picker_clear"
						size="sm"
						icon={<X size={iconSize.sm} />}
						aria-label={clearLabel}
						onClick={(e) => {
							const trigger =
								e.currentTarget.parentElement?.querySelector<HTMLButtonElement>(
									".date_picker_trigger",
								);
							setOpen(false);
							onClear();
							trigger?.focus();
						}}
					/>
				)}
			</div>
		</div>
	);
};
