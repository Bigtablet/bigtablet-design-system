import { Field, FileInput } from "@bigtablet/design-system";
import { useState } from "react";

const MAX_BYTES = 10 * 1024 * 1024;

export default function Example() {
	const [error, setError] = useState<string>();
	// 맞지 않는 파일은 비운다 - 파일 입력은 값을 코드로 비울 수 없어 key 를 바꿔 새로 그린다
	const [inputKey, setInputKey] = useState(0);

	const pick = (files: FileList | null) => {
		const next = files?.[0];
		// accept 는 선택 창을 거를 뿐이다("모든 파일" 로 고를 수 있다) - 형식 · 크기는 받은 뒤 다시 본다
		const problem = !next
			? undefined
			: next.type !== "application/pdf"
				? "PDF 만 올릴 수 있습니다"
				: next.size > MAX_BYTES
					? "10MB 이하만 올릴 수 있습니다"
					: undefined;
		setError(problem);
		if (problem) setInputKey((k) => k + 1);
	};

	return (
		<div style={{ display: "grid", gap: 16 }}>
			{/* 고른 파일 이름 · 지우기는 FileInput 이 그린다 (showFileName, 기본 true) */}
			<Field name="attachment" label="첨부 파일" supportingText="PDF · 10MB 이하" error={error}>
				<FileInput key={inputKey} label="파일 고르기" accept="application/pdf" onFiles={pick} />
			</Field>
			<FileInput label="프로필 사진" variant="preview" accept="image/*" />
		</div>
	);
}
