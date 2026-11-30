import { Button, Field, Modal, TextField } from "@bigtablet/design-system";
import { useState } from "react";

export default function Example() {
	const [open, setOpen] = useState(false);
	const [name, setName] = useState("");
	const close = () => setOpen(false);
	return (
		<>
			{/* 열 때 비운다 - 닫힐 때 비우면 퇴출 중 글자가 사라지고, 퇴출이 끝나기 전에 다시 열면 지난 입력이 남는다 */}
			<Button
				variant="outline"
				onClick={() => {
					setName("");
					setOpen(true);
				}}
			>
				프로젝트 이름 바꾸기
			</Button>
			<Modal
				open={open}
				onClose={close}
				title="프로젝트 이름"
				footer={
					<>
						<Button variant="text" onClick={close}>
							취소
						</Button>
						<Button disabled={!name.trim()} onClick={close}>
							저장
						</Button>
					</>
				}
			>
				<Field name="project" label="새 이름" required>
					<TextField value={name} onValueChange={setName} fullWidth />
				</Field>
			</Modal>
		</>
	);
}
