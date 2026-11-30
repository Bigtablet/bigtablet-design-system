import { Button, Field, Modal, ModalStep, ModalSteps, TextField } from "@bigtablet/design-system";
import { useState } from "react";

type Step = "form" | "verify" | "done";

export default function Example() {
	const [open, setOpen] = useState(false);
	const [step, setStep] = useState<Step>("form");
	const [name, setName] = useState("");
	const [code, setCode] = useState("");
	// 빈 값으로 넘어가지 않게 - 버튼을 잠그지 않고 누른 뒤 이유를 보여 준다
	const [tried, setTried] = useState(false);
	const close = () => setOpen(false);

	const next = (ok: boolean, to: Step) => {
		setTried(!ok);
		if (ok) setStep(to);
	};

	return (
		<>
			<Button onClick={() => setOpen(true)}>기기 등록</Button>
			<Modal
				open={open}
				onClose={close}
				// 닫힌 뒤 첫 단계로 - 닫히는 동안 되돌아가는 움직임이 보이지 않는다
				onExited={() => {
					setStep("form");
					setName("");
					setCode("");
					setTried(false);
				}}
				title="기기 등록"
				footer={
					step === "form" ? (
						<Button onClick={() => next(!!name.trim(), "verify")}>다음</Button>
					) : step === "verify" ? (
						<>
							<Button
								variant="outline"
								onClick={() => {
									setTried(false);
									setStep("form");
								}}
							>
								이전
							</Button>
							<Button onClick={() => next(/^\d{6}$/.test(code), "done")}>확인</Button>
						</>
					) : (
						<Button onClick={close}>닫기</Button>
					)
				}
			>
				<ModalSteps active={step}>
					<ModalStep name="form">
						<Field
							name="device"
							label="기기 이름"
							error={tried && !name.trim() ? "기기 이름을 적어 주세요" : undefined}
						>
							<TextField placeholder="내 노트북" value={name} onValueChange={setName} />
						</Field>
					</ModalStep>
					<ModalStep name="verify">
						<p>휴대폰으로 보낸 인증 번호 6자리를 입력하세요.</p>
						<Field
							name="code"
							label="인증 번호"
							error={tried && !/^\d{6}$/.test(code) ? "숫자 6자리를 입력해 주세요" : undefined}
						>
							<TextField inputMode="numeric" value={code} onValueChange={setCode} />
						</Field>
					</ModalStep>
					<ModalStep name="done">
						<p>기기를 등록했습니다.</p>
					</ModalStep>
				</ModalSteps>
			</Modal>
		</>
	);
}
