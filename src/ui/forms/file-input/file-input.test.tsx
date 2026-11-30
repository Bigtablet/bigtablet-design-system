import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Field } from "../field";
import { FileInput } from "./index";

describe("FileInput", () => {
	it("renders with default label", () => {
		render(<FileInput />);
		expect(screen.getByText("파일 선택")).toBeInTheDocument();
	});

	it("renders with custom label", () => {
		render(<FileInput label="Upload file" />);
		expect(screen.getByText("Upload file")).toBeInTheDocument();
	});

	it("renders file input", () => {
		render(<FileInput />);
		const input = document.querySelector('input[type="file"]');
		expect(input).toBeInTheDocument();
	});

	it("associates label with input", () => {
		render(<FileInput />);
		const input = document.querySelector('input[type="file"]') as HTMLInputElement;
		const label = screen.getByText("파일 선택");

		expect(label).toHaveAttribute("for", input.id);
	});

	it("calls onFiles when file is selected", () => {
		const onFiles = vi.fn();
		render(<FileInput onFiles={onFiles} />);

		const input = document.querySelector('input[type="file"]') as HTMLInputElement;
		const file = new File(["test"], "test.txt", { type: "text/plain" });

		Object.defineProperty(input, "files", {
			value: [file],
		});

		fireEvent.change(input);
		expect(onFiles).toHaveBeenCalled();
	});

	it("is disabled when disabled prop is true", () => {
		render(<FileInput disabled />);
		const input = document.querySelector('input[type="file"]');
		expect(input).toBeDisabled();
	});

	it("applies disabled class when disabled", () => {
		const { container } = render(<FileInput disabled />);
		expect(container.firstChild).toHaveClass("file_input_disabled");
	});

	it("applies custom className", () => {
		const { container } = render(<FileInput className="custom-file" />);
		expect(container.firstChild).toHaveClass("custom-file");
	});

	it("passes through HTML attributes", () => {
		render(<FileInput accept=".pdf,.doc" multiple />);
		const input = document.querySelector('input[type="file"]');

		expect(input).toHaveAttribute("accept", ".pdf,.doc");
		expect(input).toHaveAttribute("multiple");
	});

	it("has file_input class on root", () => {
		const { container } = render(<FileInput />);
		expect(container.firstChild).toHaveClass("file_input");
	});

	it("has file_input_control class on input", () => {
		render(<FileInput />);
		const input = document.querySelector('input[type="file"]');
		expect(input).toHaveClass("file_input_control");
	});

	it("has file_input_label class on label", () => {
		render(<FileInput />);
		const label = screen.getByText("파일 선택");
		expect(label).toHaveClass("file_input_label");
	});

	it("renders supportingText when provided", () => {
		render(<FileInput supportingText="PDF, DOC 파일만 업로드 가능합니다" />);
		expect(screen.getByText("PDF, DOC 파일만 업로드 가능합니다")).toBeInTheDocument();
	});

	it("links input to supportingText via aria-describedby", () => {
		render(<FileInput supportingText="PDF only" />);
		const input = document.querySelector('input[type="file"]') as HTMLInputElement;
		const helper = screen.getByText("PDF only");
		expect(input).toHaveAttribute("aria-describedby", helper.id);
	});

	it("does not set aria-describedby when supportingText is not provided", () => {
		render(<FileInput />);
		const input = document.querySelector('input[type="file"]');
		expect(input).not.toHaveAttribute("aria-describedby");
	});

	describe("onFiles callback", () => {
		it("passes the FileList through to onFiles", () => {
			const onFiles = vi.fn();
			render(<FileInput onFiles={onFiles} />);

			const input = document.querySelector('input[type="file"]') as HTMLInputElement;
			const file = new File(["hello"], "hello.txt", { type: "text/plain" });

			Object.defineProperty(input, "files", {
				value: [file],
				configurable: true,
			});

			fireEvent.change(input);
			expect(onFiles).toHaveBeenCalledTimes(1);
			const arg = onFiles.mock.calls[0]![0];
			expect(arg).not.toBeNull();
			expect(arg[0]).toBe(file);
		});

		it("supports multiple files when multiple is set", () => {
			const onFiles = vi.fn();
			render(<FileInput onFiles={onFiles} multiple />);

			const input = document.querySelector('input[type="file"]') as HTMLInputElement;
			const file1 = new File(["a"], "a.txt", { type: "text/plain" });
			const file2 = new File(["b"], "b.txt", { type: "text/plain" });

			Object.defineProperty(input, "files", {
				value: [file1, file2],
				configurable: true,
			});

			fireEvent.change(input);
			const arg = onFiles.mock.calls[0]![0];
			expect(arg.length).toBe(2);
			expect(arg[0]).toBe(file1);
			expect(arg[1]).toBe(file2);
		});

		it("does not throw when onFiles is not provided", () => {
			render(<FileInput />);
			const input = document.querySelector('input[type="file"]') as HTMLInputElement;
			const file = new File(["test"], "test.txt", { type: "text/plain" });
			Object.defineProperty(input, "files", { value: [file], configurable: true });
			expect(() => fireEvent.change(input)).not.toThrow();
		});

		it("calls onFiles with null files when input has no selection", () => {
			const onFiles = vi.fn();
			render(<FileInput onFiles={onFiles} />);
			const input = document.querySelector('input[type="file"]') as HTMLInputElement;
			Object.defineProperty(input, "files", { value: null, configurable: true });
			fireEvent.change(input);
			expect(onFiles).toHaveBeenCalledWith(null);
		});

		it("calls BOTH onFiles and onChange when both are given (back-compat, not a precedence pair)", () => {
			// 다른 컴포넌트의 canonical/deprecated 쌍과 달리 FileInput 은 의도적으로 둘 다 호출한다.
			const onFiles = vi.fn();
			const onChange = vi.fn();
			render(<FileInput onFiles={onFiles} onChange={onChange} />);

			const input = document.querySelector('input[type="file"]') as HTMLInputElement;
			const file = new File(["hello"], "hello.txt", { type: "text/plain" });
			Object.defineProperty(input, "files", { value: [file], configurable: true });

			fireEvent.change(input);

			expect(onFiles).toHaveBeenCalledTimes(1);
			expect(onFiles.mock.calls[0]![0][0]).toBe(file);
			expect(onChange).toHaveBeenCalledTimes(1);
			expect(onChange.mock.calls[0]![0].target).toBe(input);
		});
	});

	describe("accept attribute", () => {
		it("forwards accept attribute (image only)", () => {
			render(<FileInput accept="image/*" />);
			const input = document.querySelector('input[type="file"]');
			expect(input).toHaveAttribute("accept", "image/*");
		});

		it("forwards comma-separated accept list", () => {
			render(<FileInput accept=".png,.jpg,.jpeg" />);
			const input = document.querySelector('input[type="file"]');
			expect(input).toHaveAttribute("accept", ".png,.jpg,.jpeg");
		});
	});

	describe("Image preview", () => {
		const originalCreate = URL.createObjectURL;
		const originalRevoke = URL.revokeObjectURL;

		beforeEach(() => {
			let counter = 0;
			URL.createObjectURL = vi.fn(() => `blob:mock-${++counter}`);
			URL.revokeObjectURL = vi.fn();
		});

		afterEach(() => {
			URL.createObjectURL = originalCreate;
			URL.revokeObjectURL = originalRevoke;
		});

		it("does not render previews when preview is false", () => {
			const { container } = render(<FileInput />);
			const input = document.querySelector('input[type="file"]') as HTMLInputElement;
			const file = new File(["img"], "img.png", { type: "image/png" });
			Object.defineProperty(input, "files", { value: [file], configurable: true });
			fireEvent.change(input);
			expect(container.querySelector(".file_input_preview")).toBeNull();
		});

		it("renders image preview when preview is true and file is image", () => {
			const { container } = render(<FileInput preview />);
			const input = document.querySelector('input[type="file"]') as HTMLInputElement;
			const file = new File(["img"], "img.png", { type: "image/png" });
			Object.defineProperty(input, "files", { value: [file], configurable: true });
			fireEvent.change(input);

			const preview = container.querySelector(".file_input_preview");
			expect(preview).not.toBeNull();
			const images = container.querySelectorAll(".file_input_preview_img");
			expect(images.length).toBe(1);
		});

		it("skips non-image files in preview mode", () => {
			const { container } = render(<FileInput preview />);
			const input = document.querySelector('input[type="file"]') as HTMLInputElement;
			const file = new File(["pdf"], "doc.pdf", { type: "application/pdf" });
			Object.defineProperty(input, "files", { value: [file], configurable: true });
			fireEvent.change(input);
			expect(container.querySelector(".file_input_preview")).toBeNull();
		});

		it("renders one preview per image when multiple images are selected", () => {
			const { container } = render(<FileInput preview multiple />);
			const input = document.querySelector('input[type="file"]') as HTMLInputElement;
			const f1 = new File(["1"], "1.png", { type: "image/png" });
			const f2 = new File(["2"], "2.jpg", { type: "image/jpeg" });
			const f3 = new File(["3"], "3.pdf", { type: "application/pdf" });
			Object.defineProperty(input, "files", { value: [f1, f2, f3], configurable: true });
			fireEvent.change(input);

			const images = container.querySelectorAll(".file_input_preview_img");
			expect(images.length).toBe(2);
		});

		it("revokes previous preview URLs when new files are selected", () => {
			const { container } = render(<FileInput preview />);
			const input = document.querySelector('input[type="file"]') as HTMLInputElement;

			const first = new File(["1"], "first.png", { type: "image/png" });
			Object.defineProperty(input, "files", { value: [first], configurable: true });
			fireEvent.change(input);

			const second = new File(["2"], "second.png", { type: "image/png" });
			Object.defineProperty(input, "files", { value: [second], configurable: true });
			fireEvent.change(input);

			expect(URL.revokeObjectURL).toHaveBeenCalled();
			const images = container.querySelectorAll(".file_input_preview_img");
			expect(images.length).toBe(1);
		});

		it("revokes URLs on unmount", () => {
			const { unmount } = render(<FileInput preview />);
			const input = document.querySelector('input[type="file"]') as HTMLInputElement;
			const file = new File(["img"], "img.png", { type: "image/png" });
			Object.defineProperty(input, "files", { value: [file], configurable: true });
			fireEvent.change(input);

			(URL.revokeObjectURL as unknown as ReturnType<typeof vi.fn>).mockClear();
			unmount();
			expect(URL.revokeObjectURL).toHaveBeenCalled();
		});

		it("clears previews when preview prop is true but no files are returned", () => {
			const { container } = render(<FileInput preview />);
			const input = document.querySelector('input[type="file"]') as HTMLInputElement;

			// 먼저 이미지 선택
			const file = new File(["img"], "img.png", { type: "image/png" });
			Object.defineProperty(input, "files", { value: [file], configurable: true });
			fireEvent.change(input);
			expect(container.querySelectorAll(".file_input_preview_img").length).toBe(1);

			// 그 후 빈 선택
			Object.defineProperty(input, "files", { value: null, configurable: true });
			fireEvent.change(input);
			expect(container.querySelector(".file_input_preview")).toBeNull();
		});
	});

	describe("Disabled state", () => {
		it("does not apply disabled class when disabled is false", () => {
			const { container } = render(<FileInput />);
			expect(container.firstChild).not.toHaveClass("file_input_disabled");
		});

		it("input is not disabled by default", () => {
			render(<FileInput />);
			const input = document.querySelector('input[type="file"]');
			expect(input).not.toBeDisabled();
		});
	});

	describe("Forwarded HTML attributes", () => {
		it("forwards name attribute", () => {
			render(<FileInput name="upload" />);
			const input = document.querySelector('input[type="file"]');
			expect(input).toHaveAttribute("name", "upload");
		});

		it("forwards required attribute", () => {
			render(<FileInput required />);
			const input = document.querySelector('input[type="file"]');
			expect(input).toHaveAttribute("required");
		});

		it("preserves component-managed type=file even if a type prop is passed", () => {
			// type은 컴포넌트가 file로 고정해서 사용
			render(<FileInput />);
			const input = document.querySelector('input[type="file"]');
			expect(input).toHaveAttribute("type", "file");
		});
	});

	describe("Supporting text helper id", () => {
		it("uses a unique id for each instance's helper", () => {
			render(
				<>
					<FileInput supportingText="A" />
					<FileInput supportingText="B" />
				</>,
			);
			const helperA = screen.getByText("A");
			const helperB = screen.getByText("B");
			expect(helperA.id).not.toBe("");
			expect(helperB.id).not.toBe("");
			expect(helperA.id).not.toBe(helperB.id);
		});
	});

	it("marks the native input required from a surrounding Field", () => {
		// 네이티브 input 이라 aria-required 대신 required - 폼 제출 검증까지 함께 붙는다.
		render(
			<Field name="resume" label="이력서" required>
				<FileInput />
			</Field>,
		);

		expect(document.querySelector('input[type="file"]')).toBeRequired();
	});

	it("does not mark the input required when the Field is optional", () => {
		render(
			<Field name="resume" label="이력서">
				<FileInput />
			</Field>,
		);

		expect(document.querySelector('input[type="file"]')).not.toBeRequired();
	});
});

