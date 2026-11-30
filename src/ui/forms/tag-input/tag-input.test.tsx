import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Field } from "../field";
import { TagInput } from "./index";

const field = () => screen.getByRole("textbox");
const type = (value: string) => fireEvent.change(field(), { target: { value } });
const enter = () => fireEvent.keyDown(field(), { key: "Enter" });
const tagLabels = () => screen.queryAllByRole("listitem").map((li) => li.textContent?.trim());

describe("TagInput", () => {
	it("commits the draft on Enter and clears the input", () => {
		const onValueChange = vi.fn();
		render(<TagInput onValueChange={onValueChange} />);

		type("react");
		enter();

		expect(onValueChange).toHaveBeenCalledWith(["react"]);
		expect(field()).toHaveValue("");
		expect(screen.getByText("react")).toBeInTheDocument();
	});

	it("keeps Enter from submitting the surrounding form", () => {
		// preventDefault 를 놓치면 첫 태그를 만들려는 Enter 가 폼을 제출한다.
		const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
		render(
			<form onSubmit={onSubmit}>
				<TagInput />
			</form>,
		);

		type("react");
		const event = fireEvent.keyDown(field(), { key: "Enter" });

		expect(event).toBe(false); // preventDefault 됨
		expect(onSubmit).not.toHaveBeenCalled();
	});

	it("commits on a comma keystroke as well as Enter", () => {
		// 쉼표는 문자로 남지 않고 태그가 된다. 남으면 draft 안에 구분자가 섞여
		// 화면상 태그가 안 만들어진 것처럼 보인다.
		render(<TagInput />);

		type("react");
		const event = fireEvent.keyDown(field(), { key: "," });

		expect(event).toBe(false); // preventDefault - 쉼표 문자가 입력에 남지 않는다
		expect(tagLabels()).toEqual(["react"]);
		expect(field()).toHaveValue("");
	});

	it("does not build a tag while the IME is composing", () => {
		// 한글 입력에서 Enter 는 조합 확정용이다. 여기서 태그를 만들면 '한' 이 태그가 되고
		// 사용자가 치려던 '한글' 은 사라진다.
		const onValueChange = vi.fn();
		render(<TagInput onValueChange={onValueChange} />);

		type("한");
		fireEvent.keyDown(field(), { key: "Enter", isComposing: true });

		expect(onValueChange).not.toHaveBeenCalled();
	});

	it("removes the last tag when Backspace is pressed on an empty input", () => {
		// 마우스 없이 되돌리는 유일한 경로다.
		render(<TagInput defaultValue={["a", "b"]} />);

		fireEvent.keyDown(field(), { key: "Backspace" });
		expect(tagLabels()).toEqual(["a"]);
	});

	it("leaves the tags alone when Backspace edits a non-empty draft", () => {
		render(<TagInput defaultValue={["a"]} />);

		type("bc");
		fireEvent.keyDown(field(), { key: "Backspace" });

		expect(tagLabels()).toEqual(["a"]);
	});

	it("splits a pasted list on commas and newlines", () => {
		render(<TagInput />);

		fireEvent.paste(field(), { clipboardData: { getData: () => "a, b\nc" } });

		expect(tagLabels()).toEqual(["a", "b", "c"]);
	});

	it("drops duplicates unless allowDuplicates is set", () => {
		const { unmount } = render(<TagInput defaultValue={["a"]} />);
		type("a");
		enter();
		expect(tagLabels()).toEqual(["a"]);
		unmount();

		render(<TagInput defaultValue={["a"]} allowDuplicates />);
		type("a");
		enter();
		expect(tagLabels()).toEqual(["a", "a"]);
	});

	it("stops at maxTags and says why", () => {
		// readOnly 로 바뀌는 것만으로는 왜 안 들어갔는지 알 수 없다.
		render(<TagInput defaultValue={["a"]} maxTags={2} />);

		type("b");
		enter();
		expect(tagLabels()).toEqual(["a", "b"]);

		fireEvent.paste(field(), { clipboardData: { getData: () => "c,d" } });
		expect(tagLabels()).toEqual(["a", "b"]);
		expect(screen.getByRole("status")).toHaveTextContent("최대 2개까지 추가할 수 있습니다");
	});

	it("says the cap is reached at the moment it fills up", () => {
		// 한도를 채운 뒤 입력이 readOnly 로 바뀐다. 그 시점에 이유를 말하지 않으면
		// 다음에 타이핑을 시도할 때까지 고장으로 읽힌다.
		render(<TagInput defaultValue={["a"]} maxTags={2} />);

		type("b");
		enter();

		expect(screen.getByRole("status")).toHaveTextContent(
			"b 추가됨 (최대 2개까지 추가할 수 있습니다)",
		);
		expect(field()).toHaveAttribute("readonly");
	});

	it("says which pasted values were dropped at the cap", () => {
		// 일부만 들어가면 화면에는 성공처럼 보인다. 버려진 후보를 알려야 한다.
		render(<TagInput defaultValue={["a"]} maxTags={3} />);

		fireEvent.paste(field(), { clipboardData: { getData: () => "b,c,d,e" } });

		expect(tagLabels()).toEqual(["a", "b", "c"]);
		expect(screen.getByRole("status")).toHaveTextContent(
			"b, c 추가됨 (최대 3개까지 추가할 수 있습니다)",
		);
	});

	it("says a rejected value was already there", () => {
		// 중복은 조용히 버려지고 draft 도 남는다. 화면상 Enter 가 먹지 않은 것처럼 보인다.
		render(<TagInput defaultValue={["a"]} />);

		type("a");
		enter();

		expect(tagLabels()).toEqual(["a"]);
		expect(screen.getByRole("status")).toHaveTextContent("a 이미 있음");
	});

	it("pastes at the caret instead of appending to the draft", () => {
		// draft "ab" 의 a|b 사이에 "x,y" 를 붙여넣으면 ax / yb 가 되어야 한다.
		render(<TagInput />);

		const input = field() as HTMLInputElement;
		type("ab");
		input.setSelectionRange(1, 1);
		fireEvent.paste(input, { clipboardData: { getData: () => "x,y" } });

		expect(tagLabels()).toEqual(["ax", "yb"]);
	});

	it("commits a leftover draft on blur", () => {
		// Enter 를 잊고 다음 필드로 넘어가면 입력이 조용히 사라진다.
		const onValueChange = vi.fn();
		render(<TagInput onValueChange={onValueChange} />);

		type("react");
		fireEvent.blur(field());

		expect(onValueChange).toHaveBeenCalledWith(["react"]);
	});

	it("returns focus to the input after a chip is removed", () => {
		// 칩이 사라지면 포커스도 사라져, 다음 Tab 이 문서 처음부터 시작한다.
		render(<TagInput defaultValue={["a", "b"]} />);

		fireEvent.click(screen.getByRole("button", { name: "a 제거" }));

		expect(tagLabels()).toEqual(["b"]);
		expect(document.activeElement).toBe(field());
	});

	it("announces what changed", () => {
		render(<TagInput defaultValue={["a"]} />);

		fireEvent.keyDown(field(), { key: "Backspace" });
		expect(screen.getByRole("status")).toHaveTextContent("a 제거됨");

		type("b");
		enter();
		expect(screen.getByRole("status")).toHaveTextContent("b 추가됨");
	});

	it("follows the controlled value instead of its own state", () => {
		const { rerender } = render(<TagInput value={["a"]} />);
		type("b");
		enter();
		// 부모가 값을 올려주지 않으면 태그는 늘지 않는다.
		expect(tagLabels()).toEqual(["a"]);

		rerender(<TagInput value={["a", "b"]} />);
		expect(tagLabels()).toEqual(["a", "b"]);
	});

	it("takes its label and description from a surrounding Field", () => {
		render(
			<Field name="keywords" label="키워드" required supportingText="쉼표로 여러 개">
				<TagInput />
			</Field>,
		);

		const input = field();
		expect(input).toHaveAccessibleName("키워드");
		expect(input).toHaveAccessibleDescription("쉼표로 여러 개");
		expect(input).toHaveAttribute("aria-required", "true");
	});

	it("puts consumer aria-* on the input, not on the wrapper", () => {
		const { container } = render(<TagInput aria-label="키워드" aria-describedby="kw-help" />);

		expect(field()).toHaveAccessibleName("키워드");
		expect(field()).toHaveAttribute("aria-describedby", "kw-help");
		expect(container.firstElementChild).not.toHaveAttribute("aria-label");
	});

	it("lets Field win over consumer aria-*", () => {
		render(
			<Field name="keywords" label="키워드" supportingText="쉼표로 여러 개">
				<TagInput aria-label="무시됨" aria-describedby="무시됨" />
			</Field>,
		);

		expect(field()).toHaveAccessibleName("키워드");
		expect(field()).toHaveAccessibleDescription("쉼표로 여러 개");
	});

	it("cannot be edited while disabled", () => {
		render(<TagInput defaultValue={["a"]} disabled />);

		expect(field()).toBeDisabled();
		expect(screen.queryByRole("button", { name: "a 제거" })).not.toBeInTheDocument();
	});

	it("lets an optional, valid Field override consumer aria state", () => {
		render(
			<Field name="keywords" label="키워드">
				<TagInput aria-required="true" aria-invalid="true" />
			</Field>,
		);

		expect(field()).not.toHaveAttribute("aria-required");
		expect(field()).not.toHaveAttribute("aria-invalid");
	});

	// ── 뮤테이션 테스트(`pnpm test:mutation`)에서 살아남은 분기 ──────────────────────

	const status = () => screen.getByRole("status").textContent;

	it("trims typed values and splits a typed list", () => {
		const onValueChange = vi.fn();
		render(<TagInput onValueChange={onValueChange} />);
		type("  react , vue  ");
		enter();
		expect(onValueChange).toHaveBeenCalledWith(["react", "vue"]);
		expect(status()).toBe("react, vue 추가됨");
	});

	it("announces a plain add without notes, and no cap note below the cap", () => {
		render(<TagInput defaultValue={["a"]} maxTags={3} />);
		type("b");
		enter();
		expect(status()).toBe("b 추가됨");
		expect(field()).not.toHaveAttribute("readonly");
	});

	it("keeps the draft and the tags when every candidate is a duplicate", () => {
		const onValueChange = vi.fn();
		render(<TagInput defaultValue={["a"]} onValueChange={onValueChange} />);
		type("a");
		enter();
		expect(status()).toBe("a 이미 있음");
		expect(field()).toHaveValue("a");
		fireEvent.blur(field());
		expect(field()).toHaveValue("a");
		fireEvent.paste(field(), { clipboardData: { getData: () => ",a" } });
		expect(field()).toHaveValue("a");
		expect(onValueChange).not.toHaveBeenCalled();
	});

	it("flashes the existing chip when a duplicate is refused", () => {
		render(<TagInput defaultValue={["a", "b"]} />);
		type("b");
		enter();
		const [first, second] = screen.getAllByRole("listitem");
		expect(second).toHaveClass("tag_input_tag_flash_1");
		expect(first?.className).not.toMatch(/flash/);
		// 다시 막히면 같은 칩(DOM 그대로)에서 클래스만 바뀌어 애니메이션이 처음부터 돈다 - 칩 안 포커스가 유지된다
		type("b");
		enter();
		expect(screen.getAllByRole("listitem")[1]).toBe(second);
		expect(second).toHaveClass("tag_input_tag_flash_0");
	});

	it("flashes a refused duplicate even when other tags were added in the same paste", () => {
		render(<TagInput defaultValue={["a"]} />);
		fireEvent.paste(field(), { clipboardData: { getData: () => "a,b" } });
		expect(screen.getAllByRole("listitem")[0]?.className).toMatch(/tag_input_tag_flash_/);
	});

	it("drops the flash once the user edits the draft (the only exit under reduced motion)", () => {
		render(<TagInput defaultValue={["a"]} />);
		type("a");
		enter();
		expect(screen.getByRole("listitem").className).toMatch(/flash/);
		type("ab");
		expect(screen.getByRole("listitem").className).not.toMatch(/flash/);
	});

	it("drops the flash when the flashed tag leaves a controlled value", () => {
		const { rerender } = render(<TagInput value={["a"]} />);
		type("a");
		enter();
		expect(screen.getByRole("listitem").className).toMatch(/flash/);
		rerender(<TagInput value={[]} />);
		rerender(<TagInput value={["a"]} />);
		expect(screen.getByRole("listitem").className).not.toMatch(/flash/);
	});

	it("hides the placeholder while disabled", () => {
		render(<TagInput disabled />);
		expect(field()).toHaveAttribute("placeholder", "");
	});

	it("notes the dropped duplicates next to what was added", () => {
		render(<TagInput defaultValue={["a"]} />);
		fireEvent.paste(field(), { clipboardData: { getData: () => "a,b" } });
		expect(tagLabels()).toEqual(["a", "b"]);
		expect(status()).toBe("b 추가됨 (a 이미 있음)");
		expect(field()).toHaveValue("");
	});

	it("says only the cap when a full input gets more, and ignores an empty Enter", () => {
		render(<TagInput defaultValue={["a", "b"]} maxTags={2} />);
		enter();
		expect(status()).toBe("");
		fireEvent.paste(field(), { clipboardData: { getData: () => "c,d" } });
		expect(status()).toBe("최대 2개까지 추가할 수 있습니다");
		expect(field()).toHaveAttribute("placeholder", "");
	});

	it("never fills up without maxTags", () => {
		render(<TagInput defaultValue={["a", "b", "c"]} />);
		expect(field()).not.toHaveAttribute("readonly");
		expect(field()).toHaveAttribute("placeholder", "입력 후 Enter");
	});

	it("blocks the default only for Backspace that removes a tag and for separated pastes", () => {
		const { unmount } = render(<TagInput />);
		expect(fireEvent.keyDown(field(), { key: "Backspace" })).toBe(true);
		expect(fireEvent.paste(field(), { clipboardData: { getData: () => "plain" } })).toBe(true);
		unmount();

		render(<TagInput defaultValue={["a"]} />);
		expect(fireEvent.paste(field(), { clipboardData: { getData: () => "x,y" } })).toBe(false);
		expect(fireEvent.keyDown(field(), { key: "Backspace" })).toBe(false);
	});

	it("renders no tag list when empty, an id on the input and full width only when asked", () => {
		const { container, rerender } = render(<TagInput />);
		expect(screen.queryByRole("list")).not.toBeInTheDocument();
		expect(field().id).not.toBe("");
		expect(container.firstChild).not.toHaveClass("tag_input_full_width");
		rerender(<TagInput fullWidth />);
		expect(container.firstChild).toHaveClass("tag_input_full_width");
	});
});
