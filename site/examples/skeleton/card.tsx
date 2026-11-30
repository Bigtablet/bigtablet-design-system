import { Card, Skeleton } from "@bigtablet/design-system";

// 실제 내용의 모양대로 자리를 잡아 두면 불러온 뒤 화면이 덜 흔들립니다.
// 스켈레톤은 카드 같은 흰 표면 위에 둡니다 - 회색 페이지 바탕에서는 거의 보이지 않습니다
export default function Example() {
	return (
		<div style={{ display: "grid", gap: 8, maxWidth: 360 }}>
			{/* 스켈레톤은 스크린리더에서 숨겨진다 - 불러오는 중이라는 말은 busy 영역 밖의 status 가 읽어 준다 */}
			<span role="status" style={{ fontSize: 12 }}>
				프로필을 불러오는 중…
			</span>
			{/* aria-busy - 다 바뀔 때까지 이 영역의 변경 공지를 미룬다 (스스로 읽어 주지는 않는다) */}
			<Card aria-busy="true">
				<div style={{ display: "flex", gap: 12, alignItems: "center" }}>
					<Skeleton variant="avatar" />
					<div style={{ display: "grid", gap: 8, flex: 1 }}>
						<Skeleton variant="title" width="60%" />
						<Skeleton variant="text" />
					</div>
				</div>
			</Card>
		</div>
	);
}
