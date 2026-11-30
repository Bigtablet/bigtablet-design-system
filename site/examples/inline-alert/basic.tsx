import { Button, InlineAlert } from "@bigtablet/design-system";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";

export default function Example() {
	const [shown, setShown] = useState(true);
	const slotRef = useRef<HTMLDivElement>(null);

	// 누른 버튼이 사라지면 포커스가 페이지 처음으로 간다 - 닫으면 다시 보기, 다시 열면 닫기 버튼으로 옮긴다
	const toggle = (next: boolean) => {
		flushSync(() => setShown(next));
		slotRef.current?.querySelector("button")?.focus();
	};

	return (
		<div style={{ display: "grid", gap: 12 }}>
			<InlineAlert
				tone="warning"
				title="결제 수단 만료 예정"
				action={
					<Button size="sm" variant="outline">
						카드 바꾸기
					</Button>
				}
			>
				12월 31일에 카드가 만료됩니다.
			</InlineAlert>
			<div ref={slotRef} style={{ display: "grid" }}>
				{shown ? (
					<InlineAlert tone="info" onDismiss={() => toggle(false)}>
						대시보드 위젯 순서를 끌어서 바꿀 수 있습니다.
					</InlineAlert>
				) : (
					<Button
						size="sm"
						variant="text"
						style={{ justifySelf: "start" }}
						onClick={() => toggle(true)}
					>
						안내 다시 보기
					</Button>
				)}
			</div>
		</div>
	);
}
