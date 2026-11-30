import { IconButton, Menu } from "@bigtablet/design-system";
import { Copy, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";

export default function Example() {
	const [last, setLast] = useState("");
	return (
		<div style={{ display: "flex", alignItems: "center", gap: 12 }}>
			<Menu
				trigger={<IconButton icon={<MoreHorizontal />} aria-label="더보기" />}
				items={[
					{
						key: "edit",
						label: "이름 바꾸기",
						icon: <Pencil size={16} />,
						onSelect: () => setLast("이름 바꾸기"),
					},
					{ key: "copy", label: "복제", icon: <Copy size={16} />, onSelect: () => setLast("복제") },
					// 위험 항목은 맨 아래에 - 일반 항목과 구분선으로 떨어진다. 실제 삭제는 확인(useConfirm)을 받고 한다
					{
						key: "delete",
						label: "삭제",
						icon: <Trash2 size={16} />,
						destructive: true,
						onSelect: () => setLast("삭제"),
					},
				]}
			/>
			<span role="status">{last && `고른 항목: ${last}`}</span>
		</div>
	);
}
