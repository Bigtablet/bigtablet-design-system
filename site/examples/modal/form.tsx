import { Button, Field, Form, Modal, TextField } from "@bigtablet/design-system";
import { useState } from "react";

export default function Example() {
	const [project, setProject] = useState("모바일 앱 개편");
	const [open, setOpen] = useState(false);
	const [name, setName] = useState("");
	const [error, setError] = useState<string>();
	const close = () => setOpen(false);
	return (
		<>
			{/* 열 때 지금 이름으로 채운다 - 닫힐 때 바꾸면 퇴출 중 글자가 바뀌고, 퇴출이 끝나기 전에 다시 열면 지난 입력이 남는다 */}
			<Button
				variant="outline"
				onClick={() => {
					setName(project);
					setError(undefined);
					setOpen(true);
				}}
			>
				{project} - 이름 바꾸기
			</Button>
			<Modal
				open={open}
				onClose={close}
				title="프로젝트 이름"
				footer={
					<>
						<Button variant="outline" onClick={close}>
							취소
						</Button>
						<Button type="submit" form="rename-form">
							저장
						</Button>
					</>
				}
			>
				{/* 버튼을 잠그지 않고 저장할 때 이유를 알린다 - 잠긴 버튼은 왜 안 되는지 말해 주지 않는다 */}
				<Form
					id="rename-form"
					errors={error ? { project: error } : undefined}
					onSubmit={() => {
						if (!name.trim()) return setError("이름을 적어 주세요");
						setProject(name.trim());
						close();
					}}
				>
					<Field name="project" label="새 이름" required>
						<TextField
							value={name}
							onValueChange={(v) => {
								setName(v);
								setError(undefined);
							}}
							fullWidth
						/>
					</Field>
				</Form>
			</Modal>
		</>
	);
}
