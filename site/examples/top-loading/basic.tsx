import { Button, TopLoading } from "@bigtablet/design-system";
import { useState } from "react";

// 화면 맨 위에 붙는 진행 줄입니다. 페이지 이동 · 큰 저장에 씁니다
export default function Example() {
	// 불러오기가 겹칠 수 있다 - 먼저 끝난 쪽이 줄을 끄지 않게 진행 중인 건수를 센다
	const [pending, setPending] = useState(0);
	const [progress, setProgress] = useState<number>();

	const load = () => {
		setPending((n) => n + 1);
		setTimeout(() => setPending((n) => n - 1), 2000);
	};
	const upload = () => {
		setProgress(0);
		const timer = setInterval(() => {
			setProgress((p = 0) => {
				if (p >= 100) {
					clearInterval(timer);
					return undefined;
				}
				return p + 20;
			});
		}, 400);
	};

	return (
		<div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
			<TopLoading isLoading={pending > 0 || progress !== undefined} progress={progress} />
			<Button variant="outline" onClick={load}>
				2초 동안 불러오기
			</Button>
			<Button variant="outline" onClick={upload} disabled={progress !== undefined}>
				진행률로 올리기
			</Button>
			{/* 줄은 화면 맨 위에 그려진다 - 예제 칸 안에서도 진행 중인지 보이게 */}
			<span role="status">
				{progress !== undefined
					? `올리는 중 ${progress}%`
					: pending > 0
						? `불러오는 중 ${pending}건`
						: ""}
			</span>
		</div>
	);
}
