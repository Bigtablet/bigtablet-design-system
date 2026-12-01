import { IconButton } from "@bigtablet/design-system";
import { Settings } from "lucide-react";

export default function Example() {
	return (
		<div style={{ display: "flex", alignItems: "center", gap: 8 }}>
			<IconButton size="sm" variant="outline" icon={<Settings />} aria-label="설정 sm" />
			<IconButton size="md" variant="outline" icon={<Settings />} aria-label="설정 md" />
			<IconButton size="lg" variant="outline" icon={<Settings />} aria-label="설정 lg" />
		</div>
	);
}
