import { Table, type TableColumn } from "@bigtablet/design-system";

interface Member {
	id: string;
	name: string;
	role: string;
	joined: string;
}

// 정렬 예제와 같은 열 - 불러온 뒤 같은 모양으로 바뀐다
const columns: TableColumn<Member>[] = [
	{ key: "name", header: "이름" },
	{ key: "role", header: "역할" },
	{ key: "joined", header: "가입일" },
];

// 처음 불러오는 동안 - 행 자리에 스켈레톤이 보입니다. 보통 오는 행 수에 맞추면 다 불러왔을 때 표 높이가 덜 튑니다
export default function Example() {
	return (
		<Table
			aria-label="구성원"
			columns={columns}
			data={[]}
			keyExtractor={(m) => m.id}
			isLoading
			skeletonRows={3}
		/>
	);
}
