import { FileInput } from "@bigtablet/design-system";

export default function Example() {
	return (
		<div style={{ display: "grid", gap: 16 }}>
			<FileInput label="파일 고르기" disabled />
			<FileInput label="프로필 사진" variant="preview" accept="image/*" disabled />
		</div>
	);
}
