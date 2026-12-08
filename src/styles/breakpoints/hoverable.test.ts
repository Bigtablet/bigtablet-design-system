/**
 * `:hover` 는 `token.hoverable`(`@media (hover: hover)`) 안에서만 - 터치 기기는 탭 뒤에도 `:hover` 가 남아
 * 버튼 배경이 눌린 채로 남고, 토스트는 진행 막대가 멈춰 닫히지 않는다(#1291). 새 `:hover` 를 감싸지 않고
 * 쓰면 여기서 걸린다.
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

/** 감싸지 않은 `:hover` 선택자 - 포커스와 겹친 상태 · 자동완성 덮기는 터치에서 남을 일이 없어 뺀다 */
const unguardedHover = (css: string): string[] => {
	const found: string[] = [];
	const stack: string[] = [];
	let buf = "";
	for (const ch of css) {
		if (ch === "{") {
			const head = buf.trim();
			buf = "";
			stack.push(head);
			if (head.startsWith("@")) continue;
			const guarded = stack.some((s) => /^@media[^{]*hover:\s*hover/.test(s));
			const reduced = stack.some((s) => s.includes("prefers-reduced-motion"));
			if (guarded || reduced) continue;
			for (const sel of head.split(",")) {
				if (sel.includes(":hover") && !/focus-visible:hover|-webkit-autofill/.test(sel))
					found.push(sel.trim());
			}
		} else if (ch === "}") {
			stack.pop();
			buf = "";
		} else if (ch === ";") {
			buf = "";
		} else buf += ch;
	}
	return found;
};

describe("hover 는 hover 가능한 기기에서만", () => {
	it.each(files)("%s", (file) => {
		const { css } = compile(file, { loadPaths: [process.cwd()] });
		expect(unguardedHover(css)).toEqual([]);
	});

	it("감싸지 않은 :hover 를 잡아낸다", () => {
		expect(unguardedHover(".a:hover{color:red}@media (hover:hover){.b:hover{color:red}}")).toEqual([
			".a:hover",
		]);
	});
});
