import { IconButton, Tooltip } from "@bigtablet/design-system";
import { Save } from "lucide-react";
import { useEffect, useState } from "react";

export default function Example() {
	// 단축키는 운영체제에 맞게 - 맥은 ⌘, 그 밖은 Ctrl. 마운트 뒤에 정한다:
	// 렌더 중에 navigator 를 읽으면 SSR(Ctrl+S)과 맥 클라이언트(⌘S)가 달라 하이드레이션 경고가 난다
	const [shortcut, setShortcut] = useState("Ctrl+S");
	useEffect(() => {
		if (/Mac|iPhone|iPad/.test(navigator.userAgent)) setShortcut("⌘S");
	}, []);

	return (
		<Tooltip content={`저장 (${shortcut})`}>
			<IconButton icon={<Save />} aria-label="저장" />
		</Tooltip>
	);
}
