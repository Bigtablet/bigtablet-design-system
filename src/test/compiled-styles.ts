import { readdirSync } from "node:fs";
import { join } from "node:path";
import { compile } from "sass-embedded";

/** 컴포넌트마다의 `style.scss` 와 Vanilla 번들 - 배포되는 CSS 전부의 진입점이다 */
export const styleEntries = [
	...readdirSync("src/ui", { recursive: true, encoding: "utf8" })
		.filter((f) => f.endsWith("style.scss"))
		.map((f) => join("src/ui", f)),
	"src/vanilla/bigtablet.scss",
];

export const compileStyle = (file: string) => compile(file, { loadPaths: [process.cwd()] }).css;
