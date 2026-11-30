"use client";

import { TriangleAlert } from "lucide-react";
import type * as React from "react";
import { renderSentences } from "../../../text";
import { cn, type SafeHTMLProps } from "../../../utils";
import { useLocaleText } from "../../system/locale-provider";
import "./style.scss";

export interface ErrorStateProps
	extends Omit<SafeHTMLProps<React.HTMLAttributes<HTMLDivElement>>, "title"> {
	/** 제목 (기본 "문제가 발생했습니다") */
	title?: React.ReactNode;
	/** 제목 요소 (기본값: "h3") - 페이지 제목 단계에 맞춘다 */
	headingAs?: "h2" | "h3" | "h4" | "h5" | "h6";
	/** 보조 설명 */
	description?: React.ReactNode;
	/**
	 * 아이콘/일러스트 (미지정 시 기본 경고 아이콘. `null` 로 숨김). lucide 아이콘은 `size` 에 맞는 원형
	 * 배지에 올라가고 크기가 고정된다(아이콘의 `size` prop 무시). 이미지·직접 그린 svg 는 그대로 렌더된다.
	 * **장식 전용** - `aria-hidden="true"` 래퍼로 접근성 트리에서 제외된다. 래퍼는 필수다: 기본 아이콘이
	 * 이름 없는 bare lucide svg 라서, 빼면 `role="alert"` 이 이름 없는 그래픽까지 읽는다.
	 * 포커스 가능한 요소는 `action` 을 쓸 것 (WCAG 4.1.2).
	 */
	icon?: React.ReactNode;
	/** 액션 영역 (재시도 버튼 등). `aria-hidden` 을 붙이지 않아 보조기기에 그대로 노출된다. */
	action?: React.ReactNode;
	/**
	 * 크기 (기본값: "lg") - `EmptyState` 와 같은 값.
	 * - `lg`: 화면 전체 - error boundary fallback. 넉넉한 패딩 + 높이 320 이상, 세로 가운데.
	 * - `md`: 카드 · 패널 안.
	 * - `sm`: 위젯 안 컴팩트 - 설명 글자도 한 단계 작다.
	 */
	size?: "sm" | "md" | "lg";
}

/**
 * 에러 상태 표시 - error boundary / 데이터 로드 실패 / 위젯 에러 fallback.
 * `EmptyState` 의 형제. `status-error` 토큰 사용 (하드코딩 없음).
 *
 * @example
 * ```tsx
 * // 페이지 전체 (error boundary)
 * <ErrorState
 *   title="페이지를 불러오지 못했습니다"
 *   description="잠시 후 다시 시도해 주세요."
 *   action={<Button onClick={retry}>다시 시도</Button>}
 * />
 *
 * // 위젯 인라인
 * <ErrorState size="sm" title="불러오기 실패" action={<Button size="sm" onClick={retry}>재시도</Button>} />
 * ```
 */
export const ErrorState = ({
	title: titleProp,
	description,
	icon,
	action,
	size = "lg",
	headingAs: HeadingTag = "h3",
	className,
	...props
}: ErrorStateProps) => {
	const t = useLocaleText();
	// `??` 가 아니라 undefined 검사다. `title` 은 ReactNode 라 `null` 이 유효한 값이고,
	// 렌더가 `{title && …}` 이라 `null` 은 "제목 숨김" 으로 쓰인다 (같은 컴포넌트의 `icon` 이
	// 그 용법을 공식 지원한다). `??` 로 두면 숨겨 뒀던 제목이 기본 문구로 되살아난다.
	const title = titleProp === undefined ? t("errorState.title") : titleProp;
	// icon === null → 숨김, undefined → 기본 아이콘
	const resolvedIcon = icon === null ? null : (icon ?? <TriangleAlert strokeWidth={1.5} />);

	return (
		<div
			className={cn("error_state", `error_state_size_${size}`, className)}
			role="alert"
			{...props}
		>
			{resolvedIcon && (
				<div className="error_state_icon" aria-hidden="true">
					{resolvedIcon}
				</div>
			)}
			{title && <HeadingTag className="error_state_title">{title}</HeadingTag>}
			{description && <p className="error_state_description">{renderSentences(description)}</p>}
			{action && <div className="error_state_action">{action}</div>}
		</div>
	);
};
