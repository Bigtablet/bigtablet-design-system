import { Button, Drawer, ListItem } from "@bigtablet/design-system";
import { useState } from "react";

const SORTS = ["최신순", "가격 낮은순", "가격 높은순"];

// 모바일 하단 시트 - 아래에서 올라오고, 고르면 바로 닫는다
export default function Example() {
	const [open, setOpen] = useState(false);
	const [sort, setSort] = useState(SORTS[0]);
	return (
		<>
			<Button variant="outline" onClick={() => setOpen(true)}>
				정렬: {sort}
			</Button>
			<Drawer open={open} onClose={() => setOpen(false)} placement="bottom" title="정렬">
				<div style={{ display: "grid" }}>
					{SORTS.map((s) => (
						<ListItem
							key={s}
							label={s}
							selected={s === sort}
							onClick={() => {
								setSort(s);
								setOpen(false);
							}}
						/>
					))}
				</div>
			</Drawer>
		</>
	);
}
