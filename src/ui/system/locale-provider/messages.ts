/**
 * DS 가 스스로 렌더하는 모든 사용자 노출 문구. 컴포넌트 안에 흩어져 있던 기본값을 한곳에 모은다.
 *
 * 왜 한곳이어야 하나 - 소비자가 영어 화면을 만들려면 지금은 컴포넌트 **인스턴스마다** prop 을
 * 넘겨야 한다. `Modal` 을 40번 쓰는 앱이면 `closeLabel` 을 40번 적는다. 하나라도 빠지면 그
 * 화면만 한국어로 남는다.
 *
 * `{name}` 은 자리표시자다. 값은 `t(key, { name: … })` 로 채운다.
 */
export interface LocaleMessages {
	// ── display ─────────────────────────────────────────────────────────────
	"chip.remove": string; // {label}
	"copyButton.copied": string;
	"copyButton.copy": string;
	"copyButton.failed": string;
	"dataView.clearSearch": string;
	"dataView.clearSelection": string;
	"dataView.empty": string;
	"dataView.errorTitle": string;
	"dataView.retry": string;
	"dataView.search": string;
	"dataView.searchEmpty": string; // {query}
	"dataView.selectionSummary": string; // {count}
	"table.empty": string;
	"table.rowClickHint": string;
	"table.selectAll": string;
	"table.selectRow": string; // {index}

	// ── feedback ────────────────────────────────────────────────────────────
	"alert.cancel": string;
	"alert.confirm": string;
	"errorState.title": string;
	"inlineAlert.dismiss": string;
	"linearProgress.valueText": string; // {current} {total}
	"spinner.label": string;
	"toast.close": string;
	"toast.region": string;
	"topLoading.label": string;

	// ── forms ───────────────────────────────────────────────────────────────
	"combobox.empty": string;
	"combobox.idle": string;
	"combobox.loading": string;
	"combobox.placeholder": string;
	"datePicker.calendar": string;
	"datePicker.clear": string;
	"datePicker.day": string;
	"datePicker.maxDateSr": string; // {date}
	"datePicker.minDateSr": string; // {date}
	"datePicker.month": string;
	"datePicker.nextMonth": string;
	"datePicker.placeholder": string;
	"datePicker.prevMonth": string;
	"datePicker.rangeUntilTodaySr": string;
	"datePicker.year": string;
	"dateRange.end": string;
	"dateRange.endCleared": string;
	"dateRange.start": string;
	"dropdown.empty": string;
	"dropdown.placeholder": string;
	"dropdown.searchPlaceholder": string;
	"dropdown.selectedSummary": string; // {count}
	"fileInput.label": string;
	"fileInput.removeFile": string;
	"fileInput.removeImage": string;
	"filterBar.reset": string;
	"filterBar.submit": string;
	"form.errorSummary": string; // {count}
	"imageCropper.hint": string;
	"imageCropper.label": string;
	"imageCropper.noPanHint": string;
	"imageCropper.zoom": string;
	"imageCropper.zoomIn": string;
	"imageCropper.zoomOut": string;
	"otpInput.digit": string; // {index}
	"otpInput.label": string;
	"tagInput.added": string; // {names}
	"tagInput.addedWithNotes": string; // {names} {notes}
	"tagInput.atCap": string; // {max}
	"tagInput.duplicate": string; // {names}
	"tagInput.placeholder": string;
	"tagInput.removed": string; // {name}
	"textField.clear": string;
	"textField.passwordHide": string;
	"textField.passwordShow": string;
	"textarea.overLimit": string; // {max} {count}
	"timePicker.clear": string;
	"timePicker.hour": string;
	"timePicker.minute": string;
	"timePicker.rangeSr": string;
	"timeline.active": string;
	"timeline.done": string;
	"timeline.pending": string;

	// ── navigation ──────────────────────────────────────────────────────────
	"appShell.skipLink": string;
	"bottomNav.label": string;
	"breadcrumb.label": string;
	"navBar.label": string;
	"pagination.jumpInvalid": string; // {total}
	"pagination.jumpLabel": string; // {page} {total}
	"pagination.label": string;
	"pagination.next": string;
	"pagination.prev": string;
	"sidebar.label": string;
	"sidebar.toggle": string;
	"stepper.current": string;
	"stepper.done": string;

	// ── overlay ─────────────────────────────────────────────────────────────
	"drawer.close": string;
	"modal.close": string;
}

export type LocaleKey = keyof LocaleMessages;

