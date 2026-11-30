import { Button, Field, FileInput } from "@bigtablet/design-system";
import { useState } from "react";

const MAX_BYTES = 10 * 1024 * 1024;

export default function Example() {
	const [file, setFile] = useState<File | null>(null);
	const [error, setError] = useState<string>();
	// 지우기 - 파일 입력은 값을 코드로 비울 수 없어 key 를 바꿔 새로 그린다
	const [inputKey, setInputKey] = useState(0);

	const pick = (files: FileList | null) => {
		const next = files?.[0] ?? null;
		// accept 는 선택 창을 거를 뿐이다("모든 파일" 로 고를 수 있다) - 형식 · 크기는 받은 뒤 다시 본다
		if (next && next.type !== "application/pdf") {
			setFile(null);
			setError("PDF 만 올릴 수 있습니다");
		} else if (next && next.size > MAX_BYTES) {
			setFile(null);
			setError("10MB 이하만 올릴 수 있습니다");
		} else {
			setFile(next);
			setError(undefined);
		}
	};

	return (
		<div style={{ display: "grid", gap: 16 }}>
			<Field name="attachment" label="첨부 파일" supportingText="PDF · 10MB 이하" error={error}>
				<FileInput key={inputKey} label="파일 고르기" accept="application/pdf" onFiles={pick} />
			</Field>
			{file && (
				<div style={{ display: "flex", alignItems: "center", gap: 8 }}>
					<span>{file.name}</span>
					<Button
						size="sm"
						variant="text"
						onClick={() => {
							setFile(null);
							setInputKey((k) => k + 1);
						}}
					>
						지우기
					</Button>
				</div>
			)}
			<FileInput label="프로필 사진" variant="preview" accept="image/*" />
		</div>
	);
}
