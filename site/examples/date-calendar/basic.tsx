import { DateCalendar } from "@bigtablet/design-system";
import { useState } from "react";

export default function Example() {
	// 처음엔 고른 날이 없다 - 날을 누르면 아래 표시가 바뀐다
	const [value, setValue] = useState<string | null>(null);
	return (
		<div style={{ display: "grid", gap: 8, justifyItems: "start" }}>
			<DateCalendar value={value} onValueChange={setValue} />
			<span>선택: {value ?? "-"}</span>
		</div>
	);
}
