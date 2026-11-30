"use client";

import { cn, type SafeHTMLProps } from "../../../utils";
import { useLocaleText } from "../../system/locale-provider";
import "./style.scss";

export interface LinearProgressProps extends SafeHTMLProps<React.HTMLAttributes<HTMLDivElement>> {
	/** 전체 단계 수 */
	totalSteps: number;
	/** 현재 단계 (0부터 totalSteps까지) */
	currentStep: number;
	/** 접근성 레이블 (스크린 리더용) */
	"aria-label": string;
}

/**
 * 선형 진행 표시기를 렌더링한다.
 * 진행 바 + 단계마다 점 하나(`totalSteps` 개). 점 `i`(1부터)는 `i <= currentStep` 이면 채워진다.
 * 출발점 자리는 비워 둔다 - 점이 `totalSteps + 1` 개면 "4단계" 가 점 5개로 보였다.
 * @param props 진행 표시기 속성
 * @returns 렌더링된 진행 표시기 요소
 */
export const LinearProgress = ({
	totalSteps,
	currentStep,
	className,
	...props
}: LinearProgressProps) => {
	const clampedStep = totalSteps > 0 ? Math.min(Math.max(currentStep, 0), totalSteps) : 0;
	const percent = totalSteps > 0 ? (clampedStep / totalSteps) * 100 : 0;
	const dotCount = totalSteps + 1;
	const t = useLocaleText();

	return (
		<div
			className={cn("linear_progress", className)}
			role="progressbar"
			// 범위를 벗어난 값을 그대로 노출하면 스크린리더가 "5 / 3" 처럼 읽는다. 막대와 같은
			// 클램프 값을 쓴다.
			aria-valuenow={clampedStep}
			aria-valuemin={0}
			aria-valuemax={totalSteps}
			// 숫자만 읽으면 "2" 다 - 몇 단계 중 몇 번째인지 말로 준다
			aria-valuetext={t("linearProgress.valueText", { current: clampedStep, total: totalSteps })}
			{...props}
		>
			<div className="linear_progress_track" />
			<div className="linear_progress_indicator" style={{ width: `${percent}%` }} />
			{Array.from({ length: dotCount }, (_, i) => (
				<span
					// biome-ignore lint/suspicious/noArrayIndexKey: 길이만 있는 고정 점 목록이라 순서가 바뀌지 않는다
					key={i}
					className={cn(
						"linear_progress_step",
						i === 0 && "linear_progress_step_start",
						i <= clampedStep && "linear_progress_step_done",
					)}
					aria-hidden="true"
				/>
			))}
		</div>
	);
};
