import { Breadcrumb, Button } from "@bigtablet/design-system";
import { useState } from "react";

const TRAIL = ["홈", "주문", "A-1024"];

// 상위 단계를 누르면 그 단계까지로 줄어듭니다. 실제 앱에서는 href 로 이동합니다
export default function Example() {
	const [depth, setDepth] = useState(TRAIL.length);
	return (
		<div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
			<Breadcrumb
				items={TRAIL.slice(0, depth).map((label, i) =>
					i < depth - 1 ? { label, href: "#", onClick: () => setDepth(i + 1) } : { label },
				)}
			/>
			{/* 예제에서만 - 줄어든 경로를 처음 깊이로 되돌린다 */}
			{depth < TRAIL.length && (
				<Button size="sm" variant="text" onClick={() => setDepth(TRAIL.length)}>
					주문 상세로 돌아가기
				</Button>
			)}
		</div>
	);
}
