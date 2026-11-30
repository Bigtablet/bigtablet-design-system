"use client";

import type * as React from "react";
import { cn, type SafeHTMLProps } from "../../../utils";
import "./style.scss";

export type BadgeTone = "accent" | "neutral" | "info" | "success" | "warning" | "error";
export type BadgeShape = "dot" | "count" | "label";
export type BadgeSize = "sm" | "md" | "lg";
export type BadgeAppearance = "solid" | "soft";

export interface BadgeProps extends SafeHTMLProps<React.HTMLAttributes<HTMLSpanElement>> {
	/** 의미 색 (기본값: "accent") */
	tone?: BadgeTone;
	/** 모양 (기본값: "label"). dot=점만 / count=숫자 / label=텍스트 */
	shape?: BadgeShape;
	/**
	 * 사이즈 (기본값: "md"). 웹 기본.
	 * - sm: 컴팩트 (아이콘 위 알림 dot, 모바일)
	 * - md: 일반 웹 (admin/marketing)
	 * - lg: 강조 (Hero 위 배지, 카테고리)
	 */
	size?: BadgeSize;
	/**
	 * 시각 강도 (기본값: "solid").
	 * - `solid`: 진한 배경 + 흰 글자 - 알림 점 · 눈에 띄어야 하는 상태
	 * - `soft`: 옅은 배경 + 진한 글자 - 차분한 정보 라벨 (WCAG AA 통과). `neutral` 은 둘이 같다
	 */
	appearance?: BadgeAppearance;
	/** count shape 일 때 표시할 숫자. max를 넘으면 "max+", 0 이하이거나 없으면 배지를 그리지 않는다 */
	count?: number;
	/** count 최댓값 (기본 99) */
	max?: number;
}

/**
 * 작은 상태 표시. 카운트/dot/라벨 3가지 모양.
 *
 * @example
 * ```tsx
 * <Badge shape="dot" tone="error" />
 * <Badge shape="count" count={5} />
 * <Badge>New</Badge>
 * <Badge tone="success" appearance="soft">+5%</Badge>
 * ```
 */
export const Badge = ({
	tone = "accent",
	shape = "label",
	size = "md",
	appearance = "solid",
	count,
	max = 99,
	className,
	children,
	...props
}: BadgeProps) => {
	// 알림 0개에 "0" 을 띄우지 않는다 - 숫자가 없으면 배지 자체가 없다
	if (shape === "count" && !(count && count > 0)) return null;

	const content = (() => {
		if (shape === "dot") return null;
		if (shape === "count" && count !== undefined) {
			return count > max ? `${max}+` : String(count);
		}
		return children;
	})();

	return (
		<span
			className={cn(
				"badge",
				// 클래스명은 그대로 둔다 - 앱이 `.badge_variant_*` 로 덮어쓰고 있다 (notiiv brand.css)
				`badge_variant_${tone}`,
				`badge_shape_${shape}`,
				`badge_size_${size}`,
				`badge_appearance_${appearance}`,
				className,
			)}
			// dot · count 는 aria-label(ledby) 로 뜻을 준다("알림 128개" - "99+" 만으로는 무엇의 개수인지 모른다).
			// 역할 없는 span 에는 aria-label 을 달 수 없어(axe aria-prohibited-attr) 이미지로 읽힌다
			role={
				shape !== "label" && (props["aria-label"] || props["aria-labelledby"]) ? "img" : undefined
			}
			{...props}
		>
			{content}
		</span>
	);
};
