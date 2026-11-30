"use client";

import type { LucideIcon, LucideProps } from "lucide-react";

export type { LucideIcon, LucideProps } from "lucide-react";

export interface IconProps extends Omit<LucideProps, "ref" | "dangerouslySetInnerHTML"> {
	/** lucide-react 아이콘 컴포넌트 */
	icon: LucideIcon;
	/** 크기(px). `iconSize` 토큰(xs 14 · sm 16 · md 18 · lg 20 · xl 32)으로 준다 - 기본값 24 는 lucide 기본이라 토큰에 없다 (기본값: 24) */
	size?: number | string;
	/** 선 색. 안 주면 글자색(`currentColor`)을 따른다 */
	color?: string;
	/** 선 굵기 (기본값: 2) */
	strokeWidth?: number | string;
}

/**
 * lucide-react 아이콘 wrapper.
 * aria-label이 없으면 aria-hidden을 자동 적용해 스크린리더 노이즈를 방지한다.
 *
 * @example
 * ```tsx
 * import { Icon } from "@bigtablet/design-system";
 * import { Search, X } from "lucide-react";
 *
 * <Icon icon={Search} size={20} />
 * <Icon icon={X} size={16} strokeWidth={2.5} aria-label="닫기" />
 * ```
 *
 * lucide-react 아이콘 전체 카탈로그: https://lucide.dev/icons/
 */
export const Icon = ({ icon: IconComponent, ...props }: IconProps) => {
	// aria-labelledby 로 이름을 준 아이콘도 숨기지 않는다 (#983)
	const hasLabel = !!props["aria-label"] || !!props["aria-labelledby"];
	return (
		<IconComponent
			aria-hidden={hasLabel ? undefined : true}
			focusable={hasLabel ? undefined : false}
			{...props}
		/>
	);
};
