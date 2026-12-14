"use client";

import type * as React from "react";
import { cn, type SafeHTMLProps } from "../../../utils";
import "./style.scss";

export type SkeletonVariant = "text" | "line" | "title" | "avatar" | "rect";

export interface SkeletonProps
	extends Omit<SafeHTMLProps<React.HTMLAttributes<HTMLDivElement>>, "children"> {
	/**
	 * 스켈레톤 모양 (기본값: "text").
	 * `line` 은 글자 한 줄 자리를 차지한다 - 실제 글자와 같은 타이포 상자 안에 두면 높이 · 기준선이 실제 줄과 같아
	 * 내용이 도착해도 화면이 밀리지 않는다. `text` 는 12px 막대뿐이라 줄보다 낮다.
	 */
	variant?: SkeletonVariant;
	/** CSS width 값 (예: "100%", 200, "16rem"). variant=avatar는 width=height로 사용 */
	width?: number | string;
	/** CSS height 값 */
	height?: number | string;
	/** border-radius 토큰 (sm/md/lg/full) 또는 임의 CSS 값 (예: "4px") */
	radius?: "sm" | "md" | "lg" | "full" | string;
}

const RADIUS_TOKENS = new Set(["sm", "md", "lg", "full"]);

/**
 * 로딩 상태를 표현하는 스켈레톤 플레이스홀더를 렌더링한다.
 * @param props 스켈레톤 속성
 * @returns 스켈레톤 요소
 */
export const Skeleton = ({
	variant = "text",
	width,
	height,
	radius,
	className,
	style,
	...props
}: SkeletonProps) => {
	// 토큰 이름은 클래스로, 그 밖의 값("4px" 등)은 그대로 border-radius 로 - 클래스로 붙이면 맞는 규칙이 없어 아무 효과가 없다
	const radiusToken = radius && RADIUS_TOKENS.has(radius) ? radius : undefined;
	const skeletonClassName = cn(
		"skeleton",
		`skeleton_variant_${variant}`,
		radiusToken && `skeleton_radius_${radiusToken}`,
		className,
	);

	const inlineStyle: React.CSSProperties = { ...style };
	if (radius && !radiusToken) inlineStyle.borderRadius = radius;

	if (width !== undefined) {
		inlineStyle.width = typeof width === "number" ? `${width}px` : width;
	}
	if (height !== undefined) {
		inlineStyle.height = typeof height === "number" ? `${height}px` : height;
	}
	if (variant === "avatar" && width !== undefined && height === undefined) {
		inlineStyle.height = inlineStyle.width;
	}

	return <div className={skeletonClassName} style={inlineStyle} aria-hidden="true" {...props} />;
};
