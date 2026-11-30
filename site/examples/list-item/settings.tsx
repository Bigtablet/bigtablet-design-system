import { ListItem, Switch } from "@bigtablet/design-system";
import { Bell, Lock } from "lucide-react";
import { useId } from "react";

export default function Example() {
	const alarmId = useId();
	return (
		<div style={{ maxWidth: 480 }}>
			<ListItem
				leadingElement={<Bell size={20} />}
				// 글자를 눌러도 스위치가 켜지게 라벨로 잇는다 - 설정 목록은 줄 어디를 눌러도 바뀌길 기대한다
				label={<label htmlFor={alarmId}>알림</label>}
				supportingText="주문이 들어오면 알려 줍니다"
				trailingElement={<Switch id={alarmId} aria-label="알림" defaultChecked />}
			/>
			<ListItem
				leadingElement={<Lock size={20} />}
				label="비밀번호 변경"
				metadata="3개월 전"
				onClick={() => {}}
			/>
		</div>
	);
}
