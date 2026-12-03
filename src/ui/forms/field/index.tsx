"use client";

import { Check } from "lucide-react";
import type * as React from "react";
import { createContext, useContext, useId } from "react";
import { cn, type SafeHTMLProps } from "../../../utils";
import { useFormField } from "../form";
import "./style.scss";

/**
 * `Field` 가 자식 입력에게 내리는 값.
 *
 * 입력이 직접 읽지 않고 {@link useFieldControl} 을 거친다 - `Field` 밖에서는 `undefined` 라,
 * 입력은 지금까지처럼 자기 id 와 자기 `supportingText` 로 동작한다.
 */
export interface FieldControl {
	/** 입력에 붙일 id. `Field` 의 `<label htmlFor>` 이 이 값을 가리킨다 */
	inputId: string;
	/**
	 * 라벨 요소의 id. `role="group"` 컨테이너(DatePicker·OtpInput·RadioGroup)는 `htmlFor` 로
	 * 연결되지 않으므로 이 값을 `aria-labelledby` 에 쓴다. 라벨이 없으면 undefined.
	 */
	labelId: string | undefined;
	/** supportingText·error 를 함께 가리키는 `aria-describedby` 값. 둘 다 없으면 undefined */
	describedBy: string | undefined;
	/** 에러 상태 - 입력은 `aria-invalid` 에 반영한다 */
	invalid: boolean;
	/** 필수 여부 - 입력은 `aria-required` 에 반영한다 */
	required: boolean;
	/**
	 * 검증 통과 상태 - 성공 모양을 가진 입력(`TextField`)은 테두리에 반영한다. 에러가 있으면 false.
	 * 선택 멤버다 - `FieldControl` 은 공개 타입이라, 직접 만들어 넘기던 코드가 타입 오류를 내지 않게 한다.
	 */
	success?: boolean;
}

const FieldContext = createContext<FieldControl | undefined>(undefined);

/**
 * 입력 컴포넌트가 감싸는 `Field` 를 인식하는 훅.
 *
 * `Field` 밖에서는 `undefined` 를 돌려주므로, 입력은 아래처럼 **자기 값을 기본으로 두고**
 * 필드가 있을 때만 양보하면 된다. 기존 동작이 바뀌지 않는다.
 *
 * ```tsx
 * const generatedId = useId();
 * const field = useFieldControl();
 * const inputId = id ?? field?.inputId ?? generatedId;
 * ```
 */
export function useFieldControl(): FieldControl | undefined {
	return useContext(FieldContext);
}

/**
 * 복합 컨트롤(`DatePicker`·`TimePicker`·`DateRangePicker`)이 **자기 내부** 컨트롤에게서
 * `Field` 연결을 끊는 경계.
 *
 * `Field` 는 컨트롤 하나를 전제로 `inputId` 를 서브트리 전체에 내린다. 내부에 `Dropdown` 을
 * 여럿 두는 복합 컨트롤에서는 그 하나가 여러 번 소비돼 **id 가 겹친다** - `<label for>` 는
 * 문서에서 첫 번째 id 를 잡으므로 종료일의 "년" 라벨이 시작일 목록을 연다(#629).
 *
 * 라벨·에러·필수 연결은 복합 컨트롤이 자기 `role="group"` 요소에서 이미 처리한다. 내부
 * 컨트롤은 각자 생성한 id 와 각자의 라벨로 돌아간다.
 */
export const FieldControlBoundary = ({ children }: { children: React.ReactNode }) => (
	<FieldContext.Provider value={undefined}>{children}</FieldContext.Provider>
);

export interface FieldProps
	extends Omit<SafeHTMLProps<React.HTMLAttributes<HTMLDivElement>>, "children"> {
	/** 필드 이름. `Form` 의 `errors[name]` 을 찾는 키이자 입력 id 의 접두사 */
	name: string;
	/** 라벨 텍스트. `Field` 가 소유하므로 자식 입력에는 `label` 을 주지 않는다 */
	label?: string;
	/**
	 * 라벨과 **같은 줄 오른쪽**에 놓는 조작 요소(토글·링크 버튼 등).
	 *
	 * `<label>` 안이 아니라 형제로 렌더된다 - 라벨 클릭이 입력 포커스로 가는 동작과
	 * 조작 요소 클릭이 겹치지 않아야 한다(`TextField` 의 `leadingIcon` 은 `aria-hidden`,
	 * `leadingAction` 은 아닌 것과 같은 구분).
	 */
	labelAction?: React.ReactNode;
	/** 필수 표시(*). 자식 입력에 `aria-required` 로도 전달된다 */
	required?: boolean;
	/** 입력 아래 도움말. 에러가 있으면 에러가 대신 보인다 */
	supportingText?: React.ReactNode;
	/**
	 * 에러 메시지. 지정하면 `Form` 의 `errors[name]` 보다 우선한다.
	 * 문자열이 아니어도 되지만 스크린리더가 읽으므로 텍스트를 권장한다.
	 */
	error?: React.ReactNode;
	/**
	 * 검증 통과 상태. 라벨의 필수 표시(*)가 체크로 바뀌고 라벨 · 도움말이 성공 색이 되며,
	 * 성공 모양을 가진 자식 입력(`TextField`)에도 전달된다. 에러가 있으면 무시된다.
	 *
	 * 도움말 문구는 바꾸지 않는다 - 통과했다고 문구를 짧은 것으로 바꾸면 줄 수가 달라져 아래 칸이 뛴다.
	 */
	success?: boolean;
	/**
	 * 도움말도 에러도 없을 때 문구 한 줄 자리를 비워 둔다. 입력하다 에러가 붙거나 일치 안내가 뜰 때 아래 칸이
	 * 밀리지 않는다. 두 줄 이상인 문구가 뜨면 그만큼은 늘어난다 - 한 줄 문구를 쓰는 칸에 켠다.
	 */
	reserveMessageLine?: boolean;
	/** 입력 하나 (`<TextField />`, `<Dropdown />` 등) */
	children: React.ReactNode;
}

