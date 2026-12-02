import { CopyButton } from "@bigtablet/design-system";

export default function Example() {
	return (
		<div style={{ display: "flex", alignItems: "center", gap: 8 }}>
			{/* 긴 주소는 줄을 넘겨 감기게 - 안 그러면 좁은 화면에서 옆 버튼을 밀어낸다 */}
			<code style={{ minWidth: 0, overflowWrap: "anywhere" }}>
				https://bigtablet.com/invite/a8f3
			</code>
			<CopyButton text="https://bigtablet.com/invite/a8f3" />
			<CopyButton text="https://bigtablet.com/invite/a8f3" iconOnly aria-label="초대 링크 복사" />
		</div>
	);
}
