/**
 * `100vh` 뒤에는 같은 속성의 `dvh`/`svh` 선언이 와야 한다 - 모바일 `100vh` 는 주소창이 접혔을 때 높이라
 * 주소창이 보이는 동안 화면보다 길다(#1293). `vh` 는 그 단위를 모르는 브라우저용 폴백으로만 남는다.
 */
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { compile } from "sass-embedded";
import { describe, expect, it } from "vitest";

const files = [
	...readdirSync("src/ui", { recursive: true, encoding: "utf8" })
		.filter((f) => f.endsWith("style.scss"))
		.map((f) => join("src/ui", f)),
	"src/vanilla/bigtablet.scss",
];

/** 다음 선언이 같은 속성의 동적 단위 덧쓰기가 아닌 `vh` 선언 */
const vhWithoutFallback = (css: string): string[] => {
	const decls = css.split(/[;{}]/).map((d) => d.trim());
	return decls.filter((d, i) => {
		if (!/\d+vh\b/.test(d)) return false;
		const prop = d.split(":")[0];
		const next = decls[i + 1] ?? "";
		return !(next.startsWith(`${prop}:`) && /\d+[ds]vh\b/.test(next));
	});
};

describe("vh 는 dvh/svh 의 폴백으로만", () => {
	it.each(files)("%s", (file) => {
		const { css } = compile(file, { loadPaths: [process.cwd()] });
		expect(vhWithoutFallback(css)).toEqual([]);
	});

	it("폴백 없는 vh 를 잡아낸다", () => {
		expect(vhWithoutFallback(".a{min-height:100vh}.b{height:100vh;height:100dvh}")).toEqual([
			"min-height:100vh",
		]);
	});
});
