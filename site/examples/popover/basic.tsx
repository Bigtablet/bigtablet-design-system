import { Button, Popover, TextField } from "@bigtablet/design-system";
import { useState } from "react";

export default function Example() {
	// 열림을 바깥에서 쥐어야 저장한 뒤 닫을 수 있다
	const [open, setOpen] = useState(false);
	const [memo, setMemo] = useState("");
	const [saved, setSaved] = useState<string[]>([]);
	return (
		<div style={{ display: "grid", gap: 8, justifyItems: "start" }}>
			<Popover
				aria-label="빠른 메모"
				open={open}
				onOpenChange={setOpen}
				trigger={<Button variant="outline">메모 추가</Button>}
				content={
					<form
						style={{ display: "grid", gap: 8, width: 240 }}
						onSubmit={(e) => {
							e.preventDefault();
							if (!memo.trim()) return;
							setSaved((s) => [...s, memo.trim()]);
							setMemo("");
							setOpen(false);
						}}
					>
						<TextField
							aria-label="메모"
							placeholder="메모를 적습니다"
							value={memo}
							onValueChange={setMemo}
						/>
						<Button size="sm" type="submit">
							저장
						</Button>
					</form>
				}
			/>
			{saved.length > 0 && (
				<span>
					메모 {saved.length}개: {saved.join(", ")}
				</span>
			)}
		</div>
	);
}
