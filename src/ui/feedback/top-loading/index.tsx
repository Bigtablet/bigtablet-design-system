"use client";

import * as React from "react";
import { cn, type SafeHTMLProps, usePresence } from "../../../utils";
import { useLocaleText } from "../../system/locale-provider";
import "./style.scss";

export interface TopLoadingProps
	extends Omit<SafeHTMLProps<React.HTMLAttributes<HTMLDivElement>>, "color" | "children"> {
	/** 진행률 (0-100). undefined면 indeterminate 모드 */
	progress?: number;
	/** 로딩바 색상 (기본: primary) */
	color?: string;
	/** 로딩바 높이 (기본: 3px) */
	height?: number;
	/** 표시 여부. false 가 되면 줄을 끝까지 채운 뒤 사라진다 */
	isLoading?: boolean;
	/** 진행 줄의 접근성 이름 (기본값: 로케일 `topLoading.label`). HTML `aria-label` 로 줘도 된다 */
	ariaLabel?: string;
}

/**
 * 상단 로딩바를 렌더링한다.
 * 표시 여부와 진행률에 따라 determinate/indeterminate 상태를 구성한다.
 * 끝나면(`isLoading` false) 줄을 끝까지 채우고 흐려지며 사라진다 - 툭 사라지면 끝났는지 끊겼는지 모른다.
 * @param props 로딩바 속성
 * @returns 렌더링된 로딩바 요소 또는 null
 */
export const TopLoading = ({
	progress,
	color,
	height = 3,
	isLoading = true,
	ariaLabel: ariaLabelProp,
	"aria-label": ariaLabelAttr,
	className,
	style,
	...props
}: TopLoadingProps) => {
	const t = useLocaleText();
	const ariaLabel = ariaLabelProp ?? ariaLabelAttr ?? t("topLoading.label");
	const rootRef = React.useRef<HTMLDivElement>(null);
	const mounted = usePresence(isLoading, [rootRef]);
	if (!mounted) return null;

	const closing = !isLoading;
	const isIndeterminate = progress === undefined && !closing;
	// 0~100 으로 자른다 - 넘기면 aria-valuenow 와 폭이 범위를 넘었다 (#982)
	const value = closing
		? 100
		: isIndeterminate
			? undefined
			: Math.min(100, Math.max(0, progress ?? 0));

	return (
		<div
			ref={rootRef}
			className={cn("top_loading", className)}
			style={{ height, ...style }}
			role="progressbar"
			aria-valuemin={0}
			aria-valuemax={100}
			aria-valuenow={value}
			aria-label={ariaLabel}
			data-state={closing ? "closed" : "open"}
			{...props}
		>
			<div
				className={cn("top_loading_bar", isIndeterminate && "top_loading_indeterminate")}
				style={{
					width: isIndeterminate ? undefined : `${value}%`,
					backgroundColor: color,
				}}
			/>
		</div>
	);
};
