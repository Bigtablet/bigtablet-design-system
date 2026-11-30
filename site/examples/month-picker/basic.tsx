import { MonthPicker } from "@bigtablet/design-system";
import { useState } from "react";

export default function Example() {
	const [month, setMonth] = useState("");
	return (
		<div style={{ maxWidth: 320 }}>
			<MonthPicker
				label="정산 월"
				value={month}
				onValueChange={setMonth}
				// 정산이 시작된 달부터 - min 이 없으면 연 목록이 1950 년부터 나온다
				min="2020-01"
				max="today"
				clearable
			/>
		</div>
	);
}
