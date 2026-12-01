import { Button, Stepper } from "@bigtablet/design-system";
import { useRef, useState } from "react";

const steps = [
	{ id: "account", label: "계정" },
	{ id: "profile", label: "프로필" },
	{ id: "team", label: "팀 초대" },
	{ id: "confirm", label: "확인" },
];

export default function Example() {
	const [current, setCurrent] = useState(2);
	const prevRef = useRef<HTMLButtonElement>(null);
	const nextRef = useRef<HTMLButtonElement>(null);
	// 끝 단계에 닿으면 누른 버튼이 disabled 가 돼 포커스가 body 로 빠진다 - 반대쪽 버튼으로 먼저 옮긴다
	const go = (to: number) => {
		if (to === 0) nextRef.current?.focus();
		if (to === steps.length - 1) prevRef.current?.focus();
		setCurrent(to);
	};
	return (
		<div style={{ display: "grid", gap: 16 }}>
			<Stepper steps={steps} current={current} onStepClick={(index) => setCurrent(index)} />
			<div style={{ display: "flex", gap: 8 }}>
				<Button
					ref={prevRef}
					variant="outline"
					disabled={current === 0}
					onClick={() => go(current - 1)}
				>
					이전
				</Button>
				<Button
					ref={nextRef}
					disabled={current === steps.length - 1}
					onClick={() => go(current + 1)}
				>
					다음
				</Button>
			</div>
		</div>
	);
}