/**
 * 라벨·필수 표시·도움말·에러와 그 접근성 연결을 소유하는 폼 필드 래퍼.
 *
 * 입력 11종은 label/supportingText/error 를 **서로 다르게** 갖고 있다 - 9종만 label 이 있고
 * error 는 5종뿐이라, 폼 화면은 입력 밖에 문구를 직접 그려 왔다. `Field` 가 그 자리를 가져가면
 * 어떤 입력을 넣어도 라벨 위치·간격·에러 문구·`aria-describedby` 가 같아진다.
 *
 * 입력의 기존 prop 은 그대로 살아 있다. `Field` 없이 쓰면 지금과 동일하게 동작한다.
 *
 * @example
 * ```tsx
 * <Field name="email" label="이메일" required supportingText="로그인 ID 로 사용됩니다">
 *   <TextField />
 * </Field>
 * ```
 */
export const Field = ({
	name,
	label,
	labelAction,
	required = false,
	supportingText: help,
	error: errorProp,
	success = false,
	reserveMessageLine = false,
	children,
	className,
	...props
}: FieldProps) => {
	const generatedId = useId();
	const inputId = `${name}-${generatedId}`;
	// prop 이 우선한다 - 화면이 지역 검증으로 덮어쓸 수 있어야 서버 에러가 남아 있지 않는다.
	const { error: formError, summarized } = useFormField(name, { label, inputId });
	const error = errorProp ?? formError;
	// Form 의 요약이 이 에러를 이미 알린다 - 필드에서 또 알리면 겹친다 (#993). 화면 지역 검증(error prop)은
	// 요약에 없으니 그대로 알린다
	const announce = !(summarized && errorProp === undefined);
	const labelId = label ? `${inputId}-label` : undefined;
	const helpId = help ? `${inputId}-help` : undefined;
	const errorId = error ? `${inputId}-error` : undefined;

	// 에러가 있으면 도움말 대신 에러를 보여준다. 둘을 동시에 띄우면 어느 쪽을 고쳐야 하는지
	// 흐려지고, 세로 간격이 필드마다 달라진다.
	const showHelp = !error && !!help;
	// 에러가 성공을 이긴다 - 둘 다 켜진 건 대개 검증 상태가 바뀌는 순간이고, 실패를 성공처럼 보이면
	// 잘못된 값을 그대로 제출하게 된다(`TextField` 의 `invalid` · `success` 와 같은 규칙).
	const isSuccess = success && !error;

	const control: FieldControl = {
		inputId,
		labelId,
		describedBy: [errorId, showHelp ? helpId : undefined].filter(Boolean).join(" ") || undefined,
		invalid: !!error,
		required,
		success: isSuccess,
	};

	const labelElement = label ? (
		<label id={labelId} htmlFor={inputId} className="field_label">
			{label}
			{/* 통과하면 필수 표시 자리를 체크가 대신한다 - 별표 옆에 체크를 더 붙이면 두 기호가 겹쳐 읽힌다.
			    색만으로는 통과를 알 수 없는 사용자가 있어(WCAG 1.4.1) 모양으로도 알린다. 별표와 같이 장식이다 */}
			{isSuccess ? (
				<span className="field_success_mark" aria-hidden="true">
					<Check strokeWidth={3} />
				</span>
			) : (
				required && (
					<span className="field_required" aria-hidden="true">
						*
					</span>
				)
			)}
		</label>
	) : null;

	return (
		<div
			className={cn("field", !!error && "field_error", isSuccess && "field_success", className)}
			{...props}
		>
			{labelAction ? (
				<div className="field_label_row">
					{labelElement}
					<span className="field_label_action">{labelAction}</span>
				</div>
			) : (
				labelElement
			)}

			<FieldContext.Provider value={control}>{children}</FieldContext.Provider>

			{showHelp && (
				<div id={helpId} className="field_help">
					{help}
				</div>
			)}
			{/* 제출 뒤 붙은 에러가 낭독되도록 role="alert" - 새로 삽입되는 노드라 aria-live 는 놓치는 보조기술이
			    있다 (#986). 알림에는 어느 필드인지 붙인다 - 포커스가 제출 버튼에 있으면 문구만으로는 알 수 없다.
			    필드 이름은 바깥(알림)에만 두고 문구 요소(errorId)는 그대로라, 입력의 aria-describedby 로 읽힐
			    때는 라벨이 두 번 나오지 않는다 */}
			{/* 빈 자리라 읽을 것이 없다 - 보조기기에서 뺀다 */}
			{reserveMessageLine && !showHelp && !error && (
				<div className="field_reserved" aria-hidden="true" />
			)}
			{error && (
				<div role={announce ? "alert" : undefined}>
					{announce && label && <span className="field_message_label">{label}: </span>}
					<div id={errorId} className="field_message">
						{error}
					</div>
				</div>
			)}
		</div>
	);
};
