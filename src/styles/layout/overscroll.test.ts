/**
 * 세로 스크롤 상자는 `overscroll-behavior` 를 갖는다 (#1299) - 없으면 목록 끝에 닿은 스크롤이 뒤 페이지로 넘어가
 * 팝업 뒤 화면이 움직이고, iOS 는 body 잠금 중에도 모달 뒤로 튕김이 넘어간다. 새 스크롤 상자에 빠뜨리면 여기서 걸린다.
 */
import { describe, expect, it } from "vitest";
import { compileStyle, styleEntries } from "../../test/compiled-styles";

/** 세로로 스크롤되는데 overscroll-behavior 가 없는 규칙의 선택자 */
const chainingScrollers = (css: string): string[] =>
	[...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
		.filter(
			([, , body = ""]) =>
				/overflow(-y)?:\s*(auto|scroll)/.test(body) && !/overscroll-behavior/.test(body),
		)
		.map(([, selector = ""]) => selector.trim());

describe("세로 스크롤 상자는 뒤 페이지로 스크롤을 넘기지 않는다", () => {
	it.each(styleEntries)("%s", (file) => {
		expect(chainingScrollers(compileStyle(file))).toEqual([]);
	});

	it("overscroll-behavior 없는 스크롤 상자를 잡아낸다", () => {
		expect(
			chainingScrollers(".a{overflow-y:auto}.b{overflow-y:auto;overscroll-behavior:contain}"),
		).toEqual([".a"]);
	});
});
