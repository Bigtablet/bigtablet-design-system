"use client";

import * as React from "react";
import { cn, type SafeHTMLProps } from "../../../utils";
import { useFieldControl } from "../field";
import "./style.scss";

export interface CheckboxProps
	extends Omit<SafeHTMLProps<React.InputHTMLAttributes<HTMLInputElement>>, "size"> {
	/** 체크박스 옆에 표시할 라벨 */
	label?: React.ReactNode;
	/** 중간 선택(indeterminate) 상태 여부 */
	indeterminate?: boolean;
	/** 에러 상태 여부 */
	invalid?: boolean;
	/** 크기 (기본값: "md"). 상자 sm 20 · md 24 · lg 28px, 라벨 글자도 함께 바뀐다 */
	size?: "sm" | "md" | "lg";
	/** 입력 요소 참조 */
	ref?: React.Ref<HTMLInputElement>;
}

/**
 * 체크박스를 렌더링한다.
 * Figma DS 기준 3가지 타입(Unselected/Checked/Indeterminate)과 state layer overlay를 지원한다.
 * @param props 체크박스 속성
 * @returns 렌더링된 체크박스 UI
 */
export const Checkbox = ({
	label,
	indeterminate,
	invalid: error,
	size = "md",
	className,
	ref,
	...props
}: CheckboxProps) => {
	const inputRef = React.useRef<HTMLInputElement>(null);

	React.useImperativeHandle(
		ref as React.Ref<HTMLInputElement>,
		() => inputRef.current as HTMLInputElement,
	);

	// 클릭하면 브라우저가 indeterminate 를 지운다. prop 이 그대로 true 면(변경을 거부했거나 부모가 아직 같은 값)
	// 다시 세운다 - prop 이 안 바뀌면 리렌더가 없어 effect 만으로는 돌아오지 않았다 (#985)
	const indeterminateRef = React.useRef(indeterminate);
	React.useEffect(() => {
		indeterminateRef.current = indeterminate;
		if (!inputRef.current) return;
		inputRef.current.indeterminate = Boolean(indeterminate);
	}, [indeterminate]);
	const timerRef = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
	React.useEffect(() => () => clearTimeout(timerRef.current), []);
	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		props.onChange?.(e);
		// 부모의 리렌더 · 커밋이 끝난 뒤 최신 prop 으로 맞춘다
		clearTimeout(timerRef.current);
		timerRef.current = setTimeout(() => {
			if (inputRef.current) inputRef.current.indeterminate = Boolean(indeterminateRef.current);
		});
	};

	// Field 가 감싸면 id·설명·에러 상태를 그쪽에서 받는다. 밖에서는 undefined.
	const field = useFieldControl();

	const rootClassName = cn(
		"checkbox",
		`checkbox_size_${size}`,
		(error || field?.invalid) && "checkbox_error",
		props.disabled && "checkbox_disabled",
		className,
	);

	return (
		<label className={rootClassName}>
			{/* {...props} 를 먼저 펼쳐 소비자 값은 통과시키되 type/className/aria-invalid 는
			    컴포넌트가 항상 이기도록 뒤에 배치 (Switch 와 동일한 스프레드 순서).
			    error 는 시각 표시만으로는 AT 에 전달되지 않으므로 aria-invalid 로 노출 (WCAG 4.1.2) */}
			<input
				{...props}
				ref={inputRef}
				type="checkbox"
				onChange={handleChange}
				className="checkbox_input"
				id={field?.inputId ?? props.id}
				aria-describedby={field?.describedBy ?? props["aria-describedby"]}
				// Field 안에서는 Field 가 필수 여부를 소유하고, 밖에서는 소비자가 준 값이 남는다.
				aria-required={field ? field.required || undefined : props["aria-required"]}
				// Field 안에서는 Field 가 에러를 소유하고, 밖에서는 소비자가 준 값이 남는다.
				aria-invalid={error || (field ? field.invalid || undefined : props["aria-invalid"])}
			/>
			<span className="checkbox_state_layer" aria-hidden="true">
				<span className="checkbox_icon" />
			</span>
			{label ? <span className="checkbox_label">{label}</span> : null}
		</label>
	);
};
