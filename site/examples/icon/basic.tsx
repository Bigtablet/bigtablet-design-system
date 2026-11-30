import { Icon, iconSize } from "@bigtablet/design-system";
import { Star } from "lucide-react";

const SIZES = ["xs", "sm", "md", "lg", "xl"] as const;

// 크기는 iconSize 토큰으로, 색은 글자색을 따릅니다 - size 를 안 주면 lucide 기본값 24 라 토큰과 어긋납니다
export default function Example() {
	return (
		<div style={{ display: "flex", alignItems: "flex-end", gap: 24 }}>
			{SIZES.map((s) => (
				<div key={s} style={{ display: "grid", justifyItems: "center", gap: 8 }}>
					<Icon icon={Star} size={iconSize[s]} />
					<span style={{ fontSize: 12 }}>
						{s} {iconSize[s]}
					</span>
				</div>
			))}
		</div>
	);
}
