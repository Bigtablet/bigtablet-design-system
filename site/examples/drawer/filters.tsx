import { Button, Checkbox, Drawer } from "@bigtablet/design-system";
import { useState } from "react";

const STATUS = ["결제 완료", "환불", "취소"];

export default function Example() {
	const [open, setOpen] = useState(false);
	// 적용한 값은 Drawer 밖에 둔다 - 안에만 두면 닫힐 때 같이 사라져 다시 열면 처음 값으로 돌아간다
	const [applied, setApplied] = useState(["결제 완료"]);
	// 고르는 중인 값은 열 때 적용한 값으로 맞춘다 - 적용 없이 닫으면 버려진다
	const [draft, setDraft] = useState(applied);

	const toggle = (s: string) =>
		setDraft((d) => (d.includes(s) ? d.filter((x) => x !== s) : [...d, s]));

	return (
		<>
			<Button
				variant="outline"
				onClick={() => {
					setDraft(applied);
					setOpen(true);
				}}
			>
				필터{applied.length > 0 && ` ${applied.length}`}
			</Button>
			<Drawer
				open={open}
				onClose={() => setOpen(false)}
				title="필터"
				footer={
					<>
						<Button variant="outline" onClick={() => setDraft([])}>
							초기화
						</Button>
						<Button
							onClick={() => {
								setApplied(draft);
								setOpen(false);
							}}
						>
							적용
						</Button>
					</>
				}
			>
				<div style={{ display: "grid", gap: 12 }}>
					{STATUS.map((s) => (
						<Checkbox key={s} label={s} checked={draft.includes(s)} onChange={() => toggle(s)} />
					))}
				</div>
			</Drawer>
		</>
	);
}
