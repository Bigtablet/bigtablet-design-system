"use client";

import type * as React from "react";
import { useEffect, useState } from "react";
import { cn, type SafeHTMLProps } from "../../../utils";
import { useLocaleText } from "../../system/locale-provider";
import "./style.scss";

export type ChipType = "basic" | "input" | "filter" | "static";
export type ChipSize = "sm" | "md" | "lg";
export type ChipTone = "neutral" | "accent" | "info" | "success" | "warning" | "error";

export interface ChipProps
	extends Omit<SafeHTMLProps<React.HTMLAttributes<HTMLDivElement>>, "onClick"> {
	/** 칩 유형 (기본값: "basic"). `static`은 비인터랙티브 라벨 (구 Tag 대체) */
	type?: ChipType;
	/** 칩 크기 (기본값: "lg"). sm=24px / md=28px / lg=32px */
	size?: ChipSize;
	/** 의미 색 (기본값: "neutral", type=`static`에서만 적용). 카테고리/상태 라벨 색 구분 */
	tone?: ChipTone;
	/** 라벨 텍스트 */
	label: string;
	/** 선택 상태 */
	selected?: boolean;
	/** 삭제 가능 여부 (input / static 타입에서 사용) */
	removable?: boolean;
	/** 비활성화 상태. `static` 은 컨트롤이 아닌 텍스트 라벨이라 라벨은 흐려지지 않고 remove 버튼만 흐려진다 */
	disabled?: boolean;
	/** 팝업 열림 상태 (filter 타입에서 aria-expanded로 사용) */
	open?: boolean;
	/** 왼쪽 아이콘 (static 타입에서 사용) */
	leadingIcon?: React.ReactNode;
	/** 칩 클릭 시 콜백 */
	onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
	/** 삭제 버튼 클릭 시 콜백 */
	onRemove?: () => void;
	/** 삭제 버튼 접근성 레이블 (기본값: "{label} 제거") - 칩이 여러 개일 때 대상 구분용 */
	removeLabel?: string;
}

const CheckIcon = () => (
	<svg
		viewBox="0 0 20 20"
		fill="none"
		stroke="currentColor"
		strokeWidth={2}
		strokeLinecap="round"
		strokeLinejoin="round"
		aria-hidden="true"
		focusable="false"
	>
		<polyline points="4 10 8 14 16 6" />
	</svg>
);

const CloseIcon = () => (
	<svg
		viewBox="0 0 20 20"
		fill="none"
		stroke="currentColor"
		strokeWidth={2}
		strokeLinecap="round"
		strokeLinejoin="round"
		aria-hidden="true"
		focusable="false"
	>
		<line x1="6" y1="6" x2="14" y2="14" />
		<line x1="14" y1="6" x2="6" y2="14" />
	</svg>
);

const ChevronDownIcon = () => (
	<svg
		viewBox="0 0 20 20"
		fill="none"
		stroke="currentColor"
		strokeWidth={2}
		strokeLinecap="round"
		strokeLinejoin="round"
		aria-hidden="true"
		focusable="false"
	>
		<polyline points="5 8 10 13 15 8" />
	</svg>
);

export const Chip = ({
	type = "basic",
	size = "lg",
	tone = "neutral",
	label,
	selected,
	removable,
	disabled,
	open,
	leadingIcon,
	onClick,
	onRemove,
	removeLabel,
	className,
	...props
}: ChipProps) => {
	const t = useLocaleText();
	const removeAriaLabel = removeLabel ?? t("chip.remove", { label: String(label) });
	const [iconHovered, setIconHovered] = useState(false);

	const isStatic = type === "static";
	const hasLeading = !isStatic && selected;
	const hasStaticLeading = isStatic && !!leadingIcon;
	const hasTrailingButton = (type === "input" || isStatic) && removable;
	const hasTrailingIcon = hasTrailingButton || type === "filter";

	// 체크 아이콘 위에서 선택을 풀면 아이콘이 빠지며 pointerleave 가 오지 않는다 - 그대로 두면 hover 표시가
	// 남아 칩 hover 배경이 사라졌다 (#983)
	const hasHoverIcon = hasLeading || type === "filter";
	useEffect(() => {
		if (!hasHoverIcon) setIconHovered(false);
	}, [hasHoverIcon]);

	const enterIcon = () => setIconHovered(true);
	const leaveIcon = () => setIconHovered(false);

	const chipClassName = cn(
		"chip",
		`chip_type_${type}`,
		// lg 는 기본 치수(.chip)라 따로 클래스를 두지 않는다
		size !== "lg" && `chip_size_${size}`,
		isStatic && `chip_tone_${tone}`,
		selected && "chip_selected",
		(hasLeading || hasStaticLeading) && "chip_has_leading",
		hasTrailingIcon && "chip_has_trailing",
		disabled && "chip_disabled",
		iconHovered && hasHoverIcon && "chip_icon_hovered",
		className,
	);

	// ─── Static: non-interactive label (no inner button) ────────────────────
	if (isStatic) {
		return (
			<span className={chipClassName} {...props}>
				<span className="chip_content">
					{hasStaticLeading && (
						<span className="chip_icon" aria-hidden="true">
							{leadingIcon}
						</span>
					)}
					<span className="chip_label">{label}</span>
				</span>
				{hasTrailingButton && (
					<button
						type="button"
						className="chip_trailing"
						disabled={disabled}
						onClick={onRemove}
						aria-label={removeAriaLabel}
					>
						<span className="chip_icon" aria-hidden="true">
							<CloseIcon />
						</span>
					</button>
				)}
			</span>
		);
	}

	return (
		<div className={chipClassName} {...props}>
			<button
				type="button"
				className="chip_content"
				disabled={disabled}
				onClick={onClick}
				// selected 는 시각(체크 아이콘)만으로는 AT 에 전달되지 않으므로 aria-pressed 로 노출.
				// 단 filter 타입은 aria-haspopup+aria-expanded(팝업 트리거)라 aria-pressed 와 공존
				// 시 AT 가 역할을 혼동하므로 제외한다.
				aria-pressed={type !== "filter" && selected !== undefined ? selected : undefined}
				{...(type === "filter"
					? { "aria-haspopup": "listbox" as const, "aria-expanded": !!open }
					: {})}
			>
				{hasLeading && (
					<span
						className="chip_icon"
						aria-hidden="true"
						onPointerEnter={enterIcon}
						onPointerLeave={leaveIcon}
					>
						<CheckIcon />
					</span>
				)}
				<span className="chip_label">{label}</span>
				{type === "filter" && (
					<span
						className="chip_icon"
						aria-hidden="true"
						onPointerEnter={enterIcon}
						onPointerLeave={leaveIcon}
					>
						<ChevronDownIcon />
					</span>
				)}
			</button>
			{hasTrailingButton && (
				<button
					type="button"
					className="chip_trailing"
					disabled={disabled}
					onClick={onRemove}
					aria-label={removeAriaLabel}
				>
					<span
						className="chip_icon"
						aria-hidden="true"
						onPointerEnter={enterIcon}
						onPointerLeave={leaveIcon}
					>
						<CloseIcon />
					</span>
				</button>
			)}
		</div>
	);
};