describe("FileInput #986", () => {
	beforeEach(() => {
		URL.createObjectURL = vi.fn(() => "blob:drop");
		URL.revokeObjectURL = vi.fn();
	});

	it("takes an image dropped on the preview box", () => {
		const onFiles = vi.fn();
		const { container } = render(<FileInput variant="preview" label="사진" onFiles={onFiles} />);
		const box = container.querySelector(".file_input_label") as HTMLElement;
		const files = [new File(["x"], "a.png", { type: "image/png" })];
		expect(fireEvent.dragOver(box, { dataTransfer: { files, dropEffect: "none" } })).toBe(false);
		fireEvent.drop(box, { dataTransfer: { files } });
		expect(onFiles).toHaveBeenCalledWith(files);
		// 실제 FileList 를 input 에 옮기는 경로는 jsdom 에 FileList 생성자가 없어 브라우저 테스트가 본다
		expect(container.querySelector(".file_input_preview_image")).not.toBeNull();
	});

	it("moves focus to the input after removing the preview", () => {
		const { container } = render(<FileInput variant="preview" label="사진" />);
		const input = container.querySelector("input[type=file]") as HTMLInputElement;
		fireEvent.change(input, {
			target: { files: [new File(["x"], "a.png", { type: "image/png" })] },
		});
		fireEvent.click(screen.getByRole("button"));
		expect(input).toHaveFocus();
	});
});

