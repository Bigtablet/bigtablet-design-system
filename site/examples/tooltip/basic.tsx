import { IconButton, Tooltip } from "@bigtablet/design-system";
import { Save } from "lucide-react";

// 단축키는 운영체제에 맞게 - 맥은 ⌘, 그 밖은 Ctrl
const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.userAgent);

export default function Example() {
	return (
		<Tooltip content={`저장 (${isMac ? "⌘S" : "Ctrl+S"})`}>
			<IconButton icon={<Save />} aria-label="저장" />
		</Tooltip>
	);
}
