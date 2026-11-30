import { t } from "./locale.js";
import { afterExit } from "./overlay.js";
import { Sentences } from "./sentences.js";
import { $$ } from "./utils.js";

/* ========================================
     Toast Component
     ======================================== */

/** 동시에 떠 있는 토스트 수 - React `ToastProvider` 의 maxCount 기본값과 같다 */
const TOAST_MAX_COUNT = 5;

// lucide 아이콘 - React Toast 의 TONE_ICONS(iconSize.md = 18) · X(iconSize.xs = 14) 와 같은 path
const toastSvg = (size, body) =>
	`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" ` +
	`stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const TOAST_ICONS = {
	success: toastSvg(18, '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>'),
	error: toastSvg(18, '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>'),
	warning: toastSvg(
		18,
		'<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/>' +
			'<path d="M12 9v4"/><path d="M12 17h.01"/>',
	),
	info: toastSvg(18, '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>'),
	neutral: toastSvg(
		18,
		'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
	),
};
const TOAST_CLOSE_ICON = toastSvg(14, '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>');

/** 공지 문구를 남겨 두는 시간 - 읽힌 뒤 비워 리전을 훑을 때 토스트 안 메시지와 겹치지 않게 (React 와 같음) */
const ANNOUNCE_MS = 1000;
/** 공지 영역을 막 만든 뒤 첫 공지까지 기다리는 시간 - 라이브 리전은 내용보다 먼저 DOM 에 있어야 한다 */
const ANNOUNCE_WARMUP_MS = 100;
/**
 * 토스트가 하나라도 있을 때만 리전을 이름 있는 랜드마크로 둔다 - 비어 있으면 스크린리더 랜드마크 목록에
 * 빈 "알림" 이 남았다 (#1059, React 와 같음). 공지 영역(announcer)은 첫 알림을 위해 그대로 둔다
 */
function syncLandmark(region) {
	if (region.querySelector(":scope > .bt-toast")) {
		region.setAttribute("role", "region");
		region.setAttribute("aria-label", region.dataset.btLabel);
	} else {
		region.removeAttribute("role");
		region.removeAttribute("aria-label");
	}
}

/**
 * 문구 한 줄을 공지 영역에 넣고 잠시 뒤 뺀다. 그 사이 토스트가 닫혔으면(isClosed) 넣지 않는다.
 * 리전의 `_btPending` 이 있으면(공지 영역을 막 만들었다) 거기 모았다가 준비되면 호출 순서대로 넣는다
 */
function announce(region, announcer, line, isClosed) {
	if (region._btPending) {
		region._btPending.push(() => announce(region, announcer, line, isClosed));
		return;
	}
	if (isClosed() || !announcer) return;
	announcer.appendChild(line);
	setTimeout(() => line.remove(), ANNOUNCE_MS);
}

/**
 * 토스트를 띄운다 (React `useToast().show*` 의 Vanilla 대응). 오른쪽 아래에 최신이 맨 아래(모서리 쪽)로
 * 쌓이고(`<html data-bt-toast-placement="top-right">` 면 넓은 화면에서 오른쪽 위, 최신이 맨 위), 최대
 * 5개를 넘은 오래된 것은 모서리 반대쪽 끝에서 퇴출 모션으로 내보낸다. 막대가 다 줄면 닫히고, 포인터를
 * 올리거나 키보드 포커스가 있으면 멈춘다(WCAG 2.2.1 - CSS).
 *
 * @param {string} message - 본문 (텍스트로 넣는다 - HTML 은 해석하지 않는다)
 * @param {"success"|"error"|"warning"|"info"|"neutral"} [tone="neutral"]
 * @param {Object} [options]
 * @param {string} [options.id] - 같은 id 의 토스트가 떠 있으면 새로 쌓지 않고 그 자리에서 내용을 바꾸고
 *   남은 시간을 다시 센다. 문구는 화면 낭독기에 다시 알린다 (React `ToastOptions.id` 와 같음, #1154).
 *   id 가 없어도 같은 tone · 같은 문구(액션 없는 것끼리)가 떠 있으면 그것을 갱신한다
 * @param {number} [options.duration=3000] - 자동 닫힘까지 ms (`error` 는 기본 6000). `Infinity`(또는 0 이하)면 닫기 버튼·dismiss 로만 닫힌다
 * @param {{label: string, onClick: Function}} [options.action] - 메시지 옆 텍스트 버튼. 누르면 실행 후 닫힌다
 * @param {string} [options.closeLabel="닫기"] - 닫기 버튼 aria-label
 * @param {string} [options.regionLabel="알림"] - 토스트 리전 이름. 리전을 처음 만들 때만 쓴다
 * @returns {{dismiss: Function}}
 */
/** 모르는 tone 은 neutral - `in` 이 아니라 keys 라 "toString" 같은 상속 키도 거른다 */
const toneOf = (tone) => (Object.keys(TOAST_ICONS).includes(tone) ? tone : "neutral");

export function Toast(message, tone = "neutral", options = {}) {
	const { id, regionLabel = t("toast.region") } = options;

	let region = document.querySelector(".bt-toast-container");
	if (!region) {
		region = document.createElement("div");
		region.className = "bt-toast-container";
		document.body.appendChild(region);
	}
	// 랜드마크 이름은 토스트가 있을 때만 붙인다(syncLandmark) - 서버가 그린 리전이면 그 이름을 이어 쓴다
	if (!region.dataset.btLabel)
		region.dataset.btLabel = region.getAttribute("aria-label") || regionLabel;
	// 리전은 랜드마크일 뿐 라이브 리전이 아니다 - 예전에는 aria-live 로 항목 전체(버튼 포함)를 감싸고 안쪽
	// 메시지가 다시 status · alert 라 라이브 리전이 겹쳤다 (#994). 공지는 안쪽 숨은 영역 둘이 맡는다.
	// 예전 버전이 만든(또는 서버가 그린) 리전에도 붙인다
	region.removeAttribute("aria-live");
	region.removeAttribute("aria-atomic");
	for (const role of ["status", "alert"]) {
		if (region.querySelector(`:scope > .bt-toast__announcer[role="${role}"]`)) continue;
		const announcer = document.createElement("div");
		announcer.className = "bt-toast__announcer";
		announcer.setAttribute("role", role);
		region.appendChild(announcer);
		// 방금 만들었다 - 준비될 때까지 들어오는 공지는 순서대로 모았다가 넣는다
		if (!region._btPending) {
			const pending = [];
			region._btPending = pending;
			setTimeout(() => {
				delete region._btPending;
				for (const run of pending) run();
			}, ANNOUNCE_WARMUP_MS);
		}
	}

	// 같은 id 가 떠 있으면 그 자리에서 갱신한다 - 같은 문구를 다섯 번 쌓아도 정보가 늘지 않는다 (#1154)
	const live = () => $$('.bt-toast:not([data-state="closed"])', region);
	// id 가 없어도 같은 톤 · 같은 문구면 합친다 - 액션이 붙은 것은 되돌릴 대상이 달라 합치지 않는다 (React 와 같음)
	const existing =
		id != null
			? live().find((el) => el._btId === id)
			: !options.action &&
				live().find(
					(el) => !el._btHasAction && el._btTone === toneOf(tone) && el._btMessage === message,
				);
	if (existing) {
		existing._btRender(message, tone, options);
		// 스크롤된 목록 위쪽에 있던 것이면 갱신된 내용이 보이게
		existing.scrollIntoView?.({ block: "nearest" });
		return { dismiss: existing._btDismiss };
	}

	const item = document.createElement("div");
	item.className = "bt-toast";
	item.dataset.state = "open";
	item._btId = id;

	let closing = false;
	/** 지금 내용의 공지 문구 - 갱신하면 바뀐다 */
	let line = null;

	function render(message, tone, options) {
		const safeTone = toneOf(tone);
		const {
			duration = safeTone === "error" ? 6000 : 3000,
			action,
			closeLabel = t("toast.close"),
		} = options;
		item._btTone = safeTone;
		item._btMessage = message;
		item._btHasAction = Boolean(action);
		// 갱신은 안쪽을 새로 그린다 - 닫기 버튼에 있던 포커스는 새 닫기 버튼으로 옮긴다
		const hadFocus = item.contains(document.activeElement);

		// 메시지는 토스트 안에 남긴다 - 리전을 훑을 때 버튼이 어느 메시지에 붙었는지 알 수 있게. 공지는 숨은
		// 공지 영역이 따로 하고, 그 문구는 읽힌 뒤 비워 두 번 나오지 않는다 (React 와 같음, #994)
		item.innerHTML =
			'<div class="bt-toast__live">' +
			`<span class="bt-toast__icon bt-toast__icon--${safeTone}" aria-hidden="true">${TOAST_ICONS[safeTone]}</span>` +
			'<span class="bt-toast__message"></span></div>';
		// React Toast `message` 와 같은 문장 단위 줄바꿈 (#1139) - 글자로만 넣는다
		Sentences.set(item.querySelector(".bt-toast__message"), message);

		// 문구만 공지 영역에 넣는다 - 닫기 · 액션 버튼 이름이 섞이지 않는다. error 는 alert 쪽(assertive).
		// 공지 영역이 준비되기 전에 닫혔거나 다시 갱신됐으면 넣지 않는다 - 지난 문구가 늦게 공지되고 영역에 남았다
		line?.remove();
		const current = document.createElement("p");
		current.textContent = message;
		line = current;
		announce(
			region,
			region.querySelector(
				`.bt-toast__announcer[role="${safeTone === "error" ? "alert" : "status"}"]`,
			),
			current,
			() => closing || line !== current,
		);

		if (action) {
			const actionBtn = document.createElement("button");
			actionBtn.type = "button";
			actionBtn.className = "bt-toast__action";
			actionBtn.textContent = action.label;
			actionBtn.addEventListener("click", () => {
				// 퇴출 모션 동안 버튼이 남아 있다 - 연타로 되돌리기가 두 번 돌지 않게
				if (closing) return;
				// onClick 이 throw 해도 닫는다 - 남으면 다시 눌러 콜백이 두 번 돈다
				try {
					action.onClick?.();
				} finally {
					dismiss();
				}
			});
			item.appendChild(actionBtn);
		}

		const closeBtn = document.createElement("button");
		closeBtn.type = "button";
		closeBtn.className = "bt-toast__close";
		closeBtn.setAttribute("aria-label", closeLabel);
		closeBtn.innerHTML = TOAST_CLOSE_ICON;
		closeBtn.addEventListener("click", dismiss);
		item.appendChild(closeBtn);

		// Infinity 는 CSS 시간으로 쓸 수 없고, 막대가 없어야 "저절로 안 닫힌다" 가 눈에도 보인다.
		// 0 이하도 같다 - 0ms 막대는 뜨자마자 닫혀 토스트가 보이지도 않았다 (#1071, React 와 같음).
		// 막대를 새로 만들어 넣으므로 갱신하면 남은 시간을 처음부터 다시 센다
		if (Number.isFinite(duration) && duration > 0) {
			const progress = document.createElement("div");
			progress.className = `bt-toast__progress bt-toast__progress--${safeTone}`;
			progress.style.setProperty("--bt-toast-duration", `${duration}ms`);
			progress.setAttribute("aria-hidden", "true");
			progress.addEventListener("animationend", dismiss);
			item.appendChild(progress);
		}

		if (hadFocus) closeBtn.focus();
	}

	function dismiss() {
		if (closing) return;
		closing = true;
		// 포커스가 이 토스트 안이면(닫기 버튼 Enter 등) 걷힐 때 body 로 떨어지지 않게 이웃 토스트의
		// 닫기 버튼으로 넘긴다 - DOM 다음(최신 쪽) 우선 (React 와 같음, WCAG 2.4.3). 아래 배치에서는 아래쪽,
		// 위 배치(column-reverse)에서는 위쪽 이웃이다 - 보이는 방향이 아니라 읽는 순서를 따른다
		if (item.contains(document.activeElement)) {
			const closes = $$('.bt-toast:not([data-state="closed"]) .bt-toast__close', region);
			const index = closes.findIndex((el) => item.contains(el));
			(closes[index + 1] || closes[index - 1])?.focus();
		}
		// 닫히면서 높이도 접는다 - auto 에서는 transition 이 안 돌아 지금 높이를 먼저 박고, 그 값을 스타일에
		// 반영(offsetHeight 읽기)한 뒤 닫는다. 자리를 한 번에 비우면 남은 토스트가 한 칸씩 순간 이동했다
		// (#1154, CSS 는 _toast.scss 의 [data-state="closed"]). 인라인 height 는 CSS 의 0 을 이겨서 변수로 넘긴다
		item.style.setProperty("--bt-toast-height", `${item.offsetHeight}px`);
		void item.offsetHeight;
		item.dataset.state = "closed";
		line?.remove();
		// 사라지는 중인 버튼에 Tab·스크린리더가 닿지 않게
		item.setAttribute("inert", "");
		afterExit([item], () => {
			item.remove();
			syncLandmark(region);
		});
	}

	render(message, tone, options);
	item._btRender = render;
	item._btDismiss = dismiss;
	// 최신을 끝에 붙인다 - 기본(아래) 배치에서 모서리 쪽이라 읽는 순서와 보이는 순서가 같다. 위 배치는
	// CSS 가 column-reverse 로 뒤집는다. 예전에는 늘 맨 앞에 붙여 아래 배치에서 묶음이 출렁였다 (#1154)
	region.appendChild(item);
	// 묶음이 화면보다 길어 스크롤되면 방금 뜬 토스트가 보이게 - 끝에 붙어 아래 배치에서는 잘린 쪽이다 (#1000).
	// jsdom 에는 없다
	item.scrollIntoView?.({ block: "nearest" });
	syncLandmark(region);
	// 넘친 오래된 것(앞쪽)은 잘라내지 않고 같은 퇴출 경로로 내보낸다 - 안의 포커스가 body 로 떨어지지 않게
	for (const el of live().slice(0, -TOAST_MAX_COUNT)) {
		el._btDismiss?.();
	}

	return { dismiss };
}