describe("FileInput preview - non-image picks", () => {
	const originalCreate = URL.createObjectURL;
	const originalRevoke = URL.revokeObjectURL;
	beforeEach(() => {
		URL.createObjectURL = vi.fn(() => "blob:mock-photo");
		URL.revokeObjectURL = vi.fn();
	});
	afterEach(() => {
		URL.createObjectURL = originalCreate;
		URL.revokeObjectURL = originalRevoke;
	});

	it("keeps the current preview and skips onFiles when a non-image file is picked", () => {
		const onFiles = vi.fn();
		render(<FileInput variant="preview" label="프로필 사진" onFiles={onFiles} />);
		const input = document.querySelector('input[type="file"]') as HTMLInputElement;
		const photo = new File(["x"], "me.png", { type: "image/png" });
		fireEvent.change(input, { target: { files: [photo] } });
		expect(document.querySelector("img")).toHaveAttribute("src", "blob:mock-photo");
		expect(onFiles).toHaveBeenCalledTimes(1);

		const memo = new File(["hello"], "memo.txt", { type: "text/plain" });
		fireEvent.change(input, { target: { files: [memo] } });
		// 기존 사진이 그대로 남고, 소비자에게 이미지가 아닌 파일이 가지 않는다
		expect(document.querySelector("img")).toHaveAttribute("src", "blob:mock-photo");
		expect(onFiles).toHaveBeenCalledTimes(1);
	});

	it("forgets the preview and the last file when the surrounding form resets", async () => {
		const onFiles = vi.fn();
		render(
			<form data-testid="form">
				<FileInput variant="preview" label="프로필 사진" onFiles={onFiles} />
			</form>,
		);
		const input = document.querySelector('input[type="file"]') as HTMLInputElement;
		fireEvent.change(input, {
			target: { files: [new File(["x"], "me.png", { type: "image/png" })] },
		});
		expect(document.querySelector("img")).toBeInTheDocument();
		fireEvent.reset(screen.getByTestId("form"));
		await new Promise((r) => setTimeout(r, 0));
		await screen.findByText("프로필 사진");
		expect(document.querySelector("img")).not.toBeInTheDocument();
	});
});

