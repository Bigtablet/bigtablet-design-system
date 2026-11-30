import type { DocPage } from "../docs";

export const inlineAlert: DocPage = {
	slug: "inline-alert",
	category: "알림 · 상태",
	order: 2,
	title: "InlineAlert",
	name: "인라인 알림",
	aka: "안내 띠",
	summary: "화면 안에 고정해 두는 알림 띠입니다. 닫기 버튼을 둘 수 있습니다.",
	when: [
		["화면에 계속 떠 있어야 하는 안내 (만료 예정 · 권한 없음)", "InlineAlert", true],
		["잠깐 알리고 사라짐", "Toast", false],
		["사용자 확인이 필요함", "Alert", false],
	],
	examples: [{ id: "inline-alert/basic", title: "경고 · 닫기" }],
	notes: [
		"닫기 버튼에 있던 포커스는 알림과 함께 사라집니다 - `onDismiss` 에서 다음에 둘 곳(다시 보기 버튼, 본문 첫 요소)으로 옮깁니다",
	],
	props: "InlineAlertProps",
	playground: { base: { title: "결제 수단 만료 예정" }, children: "설정에서 카드를 바꿔 주세요." },
};
