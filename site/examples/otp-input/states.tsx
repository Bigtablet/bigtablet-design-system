import { OtpInput } from "@bigtablet/design-system";

export default function Example() {
	return (
		<OtpInput
			length={6}
			value="482"
			onValueChange={() => {}}
			aria-label="인증 코드"
			supportingText="인증 시간이 지나 다시 받아야 합니다"
			disabled
		/>
	);
}
