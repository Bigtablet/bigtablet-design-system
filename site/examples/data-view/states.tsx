import { DataView, SegmentedControl, type TableColumn } from "@bigtablet/design-system";
import { useState } from "react";

interface Member {
	id: string;
	name: string;
	role: string;
}

type State = "data" | "loading" | "empty" | "error";

const ROWS: Member[] = [
	{ id: "m1", name: "김지원", role: "관리자" },
	{ id: "m2", name: "이수아", role: "멤버" },
];

const columns: TableColumn<Member>[] = [
	{ key: "name", header: "이름" },
	{ key: "role", header: "권한" },
];

// query 의 상태만 바꿔 끼우면 표 · 스켈레톤 · 빈 상태 · 오류가 같은 자리에서 바뀝니다
export default function Example() {
	const [state, setState] = useState<State>("empty");
	const query = {
		data: state === "data" ? ROWS : [],
		isLoading: state === "loading",
		error: state === "error" ? new Error("network") : undefined,
		refetch: () => setState("data"),
	};
	return (
		<div style={{ display: "grid", gap: 16 }}>
			<SegmentedControl<State>
				aria-label="목록 상태"
				value={state}
				onValueChange={setState}
				items={[
					{ value: "data", label: "데이터" },
					{ value: "loading", label: "로딩" },
					{ value: "empty", label: "빈 상태" },
					{ value: "error", label: "오류" },
				]}
			/>
			<DataView aria-label="멤버 목록" query={query} columns={columns} rowKey={(m) => m.id} />
		</div>
	);
}
