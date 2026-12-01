import { CopyButton } from "@bigtablet/design-system";

export default function Example() {
	return (
		<div style={{ display: "flex", alignItems: "center", gap: 8 }}>
			{(["sm", "md", "lg"] as const).map((size) => (
				<CopyButton key={size} size={size} text="a8f3" iconOnly aria-label={`코드 복사 ${size}`} />
			))}
		</div>
	);
}
