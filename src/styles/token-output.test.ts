/**
 * `token` 은 앱의 거의 모든 스타일시트가 `@use` 한다 - 가져오기만 해서 CSS 가 찍히면 그 파일 수만큼 그대로 붙는다.
 * 5.7.0 에서 `@keyframes bt_spin` · `skeleton_loading` 이 모듈 맨 위에 있어서, 회전 · 스켈레톤을 쓰지 않는 notiiv
 * 스타일에도 한 벌씩 들어갔다(#1304). DS 컴포넌트는 그 keyframes 를 원래 쓰므로 컴포넌트 테스트로는 드러나지 않는다.
 */
import { compileString } from "sass-embedded";
import { describe, expect, it } from "vitest";

const compileWithToken = (body: string) =>
	compileString(`@use "src/styles/token" as token;\n${body}`, { loadPaths: [process.cwd()] }).css;

const count = (css: string, keyframes: string) =>
	css.match(new RegExp(`@keyframes ${keyframes}\\b`, "g"))?.length ?? 0;

/** keyframes 앞의 여는 괄호 깊이 - 0 이 아니면 `@media` 같은 블록 안에 들어가 그 조건에서만 정의된다 */
const depthOf = (css: string, keyframes: string) => {
	const before = css.slice(0, css.indexOf(`@keyframes ${keyframes}`));
	return (before.match(/\{/g)?.length ?? 0) - (before.match(/\}/g)?.length ?? 0);
};

describe("token 을 가져오기만 하면 CSS 가 찍히지 않는다", () => {
	it("`@use` 만 한 파일의 출력은 비어 있다", () => {
		expect(compileWithToken("").trim()).toBe("");
	});

	it.each([
		["spin", "bt_spin", "@include token.spin;"],
		["skeleton", "skeleton_loading", "@include token.skeleton;"],
	])("%s 를 쓰는 파일에는 keyframes 가 한 벌만 찍힌다", (_, keyframes, include) => {
		const css = compileWithToken(
			`.a { ${include} } .b { ${include} } @media (min-width: 1px) { .c { ${include} } }`,
		);
		expect(count(css, keyframes)).toBe(1);
	});

	it.each([
		["spin", "bt_spin", "@include token.spin;"],
		["skeleton", "skeleton_loading", "@include token.skeleton;"],
	])(
		"%s 를 처음 쓴 곳이 @media 안이어도 keyframes 는 조건 없이 루트에 찍힌다",
		(_, keyframes, include) => {
			const css = compileWithToken(
				`@media (min-width: 1px) { .c { ${include} } } .a { ${include} }`,
			);
			expect(count(css, keyframes)).toBe(1);
			expect(depthOf(css, keyframes)).toBe(0);
		},
	);
});
