import { Table, type TableColumn } from "@bigtablet/design-system";

interface Member {
	id: string;
	name: string;
	role: string;
	joined: string;
}

const columns: TableColumn<Member>[] = [
	{ key: "name", header: "이름" },
	{ key: "role", header: "역할" },
	{ key: "joined", header: "가입일" },
];

// 행이 없으면 emptyMessage 가 보입니다 (기본 문구는 LocaleProvider 가 정합니다)
export default function Example() {
	return (
		<Table
			aria-label="구성원"
			columns={columns}
			data={[]}
			keyExtractor={(m) => m.id}
			emptyMessage="아직 초대한 구성원이 없습니다"
		/>
	);
}
