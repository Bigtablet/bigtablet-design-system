import { DateCalendar } from "@bigtablet/design-system";
import { useState } from "react";

// 값은 "2026-11-30" 으로 오가고, 화면에 보일 때는 달력 머리와 같은 형식으로 바꾼다
const show = (iso: string) => {
	// 시간대가 날짜를 하루 밀지 않게 정오로 읽는다
	return new Intl.DateTimeFormat("ko-KR", { dateStyle: "long" }).format(new Date(`${iso}T12:00`));
};

export default function Example() {
	// 처음엔 고른 날이 없다 - 날을 누르면 아래 표시가 바뀐다
	const [value, setValue] = useState<string | null>(null);
	return (
		<div style={{ display: "grid", gap: 8, justifyItems: "start" }}>
			<DateCalendar value={value} onValueChange={setValue} />
			<span>{value ? `고른 날: ${show(value)}` : "날짜를 고르세요"}</span>
		</div>
	);
}
