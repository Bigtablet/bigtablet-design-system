"use client";

import { Image as ImageIcon, X } from "lucide-react";
import * as React from "react";
import { iconSize } from "../../../styles/icon";
import { renderSentences } from "../../../text";
import { cn, type SafeHTMLProps, useFormReset } from "../../../utils";
import { useLocaleText } from "../../system/locale-provider";
import { useFieldControl } from "../field";
import "./style.scss";

export type FileInputVariant = "button" | "preview";

export interface FileInputProps extends SafeHTMLProps<React.InputHTMLAttributes<HTMLInputElement>> {
	/** 파일 선택 버튼 라벨 / preview variant 빈 상태 텍스트 */
	label?: string;
	/** 파일 선택 시 호출되는 콜백 */
	onFiles?: (files: FileList | null) => void;
	/** 입력 필드 아래에 표시할 도움말 텍스트 (예: "PDF, DOC 파일만 업로드 가능합니다") */
	supportingText?: string;
	/** 이미지 파일 선택 시 64×64 썸네일을 버튼 아래 나열 (variant="button" 전용) */
	preview?: boolean;
	/**
	 * 표시 형태 (기본값: "button").
	 * - `"button"`: 일반 파일 선택 버튼. `preview=true` 면 아래에 작은 썸네일 표시.
	 * - `"preview"`: 큰 박스 안에 이미지 채움 (avatar / 이미지 업로더 패턴). 단일 이미지.
	 */
	variant?: FileInputVariant;
	/** variant="preview" 박스 크기 (px, 기본값: 160) */
	previewSize?: number;
	/**
	 * 고른 파일 이름과 지우기 버튼을 버튼 아래에 보인다 (기본값: true, variant="button" 전용).
	 * 파일 이름을 직접 그리는 화면이면 끈다 - 둘 다 그리면 이름이 두 번 보인다
	 */
	showFileName?: boolean;
}

/**
 * 파일 입력 컴포넌트를 렌더링한다.
 * 내부 input 변경을 감지해 파일 목록을 콜백으로 전달한다.
 * @param props 파일 입력 속성
 * @returns 렌더링된 파일 입력 UI
 */
