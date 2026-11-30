import { Button, Field, Form, Modal, TextField } from "@bigtablet/design-system";
import { useState } from "react";

export default function Example() {
	const [open, setOpen] = useState(false);
	const [email, setEmail] = useState("");
	const [error, setError] = useState<string>();
	const close = () => setOpen(false);

	return (
		<>
			<Button
				onClick={() => {
					setEmail("");
					setError(undefined);
					setOpen(true);
				}}
			>
				모달 열기
			</Button>
			<Modal
				open={open}
				onClose={close}
				title="팀원 초대"
				description="초대 메일은 7일 동안 유효합니다."
				footer={
					<>
						<Button variant="outline" onClick={close}>
							취소
						</Button>
						{/* footer 는 Form 밖이라 form 속성으로 이어 준다 - 입력칸에서 Enter 로도 보내진다 */}
						<Button type="submit" form="invite-form">
							보내기
						</Button>
					</>
				}
			>
				<Form
					id="invite-form"
					errors={error ? { email: error } : undefined}
					onSubmit={() => {
						if (!/^\S+@\S+\.\S+$/.test(email)) return setError("이메일 주소를 확인해 주세요");
						close();
					}}
				>
					<Field name="email" label="이메일" required>
						<TextField
							type="email"
							value={email}
							// 고치기 시작하면 안내를 지운다 - 다시 제출할 때까지 틀렸다고 남아 있지 않게
							onValueChange={(v) => {
								setEmail(v);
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
