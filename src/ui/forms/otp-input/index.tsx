"use client";

import * as React from "react";
import { renderSentences } from "../../../text";
import { cn, useFormReset } from "../../../utils";
import { useLocaleText } from "../../system/locale-provider";
import { useFieldControl } from "../field";
import "./style.scss";

export interface OtpInputProps {
	/** OTP 자릿수 (기본값: 6) */
	length?: 4 | 6;
	/** 제어형 값. 주지 않으면 내부 상태로 동작한다 */
	value?: string;
	/** 비제어형 초기 값. 감싼 `<form>` 이 reset 되면 이 값으로 돌아간다 */
	defaultValue?: string;
	/** 값 변경 콜백 (canonical) */
	onValueChange?: (value: string) => void;
	/** 에러 상태 */
	invalid?: boolean;
	/** 비활성화 */
	disabled?: boolean;
	/** 하단 도움말 텍스트 */
	supportingText?: string;
	/** 첫 번째 입력에 자동 포커스 */
	autoFocus?: boolean;
	/** 접근성 레이블 */
	"aria-label"?: string;
	/** 추가 className */
	className?: string;
}

/**
 * OTP 입력 컴포넌트를 렌더링한다.
 * 각 자리를 개별 입력으로 분리하고, 자동 포커스 이동·붙여넣기를 지원한다.
 * @param props OTP 입력 속성
 * @returns 렌더링된 OTP 입력 요소
 */