/** 기본 카탈로그. 이 값이 각 컴포넌트의 기본 문구다 */
export const ko: LocaleMessages = {
	"chip.remove": "{label} 제거",
	"copyButton.copied": "복사됨",
	"copyButton.copy": "복사",
	"copyButton.failed": "복사하지 못했습니다",
	"dataView.clearSearch": "검색어 지우기",
	"dataView.clearSelection": "선택 해제",
	"dataView.empty": "데이터가 없습니다",
	"dataView.errorTitle": "불러오지 못했습니다",
	"dataView.retry": "다시 시도",
	"dataView.search": "검색",
	"dataView.searchEmpty": "'{query}' 검색 결과가 없습니다",
	"dataView.selectionSummary": "{count}개 선택됨",
	"table.empty": "데이터가 없습니다",
	"table.rowClickHint": "클릭 가능한 행",
	"table.selectAll": "전체 선택",
	"table.selectRow": "{index}번째 행 선택",

	"alert.cancel": "취소",
	"alert.confirm": "확인",
	"errorState.title": "문제가 발생했습니다",
	"inlineAlert.dismiss": "알림 닫기",
	"linearProgress.valueText": "{total}단계 중 {current}단계",
	"spinner.label": "로딩 중",
	"toast.close": "닫기",
	"toast.region": "알림",
	"topLoading.label": "페이지 로딩 중",

	"combobox.empty": "일치하는 항목이 없습니다",
	"combobox.idle": "검색어를 입력하세요",
	"combobox.loading": "검색 중",
	"combobox.placeholder": "검색해서 선택",
	"datePicker.calendar": "달력",
	"datePicker.clear": "날짜 지우기",
	"datePicker.day": "일",
	"datePicker.maxDateSr": "최대 날짜: {date}",
	"datePicker.minDateSr": "최소 날짜: {date}",
	"datePicker.month": "월",
	"datePicker.nextMonth": "다음 달",
	"datePicker.placeholder": "날짜 선택",
	"datePicker.prevMonth": "이전 달",
	"datePicker.rangeUntilTodaySr": "오늘까지 선택 가능",
	"datePicker.year": "년",
	"dateRange.end": "종료일",
	"dateRange.endCleared": "시작일이 종료일보다 늦어져 종료일을 비웠어요. 다시 골라 주세요",
	"dateRange.start": "시작일",
	"dropdown.empty": "결과 없음",
	"dropdown.placeholder": "선택…",
	"dropdown.searchPlaceholder": "검색…",
	"dropdown.selectedSummary": "{count}개 선택",
	"fileInput.label": "파일 선택",
	"fileInput.removeFile": "고른 파일 지우기",
	"fileInput.removeImage": "이미지 제거",
	"filterBar.reset": "초기화",
	"filterBar.submit": "검색",
	"form.errorSummary": "{count}개 항목을 확인해 주세요",
	"imageCropper.hint":
		"드래그하거나 가운데로 올 곳을 탭(또는 방향키)해 위치를, 휠·슬라이더로 배율을 맞추세요.",
	"imageCropper.label": "이미지 위치와 배율 조정",
	"imageCropper.noPanHint": "이미지가 뷰포트를 딱 채워 이동 여유가 없습니다.",
	"imageCropper.zoom": "배율",
	"imageCropper.zoomIn": "확대",
	"imageCropper.zoomOut": "축소",
	"otpInput.digit": "{index}번째 자리",
	"otpInput.label": "OTP 입력",
	"tagInput.added": "{names} 추가됨",
	"tagInput.addedWithNotes": "{names} 추가됨 ({notes})",
	"tagInput.atCap": "최대 {max}개까지 추가할 수 있습니다",
	"tagInput.duplicate": "{names} 이미 있음",
	"tagInput.placeholder": "입력 후 Enter",
	"tagInput.removed": "{name} 제거됨",
	"textField.clear": "지우기",
	"textField.passwordHide": "비밀번호 숨기기",
	"textField.passwordShow": "비밀번호 표시",
	"textarea.overLimit": "글자 수 한도 {max}자를 넘었습니다 (지금 {count}자)",
	"timePicker.clear": "시각 지우기",
	"timePicker.hour": "시",
	"timePicker.minute": "분",
	"timePicker.rangeSr": "{min} 부터 {max} 까지 선택 가능",
	"timeline.active": "진행 중",
	"timeline.done": "완료",
	"timeline.pending": "대기",

	"appShell.skipLink": "본문으로 건너뛰기",
	"bottomNav.label": "주요 메뉴",
	"breadcrumb.label": "현재 위치",
	"navBar.label": "상단 메뉴",
	"pagination.jumpInvalid": "1–{total} 사이 숫자를 적어 주세요",
	"pagination.jumpLabel": "현재 {page}쪽 - 이동할 쪽 번호 (1–{total})",
	"pagination.label": "페이지 이동",
	"pagination.next": "다음 페이지",
	"pagination.prev": "이전 페이지",
	"sidebar.label": "사이드 메뉴",
	"sidebar.toggle": "사이드바 토글",
	"stepper.current": "현재 단계",
	"stepper.done": "완료",

	"drawer.close": "닫기",
	"modal.close": "닫기",
};

