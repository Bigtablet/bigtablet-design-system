import { Button, Chip } from "@bigtablet/design-system";
import { useEffect, useRef, useState } from "react";

const STATUS = ["전체", "진행 중", "완료", "보류"];
const TAGS = ["디자인", "긴급"];

export default function Example() {
	const [selected, setSelected] = useState("전체");
	const [tags, setTags] = useState(TAGS);
	const tagsRef = useRef<HTMLDivElement>(null);
	const restoreRef = useRef<HTMLButtonElement>(null);

	// 누른 버튼이 사라지면 포커스가 페이지 처음으로 간다 - 다음(없으면 앞) 칩의 X, 다 지웠으면 되돌리기 버튼으로 옮긴다
	const focusIndex = useRef<number | null>(null);
	const update = (next: string[], index: number) => {
		focusIndex.current = index;
		setTags(next);
	};
	useEffect(() => {
		if (focusIndex.current === null || !tags) return;
		// 이름(aria-label)이 붙은 버튼은 칩의 X 뿐이다 - 칩 안 순서에 기대지 않는다
		const removes = tagsRef.current?.querySelectorAll<HTMLButtonElement>("button[aria-label]");
		(removes?.[Math.min(focusIndex.current, removes.length - 1)] ?? restoreRef.current)?.focus();
		focusIndex.current = null;
	}, [tags]);
	const remove = (index: number) =>
		update(
			tags.filter((_, i) => i !== index),
			index,
		);

	return (
		<div style={{ display: "grid", gap: 16 }}>
			{/* 누르면 바로 고르는 칩은 기본 type - type="filter" 는 누르면 목록이 열리는 칩(▼)이다 */}
			<div style={{ display: "flex", gap: 8 }}>
				{STATUS.map((s) => (
					<Chip key={s} label={s} selected={selected === s} onClick={() => setSelected(s)} />
				))}
			</div>
			<div ref={tagsRef} style={{ display: "flex", gap: 8 }}>
				{tags.map((t, i) => (
					<Chip key={t} type="input" label={t} removable onRemove={() => remove(i)} />
				))}
				{tags.length === 0 && (
					<Button ref={restoreRef} size="sm" variant="text" onClick={() => update(TAGS, 0)}>
						태그 되돌리기
					</Button>
				)}
			</div>
		</div>
	);
}
