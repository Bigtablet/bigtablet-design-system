"use client";

import type * as React from "react";
import { renderSentences } from "../../../text";
import { cn, type SafeHTMLProps } from "../../../utils";
import "./style.scss";

export interface EmptyStateProps
	extends Omit<SafeHTMLProps<React.HTMLAttributes<HTMLDivElement>>, "title"> {
	/**
	 * 그림 영역 (아이콘/이미지 등) - `ErrorState` 와 같은 이름. lucide 아이콘은 `size` 에 맞는 원형 배지에 올라가고 크기가
	 * 고정된다(아이콘의 `size` prop 무시). 이미지·직접 그린 svg 는 그대로 렌더된다.
	 * **장식 전용** - `aria-hidden="true"` 래퍼로 접근성 트리에서 제외된다. 포커스 가능한 요소
	 * (버튼/링크 등)를 넣으면 포커스는 가는데 보조기기엔 없는 요소가 되므로(WCAG 4.1.2) `action` 을 쓸 것.
	 */
	icon?: React.ReactNode;
	/** 제목 */
	title?: React.ReactNode;
	/** 제목 요소 (기본값: "h3") - 페이지 제목 단계에 맞춘다 */
	headingAs?: "h2" | "h3" | "h4" | "h5" | "h6";
	/** 보조 설명 */
	description?: React.ReactNode;
	/** 액션 영역 (Button 등). `aria-hidden` 을 붙이지 않아 보조기기에 그대로 노출된다. */
	action?: React.ReactNode;
	/** 크기 (기본 "md") */
	size?: "sm" | "md" | "lg";
	/**
	 * 부모 높이를 채우고 내용을 세로 중앙에 둔다 (`flex: 1` + `justify-content: center`).
	 * 404 · 검색 결과 없음 · 빈 목록처럼 영역 한가운데 놓여야 하는 경우에 쓴다.
	 * **부모가 세로 flex 컨테이너여야 `flex: 1` 이 먹는다** - 아닌 경우 `height: 100%` 를 준 부모
	 * 안에 두거나 부모를 `display: flex; flex-direction: column` 으로 만들 것.
	 */
	fillHeight?: boolean;
}

/**
 * 빈 상태 표시 - 데이터 없음, 검색 결과 없음, 시작 가이드 등.
 *
 * @example
 * ```tsx
 * <EmptyState
 *   icon={<InboxIcon />}
 *   title="받은 메일이 없습니다"
 *   description="새 메일이 오면 여기 표시됩니다."
 *   action={<Button>새 메일 작성</Button>}
 * />
 * ```
 */
export const EmptyState = ({
	icon,
	title,
	headingAs: HeadingTag = "h3",
	description,
	action,
	size = "md",
	fillHeight,
	className,
	...props
}: EmptyStateProps) => {
	return (
		<div
			className={cn(
				"empty_state",
				`empty_state_size_${size}`,
				fillHeight && "empty_state_fill_height",
				className,
			)}
			{...props}
		>
			{icon && (
				<div className="empty_state_icon" aria-hidden="true">
					{icon}
				</div>
			)}
			{title && <HeadingTag className="empty_state_title">{title}</HeadingTag>}
			{description && <p className="empty_state_description">{renderSentences(description)}</p>}
			{action && <div className="empty_state_action">{action}</div>}
		</div>
	);
};