/** 영어 카탈로그. `<LocaleProvider locale="en">` 로 고른다 */
export const en: LocaleMessages = {
	"chip.remove": "Remove {label}",
	"copyButton.copied": "Copied",
	"copyButton.copy": "Copy",
	"copyButton.failed": "Couldn't copy",
	"dataView.clearSearch": "Clear search",
	"dataView.clearSelection": "Clear selection",
	"dataView.empty": "No data",
	"dataView.errorTitle": "Could not load",
	"dataView.retry": "Try again",
	"dataView.search": "Search",
	"dataView.searchEmpty": "No results for '{query}'",
	"dataView.selectionSummary": "{count} selected",
	"table.empty": "No data",
	"table.rowClickHint": "Clickable row",
	"table.selectAll": "Select all",
	"table.selectRow": "Select row {index}",

	"alert.cancel": "Cancel",
	"alert.confirm": "OK",
	"errorState.title": "Something went wrong",
	"inlineAlert.dismiss": "Dismiss",
	"linearProgress.valueText": "Step {current} of {total}",
	"spinner.label": "Loading",
	"toast.close": "Close",
	"toast.region": "Notifications",
	"topLoading.label": "Loading page",

	"combobox.empty": "No matches",
	"combobox.idle": "Type to search",
	"combobox.loading": "Searching",
	"combobox.placeholder": "Search to select",
	"datePicker.calendar": "Calendar",
	"datePicker.clear": "Clear date",
	"datePicker.day": "Day",
	"datePicker.maxDateSr": "Latest date: {date}",
	"datePicker.minDateSr": "Earliest date: {date}",
	"datePicker.month": "Month",
	"datePicker.nextMonth": "Next month",
	"datePicker.placeholder": "Select date",
	"datePicker.prevMonth": "Previous month",
	"datePicker.rangeUntilTodaySr": "Selectable up to today",
	"datePicker.year": "Year",
	"dateRange.end": "End date",
	"dateRange.endCleared":
		"The end date was cleared because it fell before the new start date. Pick it again",
	"dateRange.start": "Start date",
	"dropdown.empty": "No results",
	"dropdown.placeholder": "Select…",
	"dropdown.searchPlaceholder": "Search…",
	"dropdown.selectedSummary": "{count} selected",
	"fileInput.label": "Choose file",
	"fileInput.removeFile": "Remove selected file",
	"fileInput.removeImage": "Remove image",
	"filterBar.reset": "Reset",
	"filterBar.submit": "Search",
	"form.errorSummary": "Check {count} fields",
	"imageCropper.hint":
		"Drag, or tap the spot to center (or use arrow keys) to move; wheel or slider to zoom.",
	"imageCropper.label": "Adjust image position and zoom",
	"imageCropper.noPanHint": "The image fills the viewport exactly, so there is no room to move it.",
	"imageCropper.zoom": "Zoom",
	"imageCropper.zoomIn": "Zoom in",
	"imageCropper.zoomOut": "Zoom out",
	"otpInput.digit": "Digit {index}",
	"otpInput.label": "One-time code",
	"tagInput.added": "{names} added",
	"tagInput.addedWithNotes": "{names} added ({notes})",
	"tagInput.atCap": "You can add up to {max}",
	"tagInput.duplicate": "{names} already added",
	"tagInput.placeholder": "Type and press Enter",
	"tagInput.removed": "{name} removed",
	"textField.clear": "Clear",
	"textField.passwordHide": "Hide password",
	"textField.passwordShow": "Show password",
	"textarea.overLimit": "Over the {max}-character limit ({count} now)",
	"timePicker.clear": "Clear time",
	"timePicker.hour": "Hour",
	"timePicker.minute": "Minute",
	"timePicker.rangeSr": "Selectable from {min} to {max}",
	"timeline.active": "In progress",
	"timeline.done": "Done",
	"timeline.pending": "Pending",

	"appShell.skipLink": "Skip to main content",
	"bottomNav.label": "Main menu",
	"breadcrumb.label": "Breadcrumb",
	"navBar.label": "Top menu",
	"pagination.jumpInvalid": "Enter a page from 1 to {total}",
	"pagination.jumpLabel": "Page {page} - go to page (1–{total})",
	"pagination.label": "Pagination",
	"pagination.next": "Next page",
	"pagination.prev": "Previous page",
	"sidebar.label": "Side menu",
	"sidebar.toggle": "Toggle sidebar",
	"stepper.current": "Current step",
	"stepper.done": "Completed",

	"drawer.close": "Close",
	"modal.close": "Close",
};

export const catalogs = { ko, en } as const;

export type LocaleName = keyof typeof catalogs;
