import { DescriptionList, Skeleton } from "@bigtablet/design-system";

// 값 자리는 variant="line" 으로 - 글자 한 줄 높이와 기준선을 그대로 가져서 값이 와도 줄이 밀리지 않습니다.
// variant="text" 는 12px 막대뿐이라 줄(이 예제는 20px)보다 낮아, 도착하는 순간 아래가 내려갑니다
const VALUE = <Skeleton variant="line" width={160} />;

export default function Example() {
	return (
		<div aria-busy="true" style={{ maxWidth: 360 }}>
			<DescriptionList
				items={[
					{ label: "이름", value: VALUE },
					{ label: "이메일", value: VALUE },
					{ label: "가입일", value: VALUE },
				]}
			/>
		</div>
	);
}