export const OtpInput = (props: OtpInputProps) => {
	const {
		length = 6,
		value: valueProp,
		defaultValue = "",
		onValueChange,
		invalid: error = false,
		disabled = false,
		supportingText,
		autoFocus = false,
		"aria-label": ariaLabelProp,
		className,
	} = props;
	const t = useLocaleText();
	// value 를 주지 않으면 내부 상태로 동작한다 - 예전에는 value 없이 쓰면 입력한 숫자가 칸에 남지 않았다 (#1225).
	// value={undefined} 는 지금처럼 "제어형 · 빈 값" 이다
	const isControlled = "value" in props;
	const [innerValue, setInnerValue] = React.useState(defaultValue);
	const value = (isControlled ? valueProp : innerValue) ?? "";
	const rootRef = React.useRef<HTMLDivElement>(null);
	useFormReset(rootRef, () => {
		if (!isControlled) setInnerValue(defaultValue);
	});
	const ariaLabel = ariaLabelProp ?? t("otpInput.label");
	const inputsRef = React.useRef<(HTMLInputElement | null)[]>([]);
	// typing 직후 next box로 이동할 때 onFocus의 redirect 로직 잠시 비활성
	const isTypingRef = React.useRef(false);
	/** isTypingRef 를 되돌리는 타이머. 겹치면 앞의 것을 지우고, unmount 때도 지운다. */
	const typingTimerRef = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

	React.useEffect(() => {
		if (autoFocus) inputsRef.current[0]?.focus();
	}, [autoFocus]);

	const toDigits = (v: string) => {
		const chars = v.split("").slice(0, length);
		while (chars.length < length) chars.push("");
		return chars;
	};
	// 칸 자리를 기억한다 - 값은 빈칸을 담지 못하는 문자열이라, 가운데 칸을 지우면 join 에서 뒤 숫자가
	// 당겨졌다("123456" 3번째 칸 → "12456" 이 "12456_" 로 다시 그려짐, #985). 내보내는 값은 그대로 join 이고,
	// 부모 값이 이 칸들의 join 과 같으면 칸 배치를 유지한다. 다르면(외부에서 바꿈) 값에서 다시 만든다
	// draft 는 이 컴포넌트가 내보낸 값과 짝이다. 부모 값이 그 밖의 값으로 한 번이라도 바뀌면 버린다 - 우연히
	// 같은 문자열이 다시 들어와도(초기화 뒤 재주입) 예전 칸 배치가 남지 않게
	const [draft, setDraft] = React.useState<{ digits: string[]; emitted: string } | null>(null);
	const [prevValue, setPrevValue] = React.useState(value);
	if (value !== prevValue) {
		setPrevValue(value);
		if (draft && value !== draft.emitted) setDraft(null);
	}
	const digits =
		draft && draft.digits.length === length && value === draft.emitted
			? draft.digits
			: toDigits(value);

	// Tab 순서에는 한 칸만 둔다(roving tabindex). 모든 칸이 탭 가능하면 빈 상태에서 Tab 이
	// 다음 칸으로 갔다가 handleFocus redirect 로 첫 빈 칸에 되돌아와 그룹을 빠져나가지 못한다
	// (WCAG 2.1.2). 칸 사이 이동은 화살표·입력이 맡는다.
	const firstEmpty = digits.indexOf("");
	const tabStop = firstEmpty === -1 ? length - 1 : firstEmpty;

	const focusInput = (index: number) => {
		inputsRef.current[index]?.focus();
	};

	const updateValue = (newDigits: string[]) => {
		const emitted = newDigits.join("");
		setDraft({ digits: newDigits, emitted });
		if (!isControlled) setInnerValue(emitted);
		onValueChange?.(emitted);
	};

	/** 한 칸에 숫자를 넣고 다음 칸으로 간다 */
	const typeDigit = (index: number, digit: string) => {
		const newDigits = [...digits];
		newDigits[index] = digit;
		updateValue(newDigits);
		if (index < length - 1) {
			// typing 후 next 칸 이동 - onFocus의 redirect 로직 잠시 비활성
			isTypingRef.current = true;
			focusInput(index + 1);
			// 부모의 controlled value 업데이트 + onFocus 사이클 완료 후 해제
			clearTimeout(typingTimerRef.current);
			typingTimerRef.current = setTimeout(() => {
				isTypingRef.current = false;
			}, 50);
		}
	};

	const handleChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
		const nextDigit = e.target.value;

		// SMS/키체인 자동입력(autocomplete="one-time-code")은 첫 박스의 onChange 로 전체 코드가
		// 한 번에 들어온다. 단일 숫자 정규식에 걸려 무시되지 않도록 handlePaste 처럼 각 자리에 분배.
		// index 0 에서만 처리 - 분배가 항상 0번부터 채우므로, 다른 박스에서 멀티문자 change 가
		// 발생해도(브라우저별 자동완성 차이 등) 기존 자릿수를 밀지 않도록 트리거 위치를 명시 가드.
		if (index === 0 && nextDigit.length > 1) {
			const filled = nextDigit.replace(/\D/g, "").slice(0, length);
			if (!filled) return;
			const newDigits = [...digits];
			newDigits.splice(0, filled.length, ...filled);
			updateValue(newDigits);
			focusInput(Math.min(filled.length, length - 1));
			return;
		}

		if (nextDigit && !/^\d$/.test(nextDigit)) return;

		if (nextDigit) typeDigit(index, nextDigit);
		else {
			const newDigits = [...digits];
			newDigits[index] = "";
			updateValue(newDigits);
		}
	};

	React.useEffect(() => () => clearTimeout(typingTimerRef.current), []);

	const handleFocus = (index: number) => {
		// typing 자동 이동 중엔 redirect 안 함
		if (isTypingRef.current) return;
		if (firstEmpty !== -1 && firstEmpty < index) {
			focusInput(firstEmpty);
		}
	};

	const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
		// 이미 찬 칸에 숫자를 치면 덮어쓴다 - maxLength 1 이라 그대로 두면 입력이 막혔다 (#985)
		if (/^\d$/.test(e.key) && digits[index] && !e.ctrlKey && !e.metaKey && !e.altKey) {
			e.preventDefault();
			typeDigit(index, e.key);
			return;
		}
		if (e.key === "Backspace") {
			if (digits[index]) {
				const newDigits = [...digits];
				newDigits[index] = "";
				updateValue(newDigits);
			} else if (index > 0) {
				focusInput(index - 1);
				const newDigits = [...digits];
				newDigits[index - 1] = "";
				updateValue(newDigits);
			}
			e.preventDefault();
		}

		if (e.key === "ArrowLeft" && index > 0) {
			focusInput(index - 1);
			e.preventDefault();
		}
		if (e.key === "ArrowRight" && index < length - 1) {
			focusInput(index + 1);
			e.preventDefault();
		}
	};

	const handlePaste = (index: number, e: React.ClipboardEvent<HTMLInputElement>) => {
		e.preventDefault();
		const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
		if (!pasted) return;

		// 코드 전체는 어느 칸에 붙여넣어도 처음부터 채운다. 일부만 붙여넣으면 그 칸부터 채운다 -
		// 처음부터 덮으면 맞게 쳐 둔 앞자리가 바뀌었다 (4번째 칸에 "99" → 1 · 2번째가 99)
		const start = pasted.length >= length ? 0 : index;
		const fits = pasted.slice(0, length - start);
		const newDigits = [...digits];
		newDigits.splice(start, fits.length, ...fits);
		updateValue(newDigits);

		focusInput(Math.min(start + fits.length, length - 1));
	};

	const rootClassName = cn("otp_input", className);
	const supportingId = React.useId();
	// Field 가 감싸면 그 설명(supportingText/error)을 그룹이 가리킨다.
	const field = useFieldControl();

	return (
		// biome-ignore lint/a11y/useSemanticElements: <fieldset> would force border/legend styles; role=group is the WAI-ARIA equivalent for OTP grouping
		<div
			ref={rootRef}
			className={rootClassName}
			role="group"
			// Field 가 감싸면 그 라벨이 그룹 이름이 된다. 밖에서는 aria-label.
			aria-labelledby={field?.labelId}
			aria-label={field?.labelId ? undefined : ariaLabel}
		>
			<div className="otp_input_boxes">
				{digits.map((digit, i) => (
					<input
						// biome-ignore lint/suspicious/noArrayIndexKey: OTP slots are position-bound; index is the stable identity
						key={i}
						ref={(el) => {
							inputsRef.current[i] = el;
						}}
						type="text"
						inputMode="numeric"
						pattern="\d*"
						maxLength={1}
						// SMS/키체인의 OTP 자동입력 - 첫 입력에만 지정 (paste 핸들러가 전 자리 분배)
						autoComplete={i === 0 ? "one-time-code" : "off"}
						value={digit}
						tabIndex={i === tabStop ? 0 : -1}
						onChange={(e) => handleChange(i, e)}
						onFocus={() => handleFocus(i)}
						onKeyDown={(e) => handleKeyDown(i, e)}
						onPaste={(e) => handlePaste(i, e)}
						disabled={disabled}
						aria-label={t("otpInput.digit", { index: i + 1 })}
						// invalid/supportingText 를 AT 에 전달 (시각 전용이던 문제 수정)
						aria-invalid={error || field?.invalid || undefined}
						// 자리마다 붙인다 - role="group" 은 aria-required 를 허용하지 않고(axe
						// aria-allowed-attr), 여섯 자리는 하나만 비어도 코드가 완성되지 않는다.
						aria-required={field?.required || undefined}
						aria-describedby={
							[field?.describedBy, supportingText ? supportingId : undefined]
								.filter(Boolean)
								.join(" ") || undefined
						}
						className={cn(
							"otp_input_box",
							(error || field?.invalid) && "otp_input_box_error",
							disabled && "otp_input_box_disabled",
						)}
					/>
				))}
			</div>
			{supportingText && (
				<span
					id={supportingId}
					className={cn("otp_input_supporting", error && "otp_input_supporting_error")}
				>
					{renderSentences(supportingText)}
				</span>
			)}
		</div>
	);
};
