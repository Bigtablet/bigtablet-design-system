"use client";

import type * as React from "react";
import { cn, type SafeHTMLProps } from "../../../utils";
import { useLocaleText } from "../../system/locale-provider";
import "./style.scss";

export interface SpinnerProps
	extends Omit<SafeHTMLProps<React.HTMLAttributes<HTMLSpanElement>>, "children"> {
	/** 스피너 크기(px) - 옆 아이콘과 맞출 때는 `iconSize` 토큰을 준다. 기본 24 는 Icon 기본(lucide)과 같다 (기본값: 24) */
	size?: number;
	/** 무엇을 기다리는지 (기본값: 로케일 `spinner.label`). HTML `aria-label` 로 줘도 된다 */
	ariaLabel?: string;
}

/**
 * 스피너를 렌더링한다. 12개 bar 가 방사형으로 배치되어 페이드 인/아웃 으로 회전하는 효과.
 * Vercel/iOS 스타일 - 클래식 border-spin 보다 부드럽고 미니멀.
 * @param props 스피너 속성
 * @returns 렌더링된 스피너 요소
 */
export const Spinner = ({
	size = 24,
	ariaLabel: ariaLabelProp,
	"aria-label": ariaLabelAttr,
	className,
	style,
	...props
}: SpinnerProps) => {
	const t = useLocaleText();
	const ariaLabel = ariaLabelProp ?? ariaLabelAttr ?? t("spinner.label");
	return (
		<span
			className={cn("spinner", className)}
			style={{ width: size, height: size, ...style }}
			role="status"
			aria-label={ariaLabel}
			{...props}
		>
			{Array.from({ length: 12 }, (_, i) => (
				// biome-ignore lint/suspicious/noArrayIndexKey: static 12 bars, index is stable key
				<span key={i} className="spinner_bar" aria-hidden="true" />
			))}
		</span>
	);
};