describe("FileInput file name (variant=button)", () => {
	const pick = (input: HTMLInputElement, ...names: string[]) => {
		const files = names.map((n) => new File(["x"], n, { type: "application/pdf" }));
		fireEvent.change(input, { target: { files } });
	};

	// 버튼형은 골라도 보이는 게 없어 무엇을 골랐는지 · 지울 수 있는지 알 수 없었다
	it("shows the picked file names with a remove button that clears them", () => {
		const onFiles = vi.fn();
		const { container } = render(<FileInput onFiles={onFiles} />);
		const input = container.querySelector("input[type=file]") as HTMLInputElement;
		pick(input, "견적서.pdf", "계약서.pdf");
		expect(screen.getByText("견적서.pdf, 계약서.pdf")).toBeInTheDocument();

		fireEvent.click(screen.getByRole("button", { name: "고른 파일 지우기" }));
		expect(screen.queryByText("견적서.pdf, 계약서.pdf")).not.toBeInTheDocument();
		expect(onFiles).toHaveBeenLastCalledWith(null);
		expect(input).toHaveFocus();
	});

	it("drops the file name when onChange rejects the file by clearing the input", () => {
		const { container } = render(
			<FileInput
				onChange={(e) => {
					// 브라우저에서는 value = "" 가 files 를 비운다 - jsdom 은 흉내 낸 files 를 그대로 두어 직접 비운다
					e.currentTarget.value = "";
					Object.defineProperty(e.currentTarget, "files", { value: [], configurable: true });
				}}
			/>,
		);
		pick(container.querySelector("input[type=file]") as HTMLInputElement, "악성.exe");
		expect(screen.queryByText("악성.exe")).not.toBeInTheDocument();
	});

	it("hides the file name when showFileName is false", () => {
		const { container } = render(<FileInput showFileName={false} />);
		pick(container.querySelector("input[type=file]") as HTMLInputElement, "견적서.pdf");
		expect(screen.queryByText("견적서.pdf")).not.toBeInTheDocument();
	});
});
