import { Button, Field, Modal, TextField } from "@bigtablet/design-system";
import { useState } from "react";

export default function Example() {
	const [open, setOpen] = useState(false);
	const [name, setName] = useState("");
	const close = () => setOpen(false);
	return (
		<>
			<Button variant="outline" onClick={() => setOpen(true)}>
				프로젝트 이름 바꾸기
			</Button>
			<Modal
				open={open}
				onClose={close}
				// 다 닫힌 뒤에 비운다 - 다시 열었을 때 지난 입력이 남지 않고, 닫히는 동안 글자가 사라지지도 않는다
				onExited={() => setName("")}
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
