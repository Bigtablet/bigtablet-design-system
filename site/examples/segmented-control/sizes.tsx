import { SegmentedControl } from "@bigtablet/design-system";

const items = [
	{ value: "day", label: "일" },
	{ value: "week", label: "주" },
	{ value: "month", label: "월" },
];

export default function Example() {
	return (
		<div style={{ display: "grid", gap: 12, justifyItems: "start" }}>
			{(["sm", "md", "lg"] as const).map((size) => (
				<SegmentedControl
					key={size}
					size={size}
					aria-label={`기간 ${size}`}
					items={items}
					defaultValue="week"
				/>
			))}
		</div>
	);
}
