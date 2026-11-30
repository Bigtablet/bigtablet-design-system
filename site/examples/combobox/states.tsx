import { Combobox } from "@bigtablet/design-system";

const search = async () => [];

export default function Example() {
	return (
		<div style={{ maxWidth: 320 }}>
			<Combobox
				ariaLabel="담당자"
				value={{ value: "홍길동", label: "홍길동" }}
				onSearch={search}
				disabled
			/>
		</div>
	);
}