export const FileInput = ({
	label: labelProp,
	onFiles,
	supportingText,
	preview = false,
	variant = "button",
	previewSize = 160,
	showFileName = true,
	className,
	disabled,
	accept,
	onChange,
	...props
}: FileInputProps) => {
	const t = useLocaleText();
	const label = labelProp ?? t("fileInput.label");
	const generatedInputId = React.useId();
	const helperId = React.useId();
	// Field 가 감싸면 그쪽 id 로 라벨이 연결된다.
	const field = useFieldControl();
	const inputId = field?.inputId ?? generatedInputId;
	const inputRef = React.useRef<HTMLInputElement>(null);
	const [previewUrls, setPreviewUrls] = React.useState<string[]>([]);
	// 버튼형은 파일을 골라도 보이는 게 없어 무엇을 골랐는지 · 지울 수 있는지 알 수 없었다
	const [fileNames, setFileNames] = React.useState<string[]>([]);
	// 최신 objectURL 목록을 동기적으로 추적 — unmount(특히 onFiles 안에서 부모가 동기 unmount 하는
	// 경우)에도 새로 만든 URL 까지 정리되도록 handleChange/handleRemove 에서 즉시 갱신.
	const previewUrlsRef = React.useRef<string[]>([]);
	/** 마지막으로 받은 파일 - 미리보기에 이미지가 아닌 파일을 고르면 input 을 이 값으로 되돌린다 */
	const lastFilesRef = React.useRef<FileList | null>(null);
	// 감싼 <form> 이 reset 되면 네이티브 input 만 비고 미리보기 · 직전 파일 기억은 남았다 - 함께 비운다.
	// 기억이 남으면 이후 이미지가 아닌 파일을 골랐을 때 이미 지운 파일이 되살아났다
	useFormReset(inputRef, () => {
		lastFilesRef.current = null;
		for (const url of previewUrlsRef.current) URL.revokeObjectURL(url);
		previewUrlsRef.current = [];
		setPreviewUrls([]);
		setFileNames([]);
	});

	const isPreviewVariant = variant === "preview";
	const showPreview = isPreviewVariant || preview;

	/** 고른(또는 놓은) 파일로 미리보기를 만들고 onFiles 를 부른다 */
	const applyFiles = (files: FileList | null) => {
		// preview URL 생성 + ref 갱신을 onFiles/onChange 호출보다 먼저 — 부모가 onFiles 안에서
		// 동기 unmount 해도 ref 가 새 URL 을 이미 담고 있어 unmount cleanup 이 정리할 수 있도록.
		if (showPreview && files) {
			for (const url of previewUrls) {
				URL.revokeObjectURL(url);
			}

			const urls: string[] = [];
			// preview variant 는 단일 이미지만, button variant 는 모든 이미지 썸네일
			const limit = isPreviewVariant ? Math.min(1, files.length) : files.length;
			for (let i = 0; i < limit; i++) {
				const file = files[i];
				if (file?.type.startsWith("image/")) {
					urls.push(URL.createObjectURL(file));
				}
			}
			setPreviewUrls(urls);
			previewUrlsRef.current = urls;
		} else {
			for (const url of previewUrls) {
				URL.revokeObjectURL(url);
			}
			setPreviewUrls([]);
			previewUrlsRef.current = [];
		}

		setFileNames(files ? Array.from(files, (f) => f.name) : []);
		onFiles?.(files);
	};

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const input = e.currentTarget;
		// 미리보기 박스는 이미지만 받는다. 선택 창의 "모든 파일" 로 다른 파일을 고르면 기존 미리보기까지 말없이
		// 사라졌다 - 끌어다 놓기와 같이 무시하고, input 에도 직전 파일을 되돌려 폼 제출 값과 화면을 맞춘다
		const picked = input.files?.[0];
		if (isPreviewVariant && picked && !picked.type.startsWith("image/")) {
			if (lastFilesRef.current) input.files = lastFilesRef.current;
			else input.value = "";
			return;
		}
		lastFilesRef.current = input.files;
		applyFiles(input.files);
		// 사용자가 onChange 도 넘긴 경우 함께 호출 (back-compat)
		onChange?.(e);
		// 콜백이 검증에 실패해 input 을 비웠으면(value = "") 보이는 파일 이름도 따라 비운다
		if (!input.files?.length) setFileNames([]);
	};

	// 미리보기 박스에 파일을 끌어다 놓으면 받는다. 처리하는 곳이 없어 브라우저가 파일을 열며 폼이 날아갔다
	// (input 은 pointer-events:none, #986). 폼 제출에도 실리게 input 의 files 를 바꾼다.
	// ponytail: accept 는 preview 의 image/* 만 본다 - 임의 accept 패턴 검사는 필요해지면 더한다
	const handleDragOver = (e: React.DragEvent) => {
		if (disabled) return;
		e.preventDefault();
		e.dataTransfer.dropEffect = "copy";
	};
	const handleDrop = (e: React.DragEvent) => {
		e.preventDefault();
		if (disabled) return;
		const dropped = e.dataTransfer.files;
		const first = dropped[0];
		if (!first?.type.startsWith("image/")) return;
		const input = inputRef.current;
		// 미리보기 박스는 한 장이다 - multiple 이어도 첫 파일만 넘긴다. 보이지 않는 파일까지 소비자에게 가지 않게
		let files: FileList = dropped;
		if (dropped.length > 1 && typeof DataTransfer !== "undefined") {
			const one = new DataTransfer();
			one.items.add(first);
			files = one.files;
		}
		if (input && files instanceof FileList) {
			// input 의 change 로 흘려 보낸다 - 선택 경로와 같이 onFiles · onChange 가 한 번씩 불린다
			input.files = files;
			input.dispatchEvent(new Event("change", { bubbles: true }));
		} else {
			applyFiles(files);
		}
	};

	const handleRemove = (e: React.MouseEvent) => {
		e.preventDefault();
		e.stopPropagation();
		lastFilesRef.current = null;
		for (const url of previewUrls) {
			URL.revokeObjectURL(url);
		}
		setPreviewUrls([]);
		previewUrlsRef.current = [];
		setFileNames([]);
		if (inputRef.current) {
			inputRef.current.value = "";
			// 지우기 버튼이 사라진다 - 포커스를 입력으로 옮긴다. 두면 body 로 떨어졌다 (#986)
			inputRef.current.focus();
		}
		onFiles?.(null);
	};

	// unmount 시 남은 objectURL 정리 (변경 시 revoke 는 handleChange/handleRemove 가 담당)
	React.useEffect(() => {
		return () => {
			for (const url of previewUrlsRef.current) {
				URL.revokeObjectURL(url);
			}
		};
	}, []);

	const hasImage = previewUrls.length > 0;
	const rootClassName = cn(
		"file_input",
		`file_input_variant_${variant}`,
		isPreviewVariant && hasImage && "file_input_variant_preview_filled",
		disabled && "file_input_disabled",
		className,
	);

	return (
		<div className={rootClassName}>
			<input
				{...props}
				ref={inputRef}
				id={inputId}
				type="file"
				className="file_input_control"
				disabled={disabled}
				accept={isPreviewVariant ? (accept ?? "image/*") : accept}
				aria-describedby={
					[field?.describedBy, supportingText ? helperId : undefined].filter(Boolean).join(" ") ||
					undefined
				}
				aria-invalid={field?.invalid || undefined}
				// 네이티브 input 이라 aria-required 대신 required 를 쓴다 - 폼 제출 검증까지 붙는다.
				required={field ? field.required || undefined : props.required}
				onChange={handleChange}
			/>

			{isPreviewVariant ? (
				<label
					htmlFor={inputId}
					className="file_input_label"
					style={{ width: previewSize, height: previewSize }}
					onDragOver={handleDragOver}
					onDrop={handleDrop}
				>
					{hasImage ? (
						// biome-ignore lint/performance/noImgElement: framework-agnostic DS - host app should swap with next/image if needed
						<img src={previewUrls[0]} alt="" className="file_input_preview_image" />
					) : (
						<span className="file_input_preview_empty">
							<ImageIcon size={iconSize.xl} aria-hidden="true" />
							<span className="file_input_preview_empty_text">{label}</span>
						</span>
					)}
				</label>
			) : (
				<label htmlFor={inputId} className="file_input_label">
					{label}
				</label>
			)}

			{isPreviewVariant && hasImage && !disabled && (
				<button
					type="button"
					className="file_input_preview_remove"
					onClick={handleRemove}
					aria-label={t("fileInput.removeImage")}
				>
					<X size={iconSize.xs} aria-hidden="true" />
				</button>
			)}

			{!isPreviewVariant && showFileName && fileNames.length > 0 && (
				<span className="file_input_selected">
					<span className="file_input_file_name" title={fileNames.join(", ")}>
						{fileNames.join(", ")}
					</span>
					{!disabled && (
						<button
							type="button"
							className="file_input_file_remove"
							onClick={handleRemove}
							aria-label={t("fileInput.removeFile")}
						>
							<X size={iconSize.xs} aria-hidden="true" />
						</button>
					)}
				</span>
			)}

			{supportingText && (
				<span id={helperId} className="file_input_helper">
					{renderSentences(supportingText)}
				</span>
			)}

			{/* button variant + preview=true: 버튼 아래 작은 썸네일들 */}
			{!isPreviewVariant && previewUrls.length > 0 && (
				<div className="file_input_preview">
					{previewUrls.map((url) => (
						// biome-ignore lint/performance/noImgElement: framework-agnostic DS - host app should swap with next/image if needed
						<img key={url} src={url} alt="" className="file_input_preview_img" />
					))}
				</div>
			)}
		</div>
	);
};
