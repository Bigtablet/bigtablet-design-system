import { TextField } from "@bigtablet/design-system";
import { Search } from "lucide-react";
import { useState } from "react";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Example() {
	const [email, setEmail] = useState("hello@");
	// 입력 중에는 검사하지 않는다 - 칸을 벗어날 때 확인하고, 고치는 중에는 맞으면 바로 지운다
	const [checked, setChecked] = useState(true);
	const invalid = checked && !EMAIL.test(email);
	return (
		<div style={{ display: "grid", gap: 16, maxWidth: 360 }}>
			<TextField label="이름" placeholder="홍길동" />
			<TextField
				label="검색"
				placeholder="이름 · 이메일"
				leadingIcon={<Search size={16} />}
				clearable
			/>
			<TextField label="비밀번호" placeholder="8자 이상" type="password" showPasswordToggle />
			<TextField
				label="이메일"
				type="email"
				placeholder="name@company.com"
				value={email}
				onValueChange={(next) => {
					setEmail(next);
					if (EMAIL.test(next)) setChecked(false);
				}}
				onBlur={() => setChecked(true)}
				invalid={invalid}
				supportingText={invalid ? "이메일 형식이 아닙니다" : undefined}
			/>
		</div>
	);
}
