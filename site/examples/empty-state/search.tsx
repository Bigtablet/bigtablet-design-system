import { Button, EmptyState } from "@bigtablet/design-system";
import { SearchX } from "lucide-react";

// 검색 결과 없음 - 무엇으로 찾았는지 보여 주고, 검색어를 바꾸거나 지울 수 있게 한다
export default function Example() {
	return (
		<EmptyState
			size="sm"
			illustration={<SearchX />}
			title="'블루투스 키보드' 검색 결과가 없습니다"
			description="철자를 확인하거나 더 짧은 검색어로 찾아 보세요"
			action={
				<Button size="sm" variant="text">
					검색어 지우기
				</Button>
			}
		/>
	);
}
