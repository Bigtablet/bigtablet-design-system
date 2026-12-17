# Changelog

`@bigtablet/design-system` 의 모든 주요 변경 사항. / All notable changes.

이 문서는 [GitHub Releases](https://github.com/Bigtablet/bigtablet-design-system/releases) 를 기준으로 정리됩니다. 릴리즈는 `v*` 태그 푸시로 배포됩니다.

## [5.7.3](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v5.7.3) - 2026-12-17
- 저장소의 개발 의존성 보안 패치입니다 - Next.js 16.5.2(2026년 12월 보안 릴리스), 뮤테이션 테스트 도구의 vite 8.4.4. 배포되는 코드와 화면은 5.7.2 와 같습니다
- Next.js 를 쓰는 앱은 이 버전과 별개로 앱의 `next` 를 16.5.2(15.x 는 15.5.31) 이상으로 올려야 합니다

## [5.7.2](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v5.7.2) - 2026-12-14
- `Table` · `TextField` · `Dropdown` · `Combobox` · `TagInput` 의 `size` 설명에 기본값(`"md"`)을 적었습니다 - 에디터 자동완성과 문서 사이트 props 표에 보입니다
- 컴포넌트 · 토큰 소스의 주석에서 지금 값과 맞지 않던 크기 · 색 · 대비 수치를 바로잡고, 지난 버전 이야기만 하던 주석을 정리했습니다. 동작과 화면은 그대로입니다

## [5.7.1](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v5.7.1) - 2026-12-09
- SCSS `token` 을 `@use` 만 한 스타일시트에 `@keyframes bt_spin` · `@keyframes skeleton_loading` 과 섹션 주석이 한 벌씩 찍히던 것을 고쳤습니다 - 이제 `token` 을 가져오기만 하면 CSS 가 나오지 않고, keyframes 는 `token.spin` · `token.skeleton` 을 쓰는 스타일시트에만 한 번 들어갑니다. 화면은 그대로입니다

## [5.7.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v5.7.0) - 2026-12-08
- `Table` 에 `bordered` 를 추가했습니다(기본 `true`) - `false` 면 바깥 테두리와 모서리를 빼서, 이미 테두리가 있는 카드 안에 넣어도 선이 겹치지 않습니다. Vanilla 는 `.bt-table-wrap--borderless`
- `Drawer` 에 `padded` 를 추가했습니다(기본 `true`) - `false` 면 본문 여백을 빼서 목록 · 지도처럼 가장자리까지 채우는 내용을 넣을 수 있습니다
- SCSS 에 `token.spin` 믹스인을 추가했습니다 - 무한 회전 애니메이션이고, 모션 줄이기 설정에서는 멈추지 않고 2배로 느려집니다. 앱에서 따로 만든 회전 keyframes 를 대신합니다
- SCSS 에 `token.table_header_text` 믹스인을 추가했습니다 - 직접 만든 표의 머리줄을 `Table` 과 같은 색 · 글자로 맞춥니다(`$size: lg` 는 13px)
- SCSS 에 `token.input_no_zoom` 믹스인을 추가했습니다 - 앱이 직접 만든 입력칸에 쓰면 모바일 폭에서만 글자를 16px 로 키워, iOS Safari 가 포커스 때 화면을 확대하지 않습니다
- SCSS 에 `token.touch_target` 믹스인을 추가했습니다 - 터치 기기에서만 보이지 않는 누름 영역을 44×44 이상으로 넓힙니다. 보이는 크기와 배치는 그대로입니다
- (렌더 변경) 라이트 테마 본문 글자(`text-body`)가 #666 에서 #444 로 진해졌습니다 - 보조 글자(caption)와 구분되지 않던 것을 고쳤습니다. 기본 토큰 `neutral-750` 을 추가했고, 다크 테마는 그대로입니다
- (렌더 변경) `Table` 머리줄이 본문보다 작고 옅어졌습니다 - 보조색 · 12px(lg 는 13px). 정렬 가능한 머리줄은 마우스를 올려도 AA 대비를 지킵니다. React · Vanilla
- (렌더 변경) 아래쪽 `Drawer` 가 내용 높이만큼만 열립니다(기본 `size` 가 `"auto"`) - 화면 위 48px 은 늘 남아 바깥을 눌러 닫을 수 있고, 넘치면 본문만 스크롤됩니다. 패널 아래에 iPhone 홈 인디케이터 여백이 들어갑니다. 왼쪽 · 오른쪽 Drawer 는 360px 그대로입니다
- (렌더 변경) 모바일 폭에서 입력칸 글자가 16px 입니다 - iOS Safari 가 포커스 때 화면을 확대하던 것을 막습니다. 대상: TextField · Textarea · Combobox · TagInput · OtpInput · Dropdown 검색 · Pagination 이동 입력, Vanilla TextField · Dropdown 검색 · Pagination 이동 입력 · DatePicker 선택칸. 데스크톱 크기는 그대로입니다
- (렌더 변경) `Tabs` 가 줄보다 넓으면 페이지를 넓히지 않고 탭 줄 안에서 가로로 스크롤됩니다. 선택된 탭이 칸 밖에 있으면 보이도록 줄을 밀어 줍니다
- (렌더 변경) 터치 기기에서는 hover 모양이 나오지 않습니다 - 탭한 뒤 카드가 떠오른 채로, 버튼이 눌린 색으로 남던 것과 `Toast` 를 한 번 탭하면 자동 닫힘 타이머가 멈추던 것을 고쳤습니다. 마우스가 있는 기기는 그대로입니다. React · Vanilla
- (렌더 변경) 모바일에서 `AppShell` 최소 높이와 `Hero` `height="full"` 이 주소창을 뺀 화면 높이에 맞습니다 - 짧은 페이지도 스크롤되고 히어로 아래가 주소창 밑으로 잘리던 것을 고쳤습니다. React · Vanilla
- (렌더 변경) `Alert` 가 화면 가장자리에서 16px 떨어지고, 메시지가 길면 제목 · 버튼은 남긴 채 메시지만 스크롤됩니다 - 좁은 화면에서 화면 끝에 붙거나 넘치던 것, 긴 메시지가 화면 밖으로 잘리던 것을 고쳤습니다. 넘치는 메시지는 Tab 으로 닿아 키보드로 스크롤할 수 있습니다. React · Vanilla
- (렌더 변경) `Toast` 가 기기 안전 영역(홈 인디케이터 · 노치)을 피합니다 - `viewport-fit=cover` 앱에서 BottomNav 가 없을 때 홈 인디케이터 위에 겹치던 것을 고쳤습니다. BottomNav 가 있으면 지금과 같습니다. React · Vanilla
- `Popover` · `Menu` · `Tooltip` · `Dropdown` · `Combobox` 목록과 `Modal` · `Drawer` 본문, `Sidebar` 메뉴가 끝까지 스크롤해도 뒤 페이지를 스크롤하지 않습니다. React · Vanilla
- 터치 기기에서 `Pagination` 버튼과 `Switch` 의 누름 영역이 44×44 이상입니다(보이는 크기는 그대로). `Chip` 은 칩 높이 전체가 눌립니다 - 작은 칩은 가운데 16px 만 반응했습니다

## [5.6.1](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v5.6.1) - 2026-12-08
- (렌더 변경) `Skeleton variant="line"` 과 `skeleton_line` 믹스인이 `line-height: normal` 자리에서도 실제 글자와 같은 높이를 갖습니다 - 줄 높이를 정하는 폭 0 글자가 Pretendard 에 없어 시스템 글꼴로 그려지면서 줄이 1px 커지던 것을 고쳤습니다. 줄 높이를 토큰으로 고정한 자리는 그대로입니다

## [5.6.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v5.6.0) - 2026-12-08
- `Skeleton` 에 `variant="line"` 을 추가했습니다 - 글자 한 줄과 같은 높이와 기준선을 가져서, 로딩이 끝나 글자로 바뀌어도 줄 높이와 정렬이 흔들리지 않습니다. 막대는 줄 가운데에 12px 로 그려지고, 높이는 감싼 요소의 `line-height` 를 따릅니다. Vanilla 는 `.skeleton--line` 을 씁니다. SCSS 에서는 `skeleton_line` 믹스인으로 같은 모양을 만들 수 있고, 모션 줄이기 설정을 켜면 반짝임이 멈춥니다
- SCSS 에 `control_in_line` 믹스인을 추가했습니다 - 표 셀처럼 글자 한 줄 높이로 정해진 행 안에 버튼을 넣어도 행이 커지지 않도록, 넘치는 높이만큼 위아래 여백을 음수로 맞춥니다. compact 폭에서 버튼이 커지는 것도 반영합니다. 작은 표 셀(sm)에서는 compact 폭일 때 3px 넘칩니다

## [5.5.1](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v5.5.1) - 2026-12-07
- (렌더 변경) `Dropdown` · `Combobox`(React · Vanilla) 목록이 마우스로 가리킨 옵션을 따라 스크롤하지 않습니다 - 반쯤 잘린 옵션에 마우스를 올리면 목록이 커서 밑에서 움직이던 것을 고쳤습니다. 방향키로 옮길 때는 지금처럼 활성 옵션이 보이도록 스크롤합니다

## [5.5.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v5.5.0) - 2026-12-03
- `Field` 에 `success` 를 추가했습니다 - 라벨의 필수 표시(*)가 체크로 바뀌고 라벨 · 도움말이 성공 색이 되며, 안의 `TextField` 테두리도 성공 색이 됩니다. 도움말 문구는 그대로라 통과해도 줄 높이가 변하지 않습니다. `error` 가 함께 있으면 에러가 이깁니다
- `Field` 에 `reserveMessageLine` 을 추가했습니다 - 도움말도 에러도 없을 때 문구 한 줄 자리를 비워 두어, 입력 중에 에러나 안내가 붙어도 아래 칸이 밀리지 않습니다. 비운 자리는 보조기기가 읽지 않습니다. 두 줄 이상인 문구는 그만큼 늘어나니 한 줄 문구를 쓰는 칸에 켭니다
- (렌더 변경) `Field` 에 `error` 를 주면 이제 모든 값 입력의 칸이 에러 색이 됩니다 - 지금까지는 `TextField` 만 테두리가 바뀌고 나머지는 `aria-invalid` 만 받아 문구만 빨갛고 칸은 평소 모양이었습니다. 대상: `Dropdown` · `Combobox` · `TagInput` · `Textarea` · `FileInput` · `OtpInput` · `Checkbox` · `Radio` · `RadioGroup` · `SegmentedControl` · `DatePicker` · `TimePicker` · `DateRangePicker`. 비활성 칸은 비활성 모양을 유지하고, `SegmentedControl` 은 크기가 변하지 않도록 트랙 안쪽 선으로 그립니다
- (렌더 변경) `Sidebar`(React · Vanilla) 가 화면 높이에 붙어 있습니다 - 예전에는 AppShell 없이 쓰면 긴 페이지에서 본문 길이만큼 늘어나거나 문서와 같이 올라가 아래가 비었습니다. 메뉴가 넘치면 메뉴 영역 안에서 스크롤됩니다. AppShell 의 사이드바 칸도 같은 `100dvh` 로 맞췄습니다
- (렌더 변경) 달력형 `DatePicker` 의 에러 테두리가 마우스를 올리면 사라지던 것을 고쳤고, 색을 `TextField` 와 같은 에러 색으로 맞췄습니다

## [5.4.1](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v5.4.1) - 2026-12-03
- (렌더 변경) 제목 없이 연 `Modal` 에서 본문이 닫기 버튼 아래에서 시작합니다 - 스크롤바 윗부분과 맨 위 입력 칸 모서리가 X 밑으로 들어가던 것을 고쳤습니다. 설명만 있으면 제목처럼 X 옆을 비킵니다

## [5.4.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v5.4.0) - 2026-12-02
- `Combobox` · `DatePicker` · `MonthPicker` · `TimePicker` · `DateRangePicker` · `OtpInput` 에 `defaultValue` 를 추가했습니다 - `value` prop 을 빼면 비제어형으로 동작하고, 감싼 `<form>` 이 reset 되면 `defaultValue` 로 돌아갑니다. 이 여섯은 `value` 키가 **있으면** 제어형입니다(`value={undefined}` 는 제어형 · 빈 값). 날짜 · 시각 컴포넌트의 `onValueChange` 는 선택 prop 이 됐습니다
- 크기 단계를 맞췄습니다 - `Checkbox` 에 `size`(sm · md · lg), `Switch` · `SegmentedControl` · `Tabs` · `IconButton` · `CopyButton` 에 `lg`, `TimePicker` · `DateRangePicker` 에 `size` 를 추가했습니다
- `Sidebar` · `NavBar` 에 `navLabel` 을 추가했습니다 - 메뉴 영역 이름이 기본 "사이드 메뉴" · "상단 메뉴" 로 붙습니다. Vanilla `Sidebar()` 도 `navLabel` · `data-nav-label` 로 같습니다
- 입력칸 테두리 토큰 `color_border_input` · `color_border_input_hover`(CSS 변수 `--bt-color-border-input` · `--bt-color-border-input-hover`)를 추가했습니다
- (렌더 변경) 입력칸 테두리가 배경 대비 3:1 이상으로 진해졌습니다 - TextField · Textarea · Dropdown 계열 · Combobox · TagInput · OtpInput, Vanilla TextField · Dropdown · DatePicker
- (렌더 변경) 비활성 입력칸이 `variant` 와 무관하게 한 모양입니다 - 흐린 배경 + 옅은 테두리 + 한 번만 흐린 글자. TextField · Textarea 는 글자를 두 번 흐려 값이 거의 안 보이던 것이 읽히게 됐고, filled 비활성에는 옅은 테두리가 생깁니다. Dropdown 계열 · DatePicker 달력형 · Vanilla 도 같습니다
- (렌더 변경) `Switch` 기본 크기가 sm 에서 md 가 됐습니다. 예전 크기는 `size="sm"` · Vanilla `.bt-switch--sm`
- (렌더 변경) `Radio` 원이 md 24px(sm 20 · lg 28)이 되고 배치가 `Checkbox` 와 같아졌습니다. Vanilla `.bt-checkbox` · `.bt-radio` 도 React 와 같은 크기 · 여백입니다
- (렌더 변경) `Combobox` · `TagInput` 높이 · 여백 · 글자가 같은 `size` 의 Dropdown · TextField 와 같아졌습니다
- (렌더 변경) `ListItem` 자동 정렬 - 글 줄이 둘 이하면 가운데, 셋 이상이면 위입니다. 이동 화살표도 줄 정렬을 따릅니다
- (렌더 변경) `LinearProgress` 남은 단계 점 테두리가 진해졌습니다 (배경 대비 1.26:1 → 3:1 이상)
- (렌더 변경) `Toast` 닫기 버튼의 누르는 칸이 32px 입니다 (보이는 크기 20px 그대로). React · Vanilla
- (렌더 변경) 긴 글과 한 줄에 둔 `Button` 이 낱말 중간에서 접히지 않고, `IconButton` 이 줄어들지 않습니다
- `DataView` 검색 결과가 0건이면 "데이터 없음" 대신 검색어와 "검색어 지우기" 를 보이고 스크린리더에 알립니다. 검색칸이 있으면 숨은 `role="status"` 가 늘 있어, 테스트에서 `getByRole("status")` 로 선택 개수를 찾았다면 둘이 잡힐 수 있습니다
- 키보드 포커스가 사라지던 곳을 고쳤습니다 - Pagination · DateCalendar 가장자리, FilterBar 초기화, DataView 다시 시도. 부모가 로딩 상태를 먼저 그리고 나중에 바꿔도 유지됩니다
- `AppShell` "본문으로 건너뛰기" 가 해시 라우팅 앱 · 링크 기본 동작을 막는 앱에서도 동작합니다
- `OtpInput` 에 코드 일부를 붙여넣으면 그 칸부터 채우고, 좁은 화면에서 칸이 줄어듭니다. `Textarea` 미리 채운 값이 `maxLength` 를 넘으면 오류로 보입니다
- Pagination `showPageJump` 에서 끝쪽 이전 · 다음을 터치해도 가상 키보드가 올라오지 않습니다 (React · Vanilla)
- 모션 줄이기에서 `Checkbox` · `Radio` 체크 해제 애니메이션이 남던 것을 고쳤습니다

## [5.3.1](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v5.3.1) - 2026-11-30
- (렌더 변경) 선택하지 않은 `Radio` 의 원 테두리가 1px 연회색에서 `Checkbox` 와 같은 2px 진한 색(`$color_text_heading`)이 됐습니다. 배경 대비가 1.26:1(다크 1.57:1)로 누를 수 있는 원인지 보이지 않았습니다 - 이제 18.7:1(다크 19.8:1)로 WCAG 1.4.11 을 넘깁니다. Vanilla `.bt-radio` · `.bt-checkbox` 도 같습니다
- (렌더 변경) Windows 고대비(`forced-colors`)에서 선택된 `Radio` 의 가운데 점이 사라지던 것을 시스템 선택색(`Highlight`)으로 그립니다. React · Vanilla 모두

## [5.3.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v5.3.0) - 2026-11-30
- 컴포넌트마다 갈리던 prop 이름을 맞췄습니다. 옛 이름은 별칭 없이 지웠습니다 - 고칠 곳과 grep 은 [MIGRATION v5.3.0](https://github.com/Bigtablet/bigtablet-design-system/blob/main/docs/MIGRATION.md#v530-emptystate-illustration--icon--errorstate-variant--size--arialabel--aria-label) 에 있습니다. JSX 에 쓴 prop 은 타입 체크가 짚고, `vi.mock` stub 은 짚지 못합니다
- `EmptyState` `illustration` → `icon`, `ErrorState` `variant`("page" · "widget") → `size`("lg" · "sm", 카드 안용 `md` 추가). `ErrorStateVariant` 타입은 지웠고, 클래스 `.empty_state_illustration` · `.error_state_variant_*` 도 `.empty_state_icon` · `.error_state_size_*` 로 바뀌었습니다
- 접근성 이름 `ariaLabel` → `aria-label` - `Switch` · `Spinner` · `TopLoading` · `OtpInput` · `Combobox` · `TagInput` · `TabList` · `BottomNav` · `Table` · `DataView` · `Modal` · `Drawer`, `SegmentedControl` 항목 · `NavBar` `locale` 의 키도 `"aria-label"`. Vanilla CopyButton 옵션은 그대로입니다
- `EmptyState` · `ErrorState` 에 `headingAs` 추가 - 제목 요소를 페이지 단계에 맞춥니다 (기본 `h3`)
- `TimePicker` 에 `clearable` · `clearLabel` 추가, `Chip` 에 `size="lg"`(32px, 기본값) 추가, `Spinner` · `TopLoading` 이 `className` · `style` 같은 HTML 속성을 받습니다
- `Dropdown` 트리거에서 글자를 치면 그 글자로 시작하는 항목으로 이동합니다
- 닫히는 0.3초 동안 투명한 딤이 클릭을 먹던 것을 고쳤습니다 (Modal · Drawer · Alert · Toast · Tooltip · Popover · Dropdown · Combobox · Menu, Vanilla 모달). 바깥 Modal · Drawer 가 닫히는 동안에는 `footer` 안의 모달도 입력을 막고 Escape 로 닫히지 않습니다
- `Skeleton` `radius` 에 토큰 밖의 값(`"4px"`)을 주면 그대로 적용됩니다 - 예전에는 아무 효과가 없었습니다
- (렌더 변경) `Toast` - `id` 없이도 같은 톤 · 같은 문구는 하나로 합치고, `error` 는 기본 6초 떠 있습니다 (React · Vanilla)
- (렌더 변경) `Pagination` - 쪽 이동 입력칸이 TextField 와 같은 테두리이고, 범위 밖 숫자는 끝 쪽으로 맞추지 않고 오류와 안내 문구를 보입니다 (React · Vanilla)
- (렌더 변경) 날짜 · 시간 - `DatePicker` · `MonthPicker` · `DateRangePicker` · `TimePicker` 는 마지막 칸까지 골라야 값을 내보냅니다(연만 고르고 넘어가면 1월 1일로 저장되던 것). 지우기 버튼 자리가 값이 없을 때도 남아 칸 폭이 흔들리지 않고, 달력에서 막은 날은 취소선 · 범위 밖은 흐리게 구분합니다. 기간에서 시작일을 옮겨 종료일이 비면 안내가 나옵니다
- (렌더 변경) `TagInput` - 이미 있는 태그를 넣으면 그 칩이 한 번 튀어 이유를 보여 줍니다
- (렌더 변경) 버튼형 `FileInput` 이 고른 파일 이름과 지우기 버튼을 보입니다 - 이름을 직접 그리던 화면은 `showFileName={false}`
- (렌더 변경) 날짜를 보여 주는 글자를 로케일 형식으로 맞췄습니다 - 달력형 `DatePicker` 칸 "2026년 10월 12일 (월)", 범위 안내 "최소 날짜: 2026년 10월 1일" (예전 "2026. 10. 12. (월)" · "2026-10-01"). 값은 그대로 `YYYY-MM-DD` 입니다 (Vanilla 포함)
- (렌더 변경) `FileInput` 미리보기가 칸 폭으로 늘어나지 않고, 이미지가 아닌 파일을 고르면 기존 미리보기를 지킵니다. `ImageCropper` −/+ 한 번에 0.25배, 배율 줄은 자르기 영역 폭입니다
- (렌더 변경) `ListItem` - 누를 수 있는데 끝이 빈 줄에 › 표시, `metadata` 는 한 단계 작고 흐린 글자입니다
- (렌더 변경) `as="a"` 로 그린 `Button` 높이가 `<button>` 과 같아졌습니다 (lg 가 50px 대신 74px 로 그려지던 것). `Card` `variant="outline"` 이 투명 대신 기본 면을 깝니다
- (렌더 변경) `Chip` 높이가 문서대로 32 · 28 · 24px 입니다 (2px 씩 컸습니다). 회색 `Badge` · 고정 `Chip` 은 다크에서 안쪽 선이 생기고, `Badge shape="count"` 는 0 이하이거나 숫자가 없으면 그리지 않습니다
- (렌더 변경) `TopLoading` 이 끝나면 끝까지 채운 뒤 흐려지며 사라지고, reduced-motion 에서는 끝을 모르는 진행을 폭 전체로 흐리게 보입니다. `Skeleton` `variant="avatar"` 는 원입니다
- (렌더 변경) 다크에서 기본 `Card` · `Modal` · `Drawer` 패널에 옅은 테두리가 생깁니다 - 그림자가 검정이라 바탕과 붙어 보였습니다 (Vanilla 카드 포함)
- (렌더 변경) 내비게이션 - `NavBar` 링크가 넘치면 가려진 쪽 끝이 흐려지고, 접은 `Sidebar` 항목은 마우스를 올리면 이름이 뜨며 접기 버튼 테두리가 진해졌습니다. `BottomNav` 선택 탭 아이콘 뒤에 알약이 깔리고, `LinearProgress` 점은 단계 수만큼 보이며 "4단계 중 2단계" 로 읽힙니다. `Menu` 의 위험 항목이 일반 항목 바로 아래 오면 구분선이 들어갑니다
- 로케일 문구 5개 추가 - `pagination.jumpInvalid` · `dateRange.endCleared` · `timePicker.clear` · `linearProgress.valueText` · `fileInput.removeFile` (모두 88개). `LocaleProvider` `messages` 로 바꿀 수 있습니다
- 문서 사이트 예제를 사용자 흐름대로 다시 썼습니다 - 폼 모달 Enter 제출과 빈 값 안내, Drawer 필터 적용 값 유지, 칩 · 알림 · 태그를 지운 뒤 포커스 이동 등

## [5.2.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v5.2.0) - 2026-11-27
- 5.0.0 에서 맞추지 못한 prop 이름 넷을 마저 맞췄습니다. 옛 이름은 별칭 없이 지웠습니다 - 고칠 곳과 grep 은 [MIGRATION v5.2.0](https://github.com/Bigtablet/bigtablet-design-system/blob/main/docs/MIGRATION.md#v520-입력-error--invalid--field-help--supportingtext--button-isloading) 에 있습니다. JSX 에 직접 쓴 prop 은 타입 체크가 짚고, 객체에 담아 펼친 prop 은 짚지 못합니다
- `TextField` · `Textarea` · `Checkbox` · `RadioGroup` · `OtpInput` 의 `error`(boolean) → `invalid`. `Field` 의 `error`(문구)는 그대로입니다
- `Field` `help` → `supportingText` (입력들과 같은 이름)
- `Button` `loading` → `isLoading` (`Table` · `DataView` · `FilterBar` 와 같은 이름). Vanilla `.bt-button--loading` 클래스는 그대로입니다
- `NavBar` `locale.hideLabel` → `showLabel` (기본 `true`, 숨기려면 `false`)
- (렌더 변경) `Modal` 패널이 `box-sizing: border-box` 를 스스로 정합니다 - `* { box-sizing: border-box }` 를 건 앱에서 긴 패널 아래에 32px 가 아니라 80~96px 가 남고 본문이 그만큼 일찍 스크롤되던 것을 고쳤습니다. 리셋이 없는 앱에서는 패널 폭이 안쪽 여백만큼(48~64px) 줄어 `width` 값과 같아집니다
- 에이전트 문서(`dist/llms/avoid.md`)에 이번에 지운 이름과 대신 쓸 이름을 넣었습니다

## [5.1.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v5.1.0) - 2026-11-26
- `Button` 에 `loading` 추가 - 요청을 기다리는 동안 앞 아이콘 자리에 고리를 그리고 `aria-busy` 를 답니다. 눌리지 않지만 `disabled` 와 달리 포커스는 남습니다. Vanilla 는 `.bt-button--loading` 클래스이고, 눌림은 `disabled` 로 막습니다
- Vanilla `Modal()` 에 `dismissible` 옵션 · `setDismissible()` 추가 - React `dismissible` 과 같이 Escape · 오버레이 닫기를 함께 정하고, 열린 뒤에도 잠그고 풀 수 있습니다 (저장 요청 중에만 잠그기)
- Vanilla 에 `.bt-skeleton` 추가 - React `Skeleton` 과 같은 값입니다 (`--text/title/avatar/rect`, `--radius-sm/md/lg/full`)

## [5.0.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v5.0.0) - 2026-11-26
- 컴포넌트마다 갈리던 prop · 컴포넌트 이름을 통일했습니다. 옛 이름은 별칭 없이 지웠습니다 - 고칠 곳과 grep · 치환 스크립트는 [MIGRATION v5.0.0](https://github.com/Bigtablet/bigtablet-design-system/blob/main/docs/MIGRATION.md#v500-deprecated-api-제거--toggle--switch-마무리) 에 있습니다. 렌더 결과는 그대로입니다
- 날짜 · 시간 범위 prop 을 `min` · `max` 로 맞췄습니다 - `DatePicker` · `DateRangePicker` 의 `minDate` · `selectableRange` · `startYear` · `endYear`, `TimePicker` 의 `minTime` · `maxTime` 을 지웠습니다. `max="today"` 를 받습니다
- `MonthPicker` 추가 - 연 · 월만 고르는 칸(`"YYYY-MM"`)입니다. `DatePicker mode="year-month"` 는 지웠습니다
- `DatePicker` · `DateRangePicker` 에 `isDateDisabled` 추가 - 날마다 막을 수 있습니다. Vanilla `DatePicker()` 도 `"today"` 값과 `isDateDisabled` 옵션을 받습니다
- `Toggle` → `Switch` - 컴포넌트 · 타입(`SwitchProps`) · CSS 클래스(`.switch*`) · Vanilla(`.bt-switch*` · `data-bt-switch` · `Bigtablet.Switch()`) 이름을 모두 바꿨습니다
- `useAlert` · `useConfirm` · Vanilla `Alert()` 옵션 `cancelText` · `confirmText` → `cancelLabel` · `confirmLabel`
- `Dropdown` `emptyText` → `emptyMessage` (Vanilla 옵션 · `data-empty-text` → `data-empty-message` 포함), `ToastProvider` `closeAriaLabel` → `closeLabel`, `Table` · `DataView` `selectAllAriaLabel` · `selectRowAriaLabel` → `selectAllLabel` · `selectRowLabel`
- `DatePicker` · `MonthPicker` 의 `minDateSrFormat` · `selectableRangeUntilTodaySrText` 를 지웠습니다 - 범위 안내 문구는 `LocaleProvider` `messages`(`datePicker.minDateSr` · `maxDateSr` · `rangeUntilTodaySr`)로 바꿉니다
- 4.10.0 에 deprecated 된 `Tabs variant="fills"` 와 SCSS 믹스인 `glass_light` · `hover_lift` · `hover_glow` · `slashed_zero` 를 지웠습니다
- 에이전트 문서(`dist/llms/avoid.md`)에 이번에 지운 이름과 대신 쓸 이름을 넣었습니다

## [4.14.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v4.14.0) - 2026-11-25
- Modal 단계 전환 추가 - React `ModalSteps`(`active`, `direction`) · `ModalStep`(`name`), Vanilla `modal.showStep(name)` · `currentStep()` + `[data-bt-modal-step]`. 입력 → 본인 확인 → 결과처럼 같은 창 안에서 내용을 바꿀 때 창 높이가 이어서 바뀌고(0.2s) 새 단계가 옆에서 밀려 들어와, 모달 위에 모달이 뜬 것처럼 보이지 않습니다. 숨긴 단계의 입력값은 남고, 포커스는 새 단계로 · 돌아가면 그 단계에서 마지막 자리로 옮깁니다. reduced-motion · 닫히는 중에는 바로 바뀝니다

## [4.13.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v4.13.0) - 2026-11-25
- (렌더 변경) Modal 패널 윗변이 화면 높이의 15%(최소 32px · 최대 128px) 자리에 고정되고 아래로만 자랍니다 - 오류 안내가 나타나거나 단계가 바뀌어도 모달이 위아래로 튀지 않습니다. 화면보다 긴 패널은 끝까지 스크롤되고 아래에 32px 가 남습니다 (React 는 설명 · 버튼만으로 넘쳐도 딤이 스크롤되고, Vanilla 는 잘려 닿을 수 없던 아래쪽을 딤 안에서 스크롤합니다). React · Vanilla 모두
- (렌더 변경) CopyButton 이 복사되면 체크 아이콘 · 성공 색, 실패하면 X 아이콘 · 오류 색으로 바뀝니다. 문구가 "복사" ↔ "복사됨" 으로 바뀌어도 단추 폭이 흔들리지 않습니다. Vanilla 는 평소에도 복사 아이콘을 두고(직접 넣은 아이콘이 있으면 그것), 실패하면 `data-state="failed"` 가 됩니다

## [4.12.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v4.12.0) - 2026-11-25
- (렌더 변경) Toast 가 한도(5개)를 넘을 때 묶음이 출렁이지 않습니다 - 최신 토스트는 늘 모서리 쪽에 붙고(기본 오른쪽 아래면 맨 아래, `top-right` 면 맨 위), 넘치면 반대쪽 끝의 가장 오래된 것이 빠집니다. 닫힐 때 자리도 같은 시간 동안 접혀 남은 토스트가 순간 이동하지 않고 따라옵니다. React · Vanilla 모두
- Toast `id` 옵션 추가 - React `toast.success(message, { id })`, Vanilla `Toast(message, tone, { id })`. 같은 id 가 떠 있으면 새로 쌓지 않고 그 자리에서 내용을 바꾸고 남은 시간을 다시 세며, 화면 낭독기에 다시 알립니다. 저장을 연달아 눌러도 토스트가 하나만 남습니다

## [4.11.3](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v4.11.3) - 2026-11-24
- (렌더 변경) `TextField` sm · md 에 아이콘 · 지우기 버튼 · action 을 붙이면 데스크톱에서 상자가 40px 대신 42px 로 커지던 문제를 고쳤습니다 - 아이콘 칸은 폭 40px 을 유지하고 높이는 상자 안쪽을 따릅니다. 로딩 스피너를 `trailingIcon` 으로 넣었다 빼도 칸이 출렁이지 않습니다. lg 와 모바일 폭은 그대로입니다

## [4.11.2](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v4.11.2) - 2026-11-24
- (렌더 변경) 목록 항목 안에서 첫 문장이 두 줄로 감기면 목록 번호가 둘째 줄 옆으로 내려가던 문제를 고쳤습니다 - 문장 · 어절 묶음(`Sentences`, Toast · Alert `message`, `supportingText`)을 위쪽에 맞춰 번호가 첫 줄 옆에 섭니다. 한 줄짜리 묶음의 자리는 그대로입니다. React · Vanilla 모두

## [4.11.1](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v4.11.1) - 2026-11-23
- (렌더 변경) Pagination 이 좁은 화면(600px 미만)에서 쪽 번호를 `1 · … · 현재 · … · 끝` 다섯 칸으로 줄여 375px 화면 밖으로 넘치지 않습니다 - 9칸과 이전 · 다음이 460px 라 문서 전체에 가로 스크롤이 생겼습니다. React · Vanilla 모두
- Vanilla Pagination 자동 초기화에서 `data-sibling` 으로 넓은 폭의 칸 수를 정할 수 있습니다 (수동 초기화의 `sibling` 과 같음)

## [4.11.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v4.11.0) - 2026-11-23
- Vanilla 번들에 문장 단위 줄바꿈을 추가했습니다 - `Bigtablet.Sentences.set(el, text)` · `Sentences.apply(el)`, 서버 템플릿용 `data-bt-sentences` 자동 초기화. React 와 같은 규칙 · 마크업(`.sentences_item` · `.sentences_phrase`)이라 앱에 규칙을 따로 옮겨 둘 필요가 없습니다 ([VANILLA](https://github.com/Bigtablet/bigtablet-design-system/blob/main/docs/VANILLA.md#문장-단위-줄바꿈))
- (렌더 변경) Vanilla Toast · Alert `message` 도 두 문장 이상이면 문장 사이에서 먼저 줄이 바뀝니다
- (렌더 변경) 문장 단위 줄바꿈(Toast · Alert `message`, `supportingText`, `Sentences`)이 영문 · 코드 · 괄호 뒤에 띄어 쓴 조사("Touch ID 로")를 다음 줄로 떼지 않습니다 - `BalancedText` 와 같은 규칙입니다
- (렌더 변경) 줄바꿈 금지 공백(`&nbsp;`)으로 붙인 말("한 번&nbsp;더")이 어절 묶음 · 줄바꿈 엔진에서 갈리지 않습니다
- (렌더 변경) 문장 뒤 괄호 조각("…알려 주세요. (오류 코드 E1)")이 혼자 한 문장이 되지 않고 앞 문장에 붙으며, 괄호 안에서 줄이 갈리지 않습니다

## [4.10.4](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v4.10.4) - 2026-11-23
- (렌더 변경) `BalancedText` 가 문단 마지막 줄에 한 어절만 남기지 않습니다("버튼을 두지 / 않습니다") - 줄 수는 그대로 두고 앞 줄의 어절을 함께 내립니다. 앞 어절에서 문장이 끝났으면 한 어절짜리 새 문장은 그대로 둡니다
- (렌더 변경) 줄바꿈 엔진이 백틱으로 감싼 코드 뒤 조사("`totalPages` 로")를 다음 줄로 떼지 않습니다

## [4.10.3](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v4.10.3) - 2026-11-19
- README 를 문서 사이트 캡처 · 설치 · Quick start 중심으로 줄였습니다 - Tailwind v4 설정과 `@layer reset` 주의는 [THEMING](https://github.com/Bigtablet/bigtablet-design-system/blob/main/docs/THEMING.md#tailwind-css-v4) 으로 옮겼습니다
- README Quick start 예제에 `"use client"` 를 넣었습니다 - App Router 의 `page.tsx` 에 그대로 붙이면 `useToast` 에서 깨졌습니다
- `docs/COMPONENTS.md` 에서 손으로 쓴 props 표를 뺐습니다 - props 는 소스에서 생성하는 문서 사이트 · `dist/llms` 에서 봅니다. 언제 쓰는가 · 예제 · 알아 둘 것 · 구현 계약은 그대로입니다
- 문서 사이트 배포물에서 쓰지 않는 폰트 파일(6.6MB)과 이미지를 뺐습니다
- 배포 전에 패키지 exports(publint · attw)와 안 쓰는 파일 · export · 의존성(knip)을 CI 에서 검사합니다

## [4.10.2](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v4.10.2) - 2026-11-19
- `BalancedText` 를 Server Component 에서 바로 씁니다 - `"use client"` 가 빠져 Next App Router 에서 `useRef only works in Client Components` 로 페이지가 깨지던 문제를 고쳤습니다
- (렌더 변경) `BalancedText` 기본 `span` 이 블록으로 놓여 `as` 없이도 줄을 고릅니다 - 인라인이라 폭이 0 이어서 아무 일도 하지 않았습니다. `as` 로 고른 요소(`li` · `td` 등)는 제 display 를 그대로 씁니다
- (렌더 변경) `BalancedText` 가 다음 문장의 첫 어절만 앞 줄 끝에 남기지 않고("실행은 지금부터. AI가 / 설계하는"), 한두 어절짜리 가운데 줄을 만들지 않습니다
- (렌더 변경) 문장 단위 줄바꿈(`Sentences` · Toast · Alert `message` 등)이 "e.g." · "(e.g.)" 같은 영문 약어 뒤에서 문장을 나누지 않습니다
- `BalancedText` 가 받는 중인 글꼴을 한 번만 기다립니다 - 받은 뒤에도 확인되지 않는 글꼴(unicode-range 밖 글자 등)에서 끝없이 다시 묻던 문제를 고쳤습니다
- `BalancedText` 가 `className` 이 바뀌면 줄을 다시 고르고, 숨겼다 다시 보일 때 이전 폭의 줄을 쓰지 않습니다

## [4.10.1](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v4.10.1) - 2026-11-19
- Vanilla Dropdown · Toggle 이 서버가 그린 hidden input 을 재사용할 때도 `name` 옵션 · `data-name` 으로 제출 이름을 맞춥니다 - 그려 둔 옛 이름으로 제출되던 문제를 고쳤습니다
- (렌더 변경) `@bigtablet/design-system/text` 만 import 할 때 DS 공통 CSS(테마 변수 · autofill · 링크)를 더는 함께 싣지 않습니다 - `./text` 는 DS 없이도 쓰는 진입점입니다

## [4.10.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v4.10.0) - 2026-11-19
- (렌더 변경) Toast 기본 위치가 넓은 화면에서 오른쪽 아래로 바뀝니다 - 오른쪽 위는 화면 머리의 주 동작 버튼을 가렸습니다. 하단 고정 UI 와 겹치면 `placement="top-right"`(Vanilla `<html data-bt-toast-placement="top-right">`). 폰 폭은 그대로 아래입니다 ([MIGRATION](docs/MIGRATION.md))
- (렌더 변경) Toast `duration` 이 0 이하면 `Infinity` 처럼 자동으로 닫지 않습니다 - 0 은 뜨자마자 닫혀 토스트가 보이지 않았습니다 (React · Vanilla)
- 토스트가 없을 때는 빈 "알림" 랜드마크를 두지 않습니다 - 공지 영역은 그대로라 첫 알림도 읽힙니다 (React · Vanilla)
- `Sentences` 컴포넌트와 테스트 매처 `sentenceText` 를 공개합니다 - 문장 단위 줄바꿈을 앱에서도 같은 규칙으로 씁니다
- (렌더 변경) 문장 사이에서 먼저 줄을 바꾸는 두 문장 이상의 글(Toast · Alert `message`, `supportingText` 등)이 문장 안에서도 꾸미는 말과 꾸밈받는 말("이 아래의 컴포넌트에서"), 영문 뒤 서술어("body 입니다"), 의존명사("할 수") 사이에서 갈리지 않습니다. "민주주의" 처럼 `~주의` 로 끝나는 명사는 꾸밈말로 묶지 않습니다
- 하위 경로 `@bigtablet/design-system/text` 를 추가했습니다 - 문장 · 어절 줄바꿈 규칙(`splitSentences` · `phraseRanges` · `renderSentences` · `renderPhrases` · `Sentences` · `sentenceText`)을 앱에서 같은 규칙으로 씁니다. 런타임 의존성은 없습니다
- `BalancedText`(`/text`)를 추가했습니다 - 실제 폭을 재서 같은 줄 수 안에서 문장 끝 · 쉼표 뒤처럼 가장 자연스러운 자리에서 줄을 바꿉니다. 코드 · 굵게가 섞인 글도 받고, 복사 · 페이지 검색은 원문 그대로입니다. 글꼴 없이 계산하는 `chooseBreaks` · `createCanvasMeasurer` 도 함께 냅니다
- `BalancedTextScript`(`/text`)를 추가했습니다 - SSR 앱에서 하이드레이션 전에 서버 HTML 의 줄을 같은 기준으로 골라, 글꼴이 이미 있으면(재방문 · preload) JS 가 뜨기 전 첫 화면부터 `BalancedText` 줄바꿈으로 보입니다. `<body>` 끝에 한 번 둡니다
- (렌더 변경) 글을 담는 컴포넌트 24종이 어절 중간에서 끊기지 않고(`keep-all`), Modal `description` · InlineAlert · EmptyState · ErrorState · PageHeader `description` · Hero `subtitle` 등이 문장 사이에서 먼저 줄바꿈됩니다. Tabs 탭 라벨은 한 줄로 둡니다
- (렌더 변경) 좁은 폭에서 NavBar 링크 · 가로 Stepper 라벨이 한두 글자씩 세로로 쪼개지지 않습니다 - 모자라면 가로로 스크롤되고 활성 링크 · 현재 단계가 보이게 옮깁니다
- (렌더 변경) 가로 Stepper 가 폰 폭(600px 미만)에서 지금 단계의 글만 보이고 나머지는 번호 · 선만 남깁니다 - 숨긴 이름은 스크린리더가 그대로 읽습니다. 연결선은 라벨 줄에서 시작하고 지나온 구간은 완료 체크와 같은 초록입니다
- (렌더 변경) Modal · Drawer · Alert 를 열 때 스크롤해 둔 페이지의 sticky 헤더 · 사이드바가 위로 밀려나지 않습니다 (React · Vanilla)
- (렌더 변경) 라이트 모드 Skeleton 이 회색 바탕(`bg_solid_dim`) 위에서도 보이게 색을 진하게 했습니다
- (렌더 변경) 다크 모드 SegmentedControl 의 고른 칸에 테두리를 둡니다 - 트랙과 1.1:1 로만 구분됐습니다
- (렌더 변경) `glass_dark` 표면(Card `variant="glass"`, Vanilla `.bt-card--glass`)을 진하게 해 흰 배경 위 흰 글자 대비를 2.8:1 에서 4.7:1 로 올렸습니다
- (렌더 변경) 글자 없는 Badge dot 에 `aria-label` · `aria-labelledby` 를 주면 이미지(`role="img"`)로 읽힙니다
- (렌더 변경) AppShell 에 사이드바와 헤더를 함께 둘 때 접기 버튼 오른쪽이 헤더에 가려지던 것과 두 아래 선이 어긋나던 것을 고쳤습니다
- (렌더 변경) Sidebar 접기 버튼이 로고 줄 가운데에 놓입니다 - AppShell 헤더가 있으면 헤더 줄과 높이를 맞춥니다. 아이콘 없는 항목은 접혔을 때 라벨 첫 글자를 보여 줍니다. Vanilla 는 AppShell 안에서 접었을 때 머리 아래 선이 헤더와 8px 어긋나던 것도 고쳤습니다
- (렌더 변경) Field 안 Dropdown 이 선택값 길이만큼 줄지 않고 Field 폭을 채웁니다
- Menu 를 열면 첫 항목으로 포커스가 가 방향키 · Enter 로 고를 수 있습니다
- Tabs `variant="fills"` 와 SCSS 믹스인 `glass_light` · `hover_lift` · `hover_glow` · `slashed_zero` 를 deprecated 로 표시했습니다 - 지금은 그대로 동작합니다 ([MIGRATION](docs/MIGRATION.md))
- 에이전트용 문서를 패키지에 싣습니다 - `node_modules/@bigtablet/design-system/dist/llms/index.md` (컴포넌트별 언제 쓰나 · 예제 · Props)와 토큰 전체(`tokens.md`) · 화면 조합(`recipes.md`) · 쓰지 말 것(`avoid.md`) · `/text` · Vanilla 문서, 한 파일 묶음(`full.md`). 문서 사이트에는 `llms.txt` · `llms-full.txt` 로 올라갑니다
- 문서를 Storybook 에서 자체 문서 사이트로 옮겼습니다 - 같은 주소(GitHub Pages)에서 예제 · 조절 · Props 표 · AI 에이전트 설정을 봅니다. a11y 검사는 문서 예제와 조절 조합을 axe 로 봅니다

## [4.9.1](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v4.9.1) - 2026-11-16
- (렌더 변경) 두 문장 이상인 문구가 문장 가운데서 끊기지 않고 문장 사이에서 먼저 줄바꿈됩니다 - Toast `message`, Alert `message`(문자열일 때), TextField · Textarea · FileInput · OtpInput `supportingText`. 한 문장짜리는 마크업이 그대로이고 낭독 내용도 같습니다
- 앱에서 semantic-wrap 으로 Hero · PageHeader · EmptyState 제목을 의미 단위로 끊는 법을 문서에 추가했습니다
- 개발 의존성 업데이트 (Storybook 10.6.7 · Vite 8.3.8 · Playwright 1.65.1 등)

## [4.9.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v4.9.0) - 2026-11-10
- Toast 위치를 고를 수 있습니다 - `ToastProvider` `placement`(`"top-right"` 기본 · `"bottom-right"`), Vanilla 는 `<html data-bt-toast-placement="bottom-right">`. 머리 오른쪽 주 동작 버튼을 가리지 않게 아래로 내립니다. 좁은 화면은 그대로 아래쪽입니다
- (렌더 변경) 쌓인 토스트가 화면 높이를 넘으면 목록 안에서 스크롤됩니다 - 아래쪽 배치에서 최신 토스트가 화면 위로 밀려 읽거나 누를 수 없던 것을 고쳤습니다 (React · Vanilla)
- (렌더 변경) Windows 고대비(`forced-colors`)에서 사라지던 표시를 시스템 색으로 되살렸습니다 - 달력 고른 날 · 범위 · 오늘, Sidebar 현재 메뉴, Toggle 손잡이 · 켜짐, SegmentedControl 고른 칸, Tabs 표시기, 채운 버튼 테두리, Modal · Alert · Drawer · Tooltip 경계, Vanilla mask 아이콘(DatePicker · Sidebar · InlineAlert). 일반 모드 렌더는 그대로입니다

## [4.8.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v4.8.0) - 2026-11-10
- Form 에 `errorSummary` 가 생겼습니다 - 제출 뒤 폼 위에 에러 개수와 필드별 링크를 보이고 그리로 포커스를 옮겨 한 번에 읽힙니다. 링크를 누르면 그 입력으로 갑니다. 켜면 필드는 `errors` 에서 온 에러를 따로 낭독하지 않습니다 (`errorSummaryTitle`, 로케일 `form.errorSummary`)
- Accordion 에 `headingAs`(기본 `h3`)가 생겼습니다 - 페이지 헤딩 구조에 맞춥니다. Combobox 는 열린 채 검색어가 빈 칸에서 Backspace · Delete 로 선택을 지웁니다(`onValueChange(null)`)
- Field 에러가 `role="alert"` 로 필드 이름과 함께 낭독됩니다
- Toast 공지를 숨은 status · alert 영역으로 옮겨 문구가 한 번씩, 버튼 이름 없이 읽힙니다. 실패로 바뀐 진행 토스트는 바로(assertive) 다시 읽힙니다 (React · Vanilla)
- 오버레이 포커스 트랩을 고쳤습니다 - 제목 · 본문을 누른 뒤나 패널 자신에서 Tab · Shift+Tab 이 빠져나가던 것, 숨김 · `inert` 요소가 끝 후보가 되던 것, 확인 대화상자 콜백에서 부모 Modal 을 닫으면 포커스가 body 로 떨어지던 것 (Modal · Drawer · Alert · Popover, Vanilla Modal · Alert 포함)
- 닫기 버튼 없는 확인 Modal · Drawer 는 첫 포커스가 footer 의 destructive 버튼이 아니라 패널로 갑니다. Popover 안에서 연 Modal 위에 Popover 가 남지 않습니다
- 클릭 가능한 ListItem · Card · MediaCard 가 안쪽 버튼 · 입력의 클릭과 Enter · Space 를 가로채지 않습니다 - 행 안 "더보기" 버튼이 키보드로 눌리고 카드 안 textarea 에서 Space 를 칠 수 있습니다. Menu 는 트리거 자신의 `onClick`(`stopPropagation` 등)을 지킵니다
- DataView 는 지운 행의 선택을 버리고(페이지네이션이 있어도), 검색어가 바뀌면 선택을 비우며, 에러 때도 툴바를 남깁니다
- Tabs 는 선택된 탭이 없거나 disabled 여도 tab stop 이 하나 남고, 공백이 든 value 로도 탭 · 패널 연결이 이어집니다. Pagination 은 범위를 넘는 `page` 를 마지막 쪽으로 봅니다
- OtpInput 가운데 칸을 지워도 뒤 숫자가 당겨지지 않고, 찬 칸에 숫자를 치면 덮어씁니다. Combobox 는 Esc 로 닫은 뒤 클릭 · 화살표로 다시 열리고 닫을 때 스피너를 끕니다
- 비제어 TextField · Textarea · Dropdown · SegmentedControl 이 `form.reset()` 을 따릅니다. TextField · Textarea 는 소비자 `onCompositionStart` · `onCompositionEnd` 도 부릅니다
- Textarea 자동 높이가 폭이 바뀌어도 다시 맞춰집니다. ImageCropper 는 `minZoom` 을 바꿔도 먹통이 되지 않고 Ctrl/Cmd + = · - (브라우저 확대)를 가로채지 않습니다. TimePicker 는 고를 분이 없는 시를 목록에서 뺍니다. DateCalendar 는 SSR 첫 렌더에서 기기의 오늘을 읽지 않습니다
- FileInput preview 박스에 이미지를 끌어다 놓을 수 있습니다. 지우기 버튼(TextField · FileInput)을 누르면 포커스가 입력으로 갑니다
- ThemeProvider 가 마운트 때 no-flash 스크립트의 `data-theme` 를 지웠다 다시 세우지 않습니다. 중첩 LocaleProvider 는 바깥 `locale` · `messages` 를 이어받습니다
- Vanilla - DatePicker 완료를 시각만 고르고 눌러도 오늘 날짜로 채웁니다, 팝오버가 스크롤 · CSS zoom · 조상 transform 에도 칸에 붙습니다, 범위형 종료 값 · `form.reset()` · `change` 이벤트를 고쳤습니다. Dropdown `is-selected` 초기값 · 재초기화 placeholder, Pagination `destroy()` · 문자열 `setPage`, `setLocale("en-US")`, 비활성 Toggle 미제출, `<a data-modal-close>` 이동, `Bigtablet.version` 실제 버전
- Vanilla CSS 변수 - 간격 · 글꼴 · transition · z 별칭은 `:root` 에만 둬서 `:root` 에 준 값이 `data-theme` 구역 안에서도 이깁니다. 색 별칭 커스터마이징은 `:root, [data-theme]` 에 줍니다 (`docs/VANILLA.md`)
- (렌더 변경) Sidebar 헤더의 로고 링크를 누를 수 있습니다(숨은 쪽 레이어는 Tab 에서 빠집니다). AppShell + `Sidebar mode="static"` 이 600px 미만에서도 2열이고, `padded={false}` 여도 하단 고정 크롬 여백을 둡니다
- (렌더 변경) `[data-theme="light"]` 가 다크 조상 아래에서도 라이트 토큰을 다시 적용합니다 - 부분 트리 · 중첩 ThemeProvider · `targetSelector` 의 light 고정이 동작합니다
- (렌더 변경) MediaCard 이미지를 불러오지 못하면 깨진 아이콘 대신 배경 자리만 남습니다. Timeline 진행 상태가 보조기술에 전달되고(`aria-current="step"` · 숨은 상태 문구), Chip 체크 아이콘 위에서 선택을 풀어도 hover 배경이 남습니다. NavBar 링크가 나중에 생겨도 인디케이터가 그려집니다. TopLoading `progress` 는 0~100 으로 자릅니다
- (렌더 변경) Vanilla - 다크 Toggle off 손잡이 색 · Checkbox `:indeterminate` 막대, Pagination 현재 쪽 · Sidebar 현재 메뉴 · Badge accent 가 `--bt-color-accent` 를 따릅니다(기본 테마는 그대로), Dropdown 목록 높이 · disabled 투명도가 React 와 같은 토큰입니다

## [4.7.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v4.7.0) - 2026-11-09
- DatePicker · DateRangePicker 에 `clearable` 이 생겼습니다 - 값이 있으면 칸에 지우기(×) 버튼이 생기고, 달력형은 칸에서 Delete · Backspace 로도 지웁니다. React 는 `onValueChange("")`, Vanilla(`data-clearable`)는 `onValueChange(null)` 입니다. 범위형은 시작 · 종료를 함께 비웁니다
- DatePicker 에 `size`(`sm` · `md` · `lg`, 기본 `md`)가 생겼습니다 - Dropdown · TextField 와 같은 높이 단계입니다. Vanilla 는 `data-size`
- CopyButton 에 보이는 글자와 따로 이름을 줄 수 있습니다 - React `aria-label`, Vanilla `data-aria-label` · `ariaLabel`. 표처럼 복사 버튼이 여럿일 때 "192.168.10.1 주소 복사" 처럼 구분합니다
- Vanilla 달력형 DatePicker 에서 시 · 분을 날짜보다 먼저 고를 수 있습니다 - 날짜를 고르기 전에 시 칸을 누르면 팝오버가 닫히던 문제를 고쳤습니다
- (렌더 변경) Vanilla Dropdown · TextField 칸을 React 와 같은 높이 · 모서리로 맞췄습니다 - md 49px → 40px(lg 48px), 모서리 8px → 12px. 라벨 → 칸 간격은 세 폼 컨트롤 모두 6px 입니다. 조회 조건처럼 한 줄에 두면 윗선이 맞습니다
- (렌더 변경) Vanilla Button 높이 · 글자를 React 와 같게 맞췄습니다 - sm 32 · md 40 · lg 48 · xl 56px, 글자는 모두 14px. 칸 sm · md 옆에는 `bt-button--md`, lg 옆에는 `bt-button--lg` 가 같은 높이입니다
- (렌더 변경) React TextField 가 테두리까지 40px 이 됩니다(예전 42px). DatePicker 라벨 아래 간격이 8px → 6px 입니다 (React · Vanilla)
- (렌더 변경) Vanilla 연 · 월 · 일 select 가 칸 높이 · 모서리(44px · 6px → 40px · 12px)를 따릅니다

## [4.6.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v4.6.0) - 2026-11-06
- Vanilla 에 달력형 DatePicker 가 생겼습니다 - `Bigtablet.DatePicker` · `data-bt-date-picker`. 시각(`data-time`)까지 고르면 값이 datetime-local 과 같은 `YYYY-MM-DDTHH:mm` 입니다. 제목을 누르면 월 · 연 보기, "오늘" 로 한 번에 오늘을 고릅니다. 옵션 이름은 React DatePicker · DateCalendar · TimePicker prop 과 같습니다
- Vanilla 범위형 DatePicker(`data-range` · `Bigtablet.DateRangePicker`) - 한 팝오버에서 시작 · 종료를 고르고 사이를 띠로 보입니다. 시작을 종료 뒤로 옮기면 종료를 비웁니다 (React DateRangePicker 와 같음)
- Vanilla 에 AppShell · Sidebar 가 생겼습니다 - `bt-app-shell` · `bt-sidebar`, `aria-current="page"` 로 현재 메뉴 강조, 600px 아래 하단 바(`--static` 으로 끔), `data-bt-sidebar` 접기 · 펼치기(`storageKey` 로 기억), 고정 헤더 `bt-app-shell__header`
- Vanilla 로케일 카탈로그 - `<html lang>` 또는 `Bigtablet.setLocale('en')` 로 기본 문구를 바꾸고 `setMessages` 로 일부를 덮어씁니다. React messages 와 같은 키 · 문구입니다
- React `AppShell` 이 "본문으로 건너뛰기" 링크를 그립니다(`skipLinkLabel`). Vanilla 는 `.bt-skip-link` 와 DS 밖 요소(링크 · tabindex)의 기본 포커스 링을 제공합니다. SCSS 믹스인 `token.skip_link` 를 추가했습니다
- (렌더 변경) `<html lang="en">` 인 Vanilla 화면은 기본 문구가 영어로 바뀝니다
- (렌더 변경) Toggle 손잡이를 트랙 가운데에 두고 React · Vanilla 이동 거리를 맞췄습니다. 꺼진 트랙을 진하게 해 대비를 3:1 이상으로 올렸습니다
- (렌더 변경) Pagination 이 쪽이 많으면 어느 쪽에서든 9칸이라 너비가 바뀌지 않습니다 - ‹ › 가 움직이지 않습니다
- (렌더 변경) 표 가로 스크롤 상자에 DS 포커스 링, Vanilla Pagination 현재 쪽은 채운 배경으로 포커스와 구분됩니다
- (렌더 변경) Vanilla TextField · Dropdown · DatePicker select 포커스를 React 처럼 테두리색으로만 그립니다. Dropdown 검색칸의 포커스 링을 뺐습니다 (React · Vanilla)
- 개발 의존성 보안 패치 - minimatch globparts 증폭 DoS (GHSA-g3hv-75wg-m249)

## [4.5.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v4.5.0) - 2026-11-05
- Vanilla 번들에 컴포넌트가 늘었습니다 - `Bigtablet.Toast(message, tone, options)`(React Toast 와 같은 모양 · 최대 5개 · 액션 버튼 · hover 시 진행 멈춤), `Bigtablet.CopyButton`(`data-bt-copy` 자동 초기화 · Clipboard API 가 없으면 `execCommand` 로 복사), CSS 만으로 쓰는 `bt-inline-alert` · `bt-badge` · `bt-table`(크기 · 고정 너비 · 좁은 화면 카드 모드)
- `Table` 에 `layout="fixed"` · `minWidth` · `cards` prop 과 열 옵션 `truncate` · `cardLabel` 이 생겼습니다 - 쪽마다 열 위치를 고정하거나, 좁은 화면에서 줄마다 카드로 쌓습니다. 기본값은 그대로라 기존 표는 바뀌지 않습니다
- `showAlert` 가 핸들 `{ update(patch) }` 를 돌려주고, `AlertOptions` 에 `confirmDisabled` 가 생겼습니다 - 창 안 입력(변경 사유 등)이 비어 있는 동안 확인 버튼을 잠급니다. 잠긴 버튼은 `aria-disabled` 라 포커스가 빠지지 않고 클릭 · Enter 로 확인되지 않습니다
- Vanilla Toggle 에 제어 모드(`controlled: true` · `data-controlled`)가 생겼습니다 - 눌러도 바로 바뀌지 않고 `onCheckedChange` 에서 `setChecked` 로 확정합니다. 콜백이 Promise 를 돌려주면 끝날 때까지 `aria-busy` 로 대기합니다
- SCSS 믹스인 `breakpoints.hoverable` 을 추가했습니다 - `@media (hover: hover)` 안에서만 hover 스타일을 줍니다
- (렌더 변경) `layout.hover_lift` · `hover_glow` 가 hover 되는 기기에서만 돕니다 - 터치 기기에서 탭한 요소에 hover 강조가 남던 문제를 고쳤습니다
- (렌더 변경) Vanilla Alert · Modal 이 닫힐 때 퇴출 모션이 돌고, Modal 은 열릴 때도 진입 모션이 있습니다 (React 와 같은 `presence` 모션). Modal 에 `onExited` 옵션이 생겼습니다
- Vanilla Modal 을 서버가 `.bt-modal.is-open` 으로 그려 두면 열린 상태로 초기화합니다 - Escape · 바깥 클릭 · 닫기 버튼 · 스크롤 잠금 · 포커스 이동이 듣지 않던 문제를 고쳤습니다
- Vanilla 소스를 컴포넌트별 파일(`js/` · `scss/`)로 나눴습니다. 배포물(`bigtablet.min.css` · `bigtablet.min.js`)의 동작은 같습니다

## [4.4.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v4.4.0) - 2026-11-03
- `Pagination` 에 `showPageJump` 옵션이 생겼습니다 - 켜면 현재 쪽 칸이 테두리 있는 입력칸이 되어 번호를 적고 Enter 로 바로 갑니다. 쪽이 수천 개라 이전 · 다음과 `…` 로는 원하는 쪽에 닿기 어려운 목록용입니다. 천 단위 쉼표는 무시하고, 범위 밖 값은 1 ~ 마지막 쪽으로 맞추며, 숫자가 아니면 이동하지 않고 오류로 표시합니다. Esc 나 포커스를 잃으면 현재 쪽으로 돌아갑니다. 입력칸 이름은 `pageJumpLabel` 로 바꿀 수 있습니다. 기본은 꺼져 있어 기존 화면은 그대로입니다
- Vanilla `Pagination` 도 같은 기능을 `data-page-jump`(수동 초기화는 `showPageJump`) · `data-page-jump-label` 로 지원합니다. 링크 모드(`data-href`)에서는 `{page}` 를 적은 번호로 바꾼 주소로 이동합니다
- 개발 전용 의존성 업데이트 - Storybook 10.6.5 · Biome 2.6.4 · sass-embedded 1.107.1 등. 배포 패키지에는 영향이 없습니다

## [4.3.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v4.3.0) - 2026-10-30
- Vanilla 기본 문구가 React `ko` 카탈로그와 같은 한국어입니다 - Pagination 이전 · 다음 "이전 페이지" · "다음 페이지", Dropdown placeholder "선택…". Pagination 에 `prevLabel` · `nextLabel` · `navLabel` 옵션(`data-prev-label` · `data-next-label` · `data-nav-label`)이 생겼고, `<nav>` 에 이름이 없으면 "페이지 이동" 을 답니다
- (렌더 변경) Vanilla Modal 이 제목도 `aria-label` 도 없을 때 영어 `"Dialog"` 로 이름을 지어내지 않고 콘솔 경고만 남깁니다 (React Modal 과 같음). `.bt-modal__header` 를 두거나 패널에 `aria-label` 을 다세요
- Vanilla 폼 값 수정 - Dropdown 은 비활성이면 값을 전송하지 않고(`<select disabled>` 와 같음), 초기값으로 `onValueChange` 를 부르지 않으며, 열린 채 비활성이 되면 닫힙니다. Toggle 서버 초기값 문서 예시(`data-name` 누락)를 바로잡았습니다
- Vanilla 동작 수정 - 같은 요소에 다시 만든 Modal · Toggle · Dropdown 은 앞 인스턴스를 풀고 교체하고, `destroy()` 뒤 `init()` 으로 다시 붙습니다. 모달 트리거 id 가 숫자여도 `init()` 이 멈추지 않고, Pagination 은 범위 밖 · 숫자 아닌 page 를 보정하며 링크 모드에서 `onPageChange` 를 부르지 않습니다
- Vanilla 포커스 · 접근성 수정 - Modal 초기 포커스가 본문 첫 컨트롤로 가고, Alert 를 연달아 띄워도 포커스를 빼앗지 않으며, Pagination 은 다시 그려도 누른 자리에 포커스가 남습니다. Dropdown 트리거 이름이 라벨 + 현재 값이고, 한글 검색이 React 와 같이 초성 · 조합 중 글자를 맞춥니다
- 포커스 트랩이 `type="hidden"` 입력(`_csrf` 등)을 후보로 잡지 않습니다 - React `useFocusTrap`(Modal · Drawer · Alert 등)과 Vanilla 모두. 폼의 첫 요소가 hidden input 이어도 초기 포커스가 오버레이 안으로 들어갑니다
- (렌더 변경) Vanilla Button · Toggle · Dropdown · Pagination 에 토큰 포커스 링이 생겼고, TextField error · success 는 halo 대신 포커스 때 상태색 링을 씁니다(오류 칸에서 포커스가 보이지 않던 문제). 비활성 Toggle 트랙이 React 와 같은 `neutral_400` 입니다
- (렌더 변경) Vanilla Alert 가 닫힐 때 바로 사라집니다 - 퇴출 모션 없이 200ms 동안 스크롤만 잠겨 있던 것을 고쳤습니다

## [4.2.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v4.2.0) - 2026-10-29
- Vanilla `Pagination` 에 링크 모드가 생겼습니다 - `data-href="/logs?page={page}"`(수동 초기화는 `href` 옵션)를 주면 번호 · 이전 · 다음을 `<a href>` 로 그려 서버 렌더 화면(Thymeleaf 등)에서 쪽을 넘깁니다. `{page}` 는 URL 인코딩된 `%7Bpage%7D` 도 치환하고, `http(s)` 가 아닌 틀은 무시합니다. 기존 `onPageChange` 콜백 방식은 그대로입니다
- 개발 전용 의존성 보안 패치 - `fast-uri` 3.1.9 · `undici` 7.30.1. 배포 패키지에는 영향이 없습니다

## [4.1.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v4.1.0) - 2026-10-27
- **Breaking** 이름이 바뀌었거나 사라진 prop · 값을 별칭 없이 한 번에 지웠습니다 - 사내 패키지라 major 대신 minor 로 냅니다. prop 이름은 타입 에러로 드러나지만 클래스명 · 테스트 stub · 따로 만든 옵션 객체는 타입이 잡지 못합니다. 자세한 내용은 `docs/MIGRATION.md` 의 v4.1.0 절
- **Breaking** 의미 색 prop 이 `tone` 으로 통일됐습니다 - `Badge` · `Alert`(`showAlert` · `confirm` 옵션) · `Toast` 의 `variant` → `tone`, Toast 값 `"default"` → `"neutral"`, 타입 `BadgeVariant` · `AlertVariant` · `ToastVariant` → `*Tone`. 모양은 `variant`, 의미 색은 `tone` 입니다. 렌더 클래스 `.badge_variant_*` · `.alert_variant_*` 는 그대로입니다
- **Breaking** variant 값 이름을 `Button` 에 맞췄습니다 - `IconButton` `"standard"` · `"outlined"` → `"text"` · `"outline"`, `Card` `"outlined"` → `"outline"`, `Chip` `tone` `"default"` → `"neutral"`, Vanilla `.bt-card--outlined` → `.bt-card--outline`. 클래스명도 새 값을 따릅니다
- **Breaking** deprecated prop 을 지웠습니다 - `onChange`(Dropdown · DatePicker · Pagination · Accordion · OtpInput · Toggle · NavBar `locale`), `TextField` · `Textarea` 의 `onChangeAction`, Dropdown `fullWidth` · `textAlign`, DatePicker `width`, 타입 `ButtonAsButton` · `ButtonAsAnchor`. 이제 deprecated prop 이 하나도 없습니다
- `FilterBar` 로딩 prop 이 `DataView` · `Table` 과 같은 `isLoading` 입니다 (`loading` 은 지웠습니다)
- 색 토큰 `status-warning-graphic` 이 생겼습니다 - 경고 아이콘 · 진행 바 같은 그래픽 전용(라이트 `#D97706` · 다크 `#FBBF24`, 3:1). 글자에는 기존 `status-warning` 을 씁니다
- (렌더 변경) `EmptyState` 가 다시 디자인됐습니다 - 제목 · 설명은 좁게 묶고 아이콘 아래 · 버튼 위는 넓게 띄웁니다. lucide 아이콘은 원형 배지 위에 올라가고, 아이콘 크기는 `size` 별로 고정입니다(sm 20 · md 32 · lg 48px, 아이콘의 `size` prop 은 무시). 부모보다 48px 넘치던 폭도 고쳤습니다. 404 화면 예시는 Storybook `NotFound` 스토리를 보세요
- (렌더 변경) `ErrorState` 아이콘도 `status-error-container` 원형 배지 위에 올라가고 간격 위계가 `EmptyState` 와 같아졌습니다 - `widget` 아이콘은 28px → 20px(배지 40px)
- (렌더 변경) 목록 팝업의 옵션 행 치수를 맞췄습니다 - `Combobox` 옵션 · 안내 문구 16px → 14px, `Menu` 항목 높이 36px → 40px, Vanilla Dropdown 옵션 15px → 14px · 최소 높이 40px
- (렌더 변경) `Toast` warning 아이콘 · 진행 바가 `status-warning-graphic` 을 씁니다 - 라이트 `#B45309` → `#D97706`(갈색이라 오류 빨강과 잘 갈리지 않았습니다), 다크 진행 바 `#B45309` → `#FBBF24`
- Storybook 에 비슷한 컴포넌트 비교 표가 생겼습니다 - Alert / InlineAlert / Toast, Menu / Popover / Tooltip, Badge / Chip / TagInput 중 무엇을 언제 쓰는지

## [4.0.1](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v4.0.1) - 2026-10-23
- 4.x 첫 릴리즈입니다 - 4.0.0 은 npm 에서 예전에 지운 번호라 다시 쓸 수 없어 4.0.1 로 냅니다
- 모서리 · 간격 · 글꼴을 CSS 변수로 바꿀 수 있습니다 - `:root { --bt-radius-md: 4px; --bt-spacing-16: 20px; --bt-font-family: "Inter", sans-serif }` 처럼 덮어쓰면 DS 컴포넌트가 따라갑니다. 덮어쓰지 않으면 화면은 같습니다. 컨트롤 높이 · 터치 영역 · 글자 크기는 고정입니다
- **Breaking (SCSS)** `token.$radius_*` · `$spacing_*` · `$font_family_primary` 가 숫자가 아니라 `var(--bt-*, 기본값)` 입니다 - `calc()` 밖의 Sass 계산(`token.$spacing_48 * 2`, `-token.$spacing_4`)은 `calc(2 * #{token.$spacing_48})` 로 바꾸거나 원값 `token.$spacing_base_48` 을 쓰세요. 자세한 내용은 `docs/MIGRATION.md` 의 v4.0.1 절
- Tailwind v4 연결 파일 `@bigtablet/design-system/tailwind.css` 가 생겼습니다 - `bg-bt-text-brand` · `shadow-bt-level2` · `rounded-bt-md` · `p-bt-16` · `font-bt` 유틸과, ThemeProvider 와 같은 규칙의 `dark:` 를 씁니다
- `cssVars` 에 `radius` · `spacing` · `fontFamily` 가 생겼습니다 (styled-components · 인라인 스타일용)
- 디자인 토큰 원본이 `src/styles/tokens.json` 하나가 됐습니다 - SCSS · TS · 테마 CSS 변수를 `pnpm tokens` 로 생성합니다. CSS 결과는 이전과 같습니다
- (렌더 변경) TS 토큰 중 SCSS 와 어긋나 있던 값을 SCSS 에 맞췄습니다 - `motion.transition.slide` 가 `0.25s ease-in-out` → `0.25s cubic-bezier(0.16, 1, 0.3, 1)`, `skeleton.height.*` 가 `4px`… → `0.25rem`…(기본 글자 크기에서 같은 크기), `typography.fontFamily.primary` 따옴표가 `'` → `"`. 인라인 스타일로 이 값을 쓰던 화면만 해당합니다
- **Breaking** `useSpringHover` · `useSpringPresence` 를 지웠고 런타임 의존성 `@react-spring/web` 이 없어졌습니다 - hover lift 는 CSS `:hover` · `:focus-visible` 로, 진입/퇴출은 SCSS `token.presence` mixin 으로 옮기세요. 자세한 내용은 `docs/MIGRATION.md` 의 v4.0.1 절
- 번들이 작아졌습니다 - `Button` 하나만 import 하면 gzip 34.2KB → 5.2KB, 전체 import 는 60.1KB → 42.4KB 입니다. 쓰지 않는 컴포넌트가 트리 쉐이킹으로 빠지고, `dist/index.css` 가 압축돼 나갑니다(gzip 21.9KB → 20.6KB)
- (렌더 변경) Modal · Drawer · Alert · Toast · Tooltip · Popover · Menu · Dropdown · Combobox 의 열고 닫는 모션을 CSS 가 그립니다 - 곡선은 예전 스프링을 근사해 거의 같습니다. 오버레이에 인라인 `opacity` · `transform` 대신 `data-state="open" | "closed"` 가 붙습니다
- (렌더 변경) 컴포넌트 CSS 가 `bigtablet` cascade layer 안으로 들어갔습니다 - 앱의 레이어 밖 CSS 가 특이도와 무관하게 DS 를 이깁니다. 앱이 요소 선택자로 쓴 리셋(`button { background: none }` 등)은 DS 버튼까지 덮으므로 `@layer reset { ... }` 으로 옮기세요
- (렌더 변경) 고대비(forced-colors) 모드에서 키보드 포커스 표시가 다시 보입니다
- (렌더 변경) Tab · 앵커 이동으로 스크롤될 때 포커스가 sticky 헤더 · 하단 고정 바 밑에 숨지 않습니다
- 컴포넌트가 자기 CSS 만 싣습니다 - 패키지 진입점이 모듈 단위 ESM 이 돼, 사용처 번들러가 쓰지 않는 컴포넌트의 JS · CSS 를 뺍니다. `Button` 만 쓰는 페이지의 DS CSS 가 gzip 20.7KB → 2.9KB. CSS import 가 필요 없어졌고 `style.css` 는 그대로 있습니다(같이 쓰면 두 번 실림). Next 를 webpack 으로 빌드하면 `optimizePackageImports` 에 패키지를 넣어야 합니다 - 자세한 내용은 `docs/MIGRATION.md` 의 v4.0.1 절
- `ImageCropper` 뷰포트를 한 번 탭하면 그 지점이 가운데로 옵니다 - 드래그 없이 위치를 옮길 수 있습니다(WCAG 2.5.7)
- `Dropdown` 검색이 초성(`ㅅㅇ` → 서울)과 조합 중인 글자(`서우` · `성` → 서울)도 찾습니다 - 이전에는 한글 조합이 끝나야 걸러서 초성 하나는 아예 반영되지 않았습니다
- (렌더 변경) `Dropdown` · `Combobox` 목록의 최대 높이가 행 7.5개(300px)입니다 - 이전 288px 에서는 다음 행이 8px 띠로만 걸쳐 잘린 것처럼 보였습니다. `token.$overlay_list_max_height` 가 `18rem` → `18.75rem`

## [3.32.1](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.32.1) - 2026-10-21
- (렌더 변경) 가로 `Stepper` 의 마지막 단계가 오른쪽 끝에 붙습니다 - 이전에는 단계마다 같은 폭을 차지해 2단계면 절반, 3단계면 약 70% 지점에서 끝나고 오른쪽이 비었습니다. 마지막 단계는 내용 폭만 차지하고, 라벨이 폭보다 길면 줄바꿈됩니다

## [3.32.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.32.0) - 2026-10-19
- `FilterBar` 에 `submitMode="instant"` 가 생겼습니다 - 필터를 바꾸면 바로 적용되고 검색 버튼 · Enter 제출이 없습니다. 필드 배치와 초기화 버튼은 그대로입니다
- (렌더 변경) 포커스 링이 바뀌었습니다 - 배경색 2px 틈 + 진한 2px 링(라이트 `#121212` · 다크 흰색)으로 주변 색 대비 3:1 을 넘깁니다(WCAG 1.4.11). `--bt-focus-ring*` · `token.$focus_ring*` · `a11y.focusRing*` 값이 함께 바뀌었고, Vanilla 포커스 링도 같은 토큰을 씁니다
- (렌더 변경) `Button` · `IconButton` · `Chip` 에 키보드 포커스 링이 생겼습니다 - 이전에는 배경 틴트만 바뀌었습니다. `Accordion` 트리거 · `Table` 정렬 버튼은 링이 잘리지 않게 안쪽에 그립니다
- (렌더 변경) `InlineAlert` 안의 `outline` · `tonal` 버튼에 톤 색 경계가 생겼습니다 - 톤 배경 위에서도 클릭 영역이 구분됩니다
- `OtpInput` 이 비어 있을 때 Tab 으로 빠져나가지 못하던 문제를 고쳤습니다 - Tab 순서에는 첫 빈 칸 하나만 두고, 칸 사이 이동은 입력 · 방향키로 합니다
- `copyText` 의 `execCommand` 폴백이 iOS Safari · 인앱 웹뷰에서도 복사되도록 고쳤습니다
- `DateCalendar` 날짜 버튼의 접근성 이름을 화면 표시와 맞췄습니다

## [3.31.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.31.0) - 2026-10-16
- `SegmentedControl` 이 생겼습니다 - 짧은 선택지 2~5개 중 하나를 고르는 붙은 버튼 묶음입니다(보기 전환 · 기간 단위 등). native radio 라 방향키 · Home/End · 폼 제출(`name` · `required`)이 그대로 동작합니다
- `InlineAlert` 가 생겼습니다 - 화면 안에 남아 있는 안내 · 경고 상자입니다(`info` · `success` · `warning` · `error`, 선택적으로 닫기 버튼). 기본으로 라이브 리전이 아니라, 바로 읽혀야 하면 `role="alert"` · `role="status"` 를 넘깁니다. 문구 키 `inlineAlert.dismiss` 가 추가됐습니다
- `FilterBar` 가 생겼습니다 - 목록 위 검색 · 필터 폼 레이아웃입니다. Enter 로 제출하고, 초기화 버튼 · 로딩 상태(`loading`) · 비활성(`canSubmit` · `canReset` · `disabled`)을 지원합니다. 문구 키 `filterBar.submit` · `filterBar.reset` 이 추가됐습니다
- `CopyButton` · `useClipboard` · `copyText` 가 생겼습니다 - 클립보드 복사 버튼과 훅입니다. Clipboard API 가 막힌 환경(비보안 컨텍스트 등)에서는 `execCommand` 로 대신 복사하고, 복사 결과를 스크린리더에 알립니다. 문구 키 `copyButton.*` 가 추가됐습니다
- `DateCalendar` 를 공개합니다 - `DatePicker` 의 월 달력을 단독으로 쓸 수 있습니다. 값은 `"YYYY-MM-DD"` 문자열이고 `min` · `max` · `isDateDisabled` · `renderDay` 등으로 날짜를 제한 · 꾸밉니다. `DatePicker variant="calendar"` 도 이 컴포넌트를 씁니다
- `useConfirm` 이 생겼습니다 - `AlertProvider` 위에서 `await confirm({ title })` 로 확인/취소 결과(`true`/`false`)를 받습니다. `onConfirm` 이 Promise 를 돌려주면 끝날 때까지 대화상자가 열린 채 스피너를 보이고, 실패하면 열린 채로 다시 시도할 수 있습니다
- `cssVars` 가 생겼습니다 - `colors` · `elevation` · `a11y.focusRing*` 과 같은 키로 `var(--bt-*)` 문자열을 줍니다. 인라인 스타일에 쓰면 dark 테마를 따라갑니다(`colors` 등은 light 고정값). `colors` 에 status 계열(`errorContainer` · `errorOnContainer` · `errorOnSurface` 등) · `brand.primaryContainer` · `state.focusOn*` · `skeleton` 이 추가됐습니다
- 크기 단계 토큰 `$control_height_sm` ~ `$control_height_xl`(SCSS) · `controlHeight`(TS) 가 생겼습니다 - 32 · 40 · 48 · 56px
- (렌더 변경) TS 토큰 `a11y.focusRingError` · `a11y.focusRingSuccess` 의 투명도를 0.15 에서 실제 CSS 와 같은 0.30 으로, `skeleton.color` 를 실제 CSS 와 같은 값(`#F3F3F3` 등)으로 고쳤습니다. 이 값을 인라인 스타일에 쓰던 화면만 바뀝니다. 컴포넌트 렌더는 그대로입니다
- (렌더 변경) `Table` 에서 클릭할 수 있는 행에 키보드 포커스가 오면 2px 테두리가 보입니다. 이전에는 배경색만 옅게 바뀌어(흰 바탕 대비 약 1.2:1) 어느 행인지 거의 구분되지 않았습니다. 고대비(forced-colors) 모드에서도 보입니다
- (개발) 뮤테이션 테스트 도구(`tools/mutation`)의 transitive `qs` 를 보안 패치 버전으로 올렸습니다. 배포 패키지에는 영향이 없습니다

## [3.30.2](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.30.2) - 2026-10-14
- (렌더 변경) `Tooltip` 이 폭 256px 미만 화면에서 오른쪽으로 넘치던 것을 고쳤습니다. 툴팁 자신의 `max-width: 240px` 가 화면 폭에 맞춘 상한을 가려, 200px 화면에서 툴팁이 48px 밖으로 나갔습니다. 이제 `Popover` 와 같이 화면 가용 폭을 넘지 않습니다. 그보다 넓은 화면에서는 달라지는 것이 없습니다

## [3.30.1](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.30.1) - 2026-10-13
- `Field` 안에 `RadioGroup` 을 넣으면 라디오들이 `Field` 의 id 하나를 나눠 써 id 가 겹치던 것을 고쳤습니다. 라벨이 첫 라디오에 묶여 라디오가 옆 문구("한국어")가 아니라 그룹 라벨("언어")로 읽혔습니다. 이제 라벨 · 설명 · 필수는 `role="radiogroup"` 에만 걸리고 라디오는 각자 이름을 씁니다. 화면 모양은 같고, `Field` 라벨을 누르면 첫 라디오가 선택되던 동작만 없어집니다

## [3.30.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.30.0) - 2026-10-12
- `DatePicker` 에 `variant="calendar"` 가 생겼습니다 - 날짜 칸 하나에 요일까지 보이고("2026. 10. 12. (월)"), 누르면 월 달력이 열립니다. 일정 · 예약처럼 가까운 날을 요일로 고르는 자리에 맞습니다. 기본값은 지금과 같은 `"dropdown"`(연 · 월 · 일 드롭다운)이라 기존 화면은 바뀌지 않습니다. `minDate` · `selectableRange` 는 드롭다운과 같게 지키고, 키보드는 WAI-ARIA APG Date Picker 규칙(←→ ↑↓ Home/End PageUp/PageDown Enter Esc)을 따릅니다. 문구 키 4개(`datePicker.calendar` · `datePicker.placeholder` · `datePicker.prevMonth` · `datePicker.nextMonth`)가 추가됐습니다
- `Popover` 가 열릴 때 포커스가 패널 안으로 들어가지 않던 것을 고쳤습니다. 위치를 재기 전(숨긴 상태)에 포커스를 옮겨 브라우저가 무시했고, 포커스가 트리거에 남아 Tab 한 번에 패널을 건너뛰었습니다

## [3.29.1](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.29.1) - 2026-10-12
- (렌더 변경) `DatePicker` 를 `fullWidth` 로 좁은 칸에 두면 월·일 값이 잘리던 것을 고쳤습니다. 연도 칸이 실제 필요한 폭보다 넓게(1.5배) 잡혀 있었고, 252px 칸(375 폭 모달)에서 월·일 칸이 70px 이라 "08"·"28"·"30" 이 잘렸습니다. 연도 칸 비율을 1.25배로 줄여 월·일이 75px 가 됩니다. 넓은 칸에서는 연도 칸이 조금 좁아지고 월·일 칸이 조금 넓어집니다. `DateRangePicker` 도 같습니다
- (개발) 개발 · CI 의존성 묶음을 갱신했습니다(lock 파일만). 배포 패키지에는 영향이 없습니다

## [3.29.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.29.0) - 2026-10-08
- `Table` 의 clickable 행을 Home/End(처음·끝)와 PageUp/PageDown(한 화면씩, 직전 화면의 끝 행이 남게)으로 건너뛸 수 있습니다. 한 화면은 표가 세로로 스크롤되면 표 높이, 아니면 창 높이로 잽니다. `DataView` 도 같습니다
- 행에 포커스가 있을 때 Ctrl/Cmd/Alt 가 붙은 키(Ctrl+Home, Cmd+↑, Ctrl+PageUp 등)를 더 이상 가로채지 않습니다. 3.28.0 에서는 이런 조합의 ↑↓ 도 행 이동으로 처리돼 브라우저·OS 단축키가 막혔습니다
- (개발) 개발·빌드 전용 transitive 의존성 `source-map-js` 를 1.2.2 로 올렸습니다(indexed source map 이벤트 루프 DoS). 배포 패키지에는 들어가지 않습니다

## [3.28.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.28.0) - 2026-10-08
- `Table` 의 clickable 행(`onRowClick`)을 ↑↓ 로 옮길 수 있습니다. 꾹 누르면 연속으로 움직이고, 끝 행에서는 멈춘 채 페이지가 대신 스크롤되지 않습니다. 포커스가 어디에도 없을 때 ↓ 는 화면에서 포커스를 받을 수 있는 첫 clickable 표의 첫 행으로 들어갑니다(입력 포커스·수식키는 가로채지 않음, 닫힌 탭처럼 숨겨진 표는 건너뜀). `DataView` 도 같습니다
- 셀 안 버튼·링크·입력이나 포털 메뉴에서 시작한 클릭·키(Enter·↑↓)가 행 동작으로 이어지지 않습니다. 지금까지는 셀 안 버튼에서 Enter 를 누르면 버튼 대신 행이 열렸고, 마우스로 눌러도 소비자가 전파를 막지 않으면 행이 같이 열렸습니다

## [3.27.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.27.0) - 2026-10-06
- TS `typography` 에 SCSS 에만 있던 글자 스타일 20종이 생겼습니다 - 그룹마다 `largeBold`·`mediumBold`·`smallBold`(예: `typography.title.mediumBold`), 그리고 `caption`·`captionBold`·`overline`·`subtitle`·`code`. 값은 SCSS 믹스인과 같고, 둘이 어긋나면 테스트가 실패합니다
- (렌더 변경) TS `typography`·`baseTypography` 의 `fontWeight` 가 CSS 숫자(400·500·700 …)가 됩니다. 지금까지 `"Regular"` 같은 Figma 스타일 이름이어서 `style={typography.body.small}` 로 쓰면 굵기가 무시됐습니다. 값의 타입이 string 에서 number 로 바뀝니다(사내 저장소 사용처 0)
- (렌더 변경) `Table`·`DataView` 셀의 한글이 어절 중간("아메리카 / 노")에서 끊기지 않습니다. 끊을 곳이 없는 긴 값은 여전히 표 안에서 가로 스크롤됩니다
- (렌더 변경) `Container` 와 `Textarea` 의 도움말·글자 수 줄이 부모보다 넓게 그려지던 것을 고쳤습니다(각각 64px·8px). 전역 `box-sizing: border-box` 리셋이 없는 앱에서 가로 스크롤이 생기던 원인입니다
- (문서) Storybook cookbook 을 DS 컴포넌트(`Stat`·`PageHeader`·`Avatar`·`Card`)와 토큰만으로 다시 조립했습니다 - 숫자로 박은 글자 크기·색이 없습니다. foundation 스토리가 다크 모드에서 읽힙니다

## [3.26.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.26.0) - 2026-10-06
- `Drawer` 에 `disableAnimation` prop 이 생겼습니다 - 슬라이드·페이드 없이 즉시 열고 닫습니다. 화면 전체를 덮는 모바일 메뉴처럼 미끄러지는 모션이 디자인에 맞지 않는 곳에서 씁니다. OS 의 reduced-motion 설정은 이 값과 상관없이 항상 모션을 끕니다
- (렌더 변경) `Drawer` 패널이 열릴 때 목표 위치를 지나쳐 튀었다 돌아오던 것을 고쳤습니다(360px 패널에서 약 2.6px). 슬라이드는 그대로이고 되튐만 사라집니다
- `Drawer` 를 열자마자 같은 tick 에 닫으면 보이지 않는 오버레이가 남아 화면 클릭을 막고 배경 스크롤 잠금이 풀리지 않던 문제를 고쳤습니다
- (렌더 변경) `Stepper`·`Timeline`·`DescriptionList` 의 한글 텍스트가 어절 중간("비밀번 / 호")에서 끊기지 않습니다. 끊을 곳이 없는 긴 값(주문번호·URL)은 여전히 칸 안에서 끊겨 넘치지 않습니다
- (개발) 커밋 헤더에 한글이 있으면 commitlint 가 거절합니다(조직 커밋 가이드). 본문은 제한하지 않습니다

## [3.25.1](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.25.1) - 2026-10-01
- `Tabs` 에서 `value=""` 인 탭(예: "전체")이 화살표·Home·End 키로 선택되지 않던 문제를 고쳤습니다. 클릭으로는 선택되는데 키보드 이동은 빈 문자열을 "값 없음" 으로 보고 건너뛰었습니다. 이제 클릭과 똑같이 선택되고 포커스가 옮겨 갑니다
- (개발) `tsconfig.json` 에 `noUncheckedIndexedAccess` 를 켭니다(시큐어코딩 가이드 W-5-1-1). 인덱스 접근 219건을 정리했고 - 프로덕션 코드는 비-null 단언 없이 가드로 좁혔습니다 - 공개 타입(`d.ts`)은 같습니다
- (개발) CI 에 `static-checks` job 을 둡니다 - `biome check`·`tsc --noEmit`·`pnpm audit --prod --audit-level=high`(가이드 제9장 제3조). `dangerouslySetInnerHTML` 을 막는 타입 테스트가 이제 실제로 머지를 막습니다. 워크플로 최상단 권한은 모두 `contents: read`, action 21곳은 커밋 SHA 로 고정합니다
- (개발) 배포된 지 24시간이 안 된 패키지는 설치하지 않습니다 - `pnpm-workspace.yaml` `minimumReleaseAge: 1440`, Dependabot `cooldown` 1일(가이드 W-2-15-3)

## [3.25.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.25.0) - 2026-09-30
- 모든 컴포넌트의 props 타입에서 `dangerouslySetInnerHTML` 이 빠집니다(시큐어코딩 가이드 W-1-4-6). 지금까지는 `ImageCropper` 외 전부가 HTML 속성 타입을 그대로 확장해 `<Button dangerouslySetInnerHTML={…} />` 가 타입 검사를 통과하고 루트 요소에 닿았습니다. 이제 컴파일 에러이고, 마크업은 `children` 으로 넘깁니다. 런타임 동작은 같습니다 - [MIGRATION.md](https://github.com/Bigtablet/bigtablet-design-system/blob/main/docs/MIGRATION.md) 의 v3.25.0 섹션
- `Accordion` 패널 요소가 `div[role="region"]` 에서 `<section>` 으로 바뀝니다. 접근성 트리(region + 헤더 이름)와 화면은 같고, `div.accordion_panel` 처럼 태그로 고른 앱 CSS 만 영향을 받습니다
- `Modal`·`Drawer` 안에 둔 `Combobox`·`Dropdown` 의 목록을 Esc 로 닫으면 뒤의 Modal 까지 함께 닫히던 문제를 고쳤습니다. 이제 첫 Esc 는 목록만, 다음 Esc 가 Modal 을 닫습니다. 목록은 열려 있을 때만 Esc 를 소비하고, 오버레이 스택은 이미 `preventDefault` 된 Esc 를 무시합니다 - React·Vanilla 동일
- (개발) dev 전용 전이 의존성 보안 패치 - `undici` `^7.29.1`·`fast-uri` `^3.1.8` override 상향, `brace-expansion` `^5.0.12`·`nanoid@5` `^5.1.16` 추가 (`pnpm audit` 15건 → 0, 배포 패키지 무관)
- (개발) `packageManager` 를 `pnpm@10.34.6` 으로 올립니다. 10.20.0 은 lockfile 재생성 때 네이티브 바인딩의 `libc` 메타데이터를 지워 Dependabot 과 번갈아 되돌리고 있었습니다
- (개발) `biome.json` 에 security 규칙 4종을 명시하고 `noExplicitAny`·`noFloatingPromises` 를 error 로 올립니다(가이드 W-9-2-1). 기존 진단 35건을 정리해 `biome check .` 가 0 건입니다

## [3.24.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.24.0) - 2026-09-30
- `Stepper` 가 생겼습니다 - 가입·온보딩·결제처럼 사용자가 순서대로 밟아 가는 절차의 진행 표시. `current` 인덱스 하나에서 상태가 파생되고, `<ol>` + `aria-current="step"` + 숨김 상태 텍스트로 색·모양만이 아니라 말로도 상태를 전합니다. `onStepClick` 을 주면 지나간 단계만 눌립니다 - 앞으로 건너뛰는 것은 그 사이 폼 검증을 우회하므로 열지 않습니다. 시간 순 기록은 `Timeline`, 밟아 가는 절차는 `Stepper` 입니다
- `useToast()` 의 표시 함수가 **토스트 id** 를 반환하고 `dismiss(id)`·`update(id, patch)` 가 생겼습니다. "업로드 중… → 완료" 같은 진행 토스트와 "삭제됨 [실행 취소]" 같은 액션 버튼(`{ action: { label, onClick } }`)을 DS 가 소유합니다. `duration: Infinity` 면 저절로 닫히지 않습니다. 두 번째 인자로 ms 숫자를 주던 기존 호출은 그대로 동작합니다
- (렌더 변경) 토스트의 라이브 리전이 아이콘·메시지만 감쌉니다. 닫기·액션 버튼은 밖으로 나가 "닫기" 가 함께 읽히던 소음이 빠지고, `update` 로 상태가 `status ↔ alert` 를 건너면 리전 노드가 다시 삽입돼 보조기술이 새 긴급도로 재공지합니다
- `Modal`·`Drawer` 에 `initialFocusRef` 가 생겼습니다. 기본 순서(본문 첫 컨트롤 → 닫기 → 패널)가 틀린 자리로 가는 화면 - 필터 토글 뒤의 검색 입력, 위험 확인의 "취소" 버튼 - 에서 자리를 지정합니다. 패널 안에 붙어 있고 지금 포커스 가능한 요소일 때만 적용되고, 아니면 기본 순서로 떨어집니다
- `Table`·`DataView` 의 `selectRowAriaLabel` 이 둘째 인자로 **행 데이터**를 받습니다. 행을 이름으로 읽게 하려고 바깥 `rows` 를 클로저로 닫고 페이지 오프셋을 빼던 우회가 필요 없습니다 - `(_, row) => …` 형태로 `row.name` 을 그대로 씁니다
- `Combobox` 가 고르지 않고 닫히면 검색어를 버립니다. 닫힌 동안은 선택 라벨이 가려 주다가 다시 여는 순간 예전 검색어가 되살아나고 같은 `onSearch` 가 또 나가던 문제 - 열고 닫기만으로 같은 요청이 6번 나갔습니다. 다시 열면 빈 검색어에 `defaultOptions` 입니다

## [3.23.1](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.23.1) - 2026-09-18
- (렌더 변경) `Toast` 가 `maxCount` 를 넘겨 밀어내는 가장 오래된 토스트도 닫기 버튼과 같은 퇴출 모션으로 사라집니다. 지금까지는 한 프레임에 잘려 나갔고, 그 안에 포커스가 있었으면 `body` 로 떨어져 다음 Tab 이 문서 처음부터 시작했습니다(WCAG 2.4.3). 이제 인접 토스트로 넘어갑니다. `maxCount` 가 0 이하면 예전처럼 아무것도 그리지 않습니다
- `selectable` 인 `Table` 의 미선택 행에 `aria-selected="false"` 가 붙습니다. 속성이 없으면 보조기술은 "선택 개념이 없는 행" 으로 읽어 고를 수 있는지 알 수 없었습니다. 선택 개념이 없는 표는 그대로 속성이 없습니다. `DataView` 도 함께 고쳐집니다
- (렌더 변경) Vanilla `Modal` 을 열린 채 `destroy()` 하면 `close()` 와 같은 정리를 합니다 - Escape 등록·스크롤 잠금에 더해 **`is-open` 클래스 제거, 포커스 복원, 우리가 붙인 `tabindex` 제거**까지. 지금까지는 모달이 화면에 열린 채 고정되고(리스너는 해제돼 닫을 길이 없었습니다), 포커스가 파괴된 패널 안에 남고, 같은 DOM 으로 다시 만든 `Modal` 이 남은 `tabindex` 를 "원래 있던 것" 으로 오인했습니다. `destroy()` 는 바인딩 해제라 `onClose` 만 부르지 않습니다
- `Modal`(React·Vanilla 모두) 이 패널에 소비자가 미리 준 `tabindex` 를 보존합니다. focusable 자식이 없는 패널을 열 때 기존 값을 `-1` 로 덮고 닫을 때 지워 버려, `tabindex="0"` 을 준 패널이 한 번 열고 닫히면 탭 순서에서 영구히 빠졌습니다

## [3.23.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.23.0) - 2026-09-15
- `Field` 의 필수 표시가 보조기술에 닿습니다. 지금까지 `aria-required` 를 내보내던 입력은 16종 중 7종뿐이라, 나머지에서는 라벨 옆 `*`(`aria-hidden` 입니다)만 있고 스크린리더에는 필수 여부가 전혀 들리지 않았습니다. `Toggle` 은 `role="switch"` 에 직접, `FileInput` 은 네이티브 `required` 로, 묶음 입력(`DatePicker`·`DateRangePicker`·`TimePicker`·`OtpInput`)은 **안쪽 컨트롤마다** 붙습니다 - `role="group"` 은 그 속성을 허용하지 않습니다
- `Dropdown`·`DatePicker`·`TimePicker`·`DateRangePicker` 에 `required` prop 이 생겼습니다. `Field` 밖에서 쓰거나 묶음 안쪽으로 필수 여부를 내려보낼 때 씁니다 - `Field` 안에서는 `Field` 가 이깁니다
- `DataView` 에 `selectAllAriaLabel`·`selectRowAriaLabel` 이 생겼습니다. 선택 체크박스 라벨이 `"13번째 행 선택"` 에 고정돼 있어, 스크린리더 사용자는 어떤 행을 고르는지 번호로만 들었습니다. 인자는 `Table` 과 같은 전체 순번입니다
- `Combobox`·`TagInput`·`RadioGroup` 에 준 `aria-label`·`aria-describedby` 가 실제 컨트롤에 붙습니다. 지금까지는 role 없는 바깥 래퍼에 붙어 보조기술에 닿지 않았습니다 - 특히 `RadioGroup` 은 `label` prop 을 쓰지 않으면 그룹에 이름을 붙일 방법이 아예 없었습니다
- `ListItem` 에 `onKeyDown` 을 함께 주면 Enter·Space 활성화가 사라지던 문제를 고쳤습니다. 소비자 핸들러가 내부 핸들러를 통째로 덮었습니다. `role="link"` 로 덮어쓴 `ListItem` 이 Space 로 눌리던 것도 함께 고쳤습니다(링크에서 Space 는 스크롤입니다) - `Card`·`MediaCard` 와 같은 규칙입니다

## [3.22.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.22.0) - 2026-09-15
- (렌더 변경) `Field` 안에서는 **Field 가 준 `id`·설명·에러가 소비자 값보다 우선합니다.** `Radio`·`TextField`·`Textarea` 는 소비자가 직접 준 `id` 나 `aria-*` 가 뒤에 덮여, 라벨이 문서에 없는 id 를 가리키고 라벨 클릭이 죽었습니다. **`Field` 안의 입력에 `id` 를 직접 주던 코드는 그 값이 더 이상 쓰이지 않습니다** - 자세한 절차는 [MIGRATION.md](https://github.com/Bigtablet/bigtablet-design-system/blob/main/docs/MIGRATION.md) 의 v3.22.0 섹션. 이 항목은 3.21.1 에 먼저 나갔고, 소비자 코드가 깨지는 변경이라 minor 로 다시 올립니다
- (렌더 변경) `Modal`·`Drawer` 의 초기 포커스가 **본문 첫 컨트롤 → 닫기(X) 버튼 → 패널** 순서가 됩니다. 지금까지는 닫기 버튼이 첫 후보라 열자마자 Space/Enter 한 번에 모달이 사라지고, 폼 모달에서는 첫 입력까지 Tab 을 한 번 더 쳐야 했습니다. footer 는 초기 포커스 대상이 아닙니다 - 확인 모달의 footer 첫 자리가 destructive 인 패턴이 흔합니다
- (렌더 변경) `onClick` 을 준 `Card`·`MediaCard` 가 키보드로 조작됩니다. 마우스로는 눌리는데 탭 순서에 없어 키보드로는 도달조차 못 하던 문제입니다(WCAG 2.1.1). 포커스 링이 새로 보입니다. `clickable`·`interactive` 는 겉모습 전용 그대로이고, **`onClick` 을 줄 때 함께 켜야** 마우스 사용자에게도 단서가 남습니다
- (렌더 변경) `Card`·`MediaCard`·`ListItem` 에서 Enter·Space 를 누르고 있어도 `onClick` 이 한 번만 실행됩니다. keydown 이 반복돼 삭제 같은 동작이 여러 번 나갔습니다
- `Table` 에 `rowIndexOffset` 이 생겼습니다. 한 쪽만 받아 그리는 표에서 행 선택 체크박스가 쪽마다 "1번째 행 선택" 으로 되돌아가, 3쪽인지 1쪽인지 스크린리더로는 구분할 수 없었습니다. `DataView` 는 `pagination.pageSize` 를 주면 자동으로 계산합니다
- `Checkbox` 가 `Field` 밖에서 소비자가 준 `aria-required` 를 지우지 않습니다. 필수 동의 체크박스를 `Field` 없이 쓰면 그 정보가 보조기술에 전혀 닿지 않았습니다
- `FocusTrapOptions` 타입을 함께 내보냅니다. `useFocusTrap` 은 공개 export 인데 새 옵션 타입은 이름을 쓸 수 없었습니다

## [3.21.1](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.21.1) - 2026-09-15
- (렌더 변경) `Table` 의 `stickyHeader` 가 실제로 붙습니다. 표 래퍼가 `overflow-x: auto` 라 자기 자신이 스크롤 영역인데 높이 제한은 바깥에 있어, 헤더가 행과 함께 밀려 나갔습니다. **감싼 요소에 확정된 높이**(`height: 240px` 등)를 주면 래퍼가 그것을 물려받습니다
- (렌더 변경) controlled 로 쓴 `TextField`·`Textarea` 가 부모가 준 `value` 를 따릅니다. 부모가 입력을 거절하면(길이 제한·검증 실패) 화면엔 거절된 글자가 남고 부모 상태는 예전 값이라 둘이 갈렸습니다. **`value` 를 비동기로 갱신하는 화면에서는 그 사이 입력이 되돌아가 보입니다** - 평범한 controlled input 과 같은 동작입니다
- (렌더 변경) 토스트를 마우스로 닫아도 옆 토스트가 그대로 남던 문제를 고쳤습니다. 닫을 때 포커스를 옆 토스트로 넘기는데 그것이 자동 닫힘 타이머를 멈춰 세웠습니다. 이제 키보드로 옮겨 갔을 때만 멈춥니다
- (렌더 변경) `Tabs`·`NavBar` 의 밑줄이 탭·링크가 나중에 추가되거나 라벨 글자가 바뀔 때 따라옵니다
- (렌더 변경) `DataView` 가 목록에서 사라진 선택을 정리합니다. 검색어를 바꾼 뒤에도 "N개 선택됨" 이 남아 보이지 않는 행에 삭제가 실행됐습니다. 페이지네이션을 쓰면 화면 밖 선택은 그대로 둡니다
- (렌더 변경) `Avatar` 가 깨진 `src` 뒤에 새 사진을 받으면 다시 보여 줍니다. 한 번 실패하면 계속 이니셜만 나왔습니다
- (렌더 변경) `Field` 안에서는 **Field 가 준 `id`·설명·에러가 소비자 값보다 우선합니다.** `Radio`·`TextField`·`Textarea` 는 소비자가 직접 준 `id` 나 `aria-*` 가 뒤에 덮여, 라벨이 문서에 없는 id 를 가리키고 라벨 클릭이 죽었습니다. **`Field` 안의 입력에 `id` 를 직접 주던 코드는 그 값이 더 이상 쓰이지 않습니다** - 라벨 연결은 `Field` 가 담당합니다. `Field` 밖에서는 소비자가 준 `id`·`aria-*` 가 그대로 남습니다
- `DatePicker` 가 자기 범위 밖 날짜를 내보내지 않습니다. 연·월을 바꿀 때 일이 그대로 따라가 `minDate` 이전이나 미래 날짜가 나갔고, 제약이 충돌하면 고를 수 없는 달·일이 목록에 남아 있었습니다
- `Field` 가 감싼 모든 입력이 에러 상태를 보조기술에 전달합니다. 화면엔 빨간 문구가 있는데 `Checkbox`·`Toggle`·`Radio`·`ImageCropper` 는 정상 입력으로 보였습니다. 입력이 자체 도움말을 그릴 때 그것도 함께 읽힙니다
- 닫힌 `Dropdown`·`Combobox` 에서 `End` 키가 마지막 항목을 고릅니다. 목록만 열리고 첫 항목이 활성화됐습니다. `options` 를 인라인 배열로 주는 화면에서 부모가 리렌더할 때 활성 표시가 첫 항목으로 튀던 것도 고쳤습니다
- `Combobox` 가 부모 리렌더에 디바운스를 되감지 않습니다. 부모가 자주 리렌더하는 화면에서는 검색이 아예 실행되지 않고 스피너만 돌았습니다
- `Menu` 항목을 고르면 포커스가 트리거로 돌아옵니다. 문서 맨 앞으로 떨어져 다음 `Tab` 이 처음부터 시작했습니다
- 오버레이 안에서 `Tab` 이 밖으로 나가지 않습니다. 패널이 키 이벤트를 막아 `Modal`·`Drawer`·`Alert` 의 포커스 트랩이 동작하지 않았습니다
- Vanilla JS 에서 `Escape` 가 최상단 오버레이만 닫습니다. `Modal` 위의 `Alert` 에서 한 번에 둘 다 닫혔습니다
- `html` 에 `overflow` 를 지정한 앱에서도 배경 스크롤이 잠깁니다. 잠금 전 인라인 `overflow` 는 축까지 그대로 복원합니다
- 닫힌 `Dropdown`·`Combobox` 가 `document` 리스너를 물고 있지 않습니다. 행마다 팝업을 두는 목록 화면에서 클릭 한 번에 행 수만큼 핸들러가 돌았습니다
- `Toast` id 가 보안 컨텍스트에 의존하지 않습니다. `http` 사내망 주소에서 첫 토스트가 예외로 죽었습니다
- `Accordion` 의 `key` 에 공백이 있으면 ARIA 참조가 깨지던 문제와, `Prose` 가 나중에 그려진 넓은 표에 탭 정지를 붙이지 못하던 문제를 고쳤습니다

## [3.21.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.21.0) - 2026-09-14
- (렌더 변경) `scrollbar-gutter: stable` 을 쓰는 앱에서 Modal·Drawer·Alert 오른쪽에 딤이 닿지 않는 15px 띠가 남고, 그 옆에 표나 카드가 닿으면 경계에 세로선이 보이던 문제를 고쳤습니다. 잠금이 그 자리를 회수해 오버레이가 실제로 덮습니다 - 색으로 흉내내던 이전 방식은 문서 배경이 단색일 때만 맞았습니다
- (렌더 변경) 잠금 중 회수된 폭은 `--bt-scrollbar-width` 로 계속 노출되고, DS 오버레이와 `Toast` 가 그 값으로 자기 위치를 상쇄합니다. **오른쪽에 고정된 앱 요소(FAB·플로팅 툴바·자체 토스트)는 같은 보정이 필요합니다** - `right: calc(16px + var(--bt-scrollbar-width, 0px))`. 3.17~3.20 안내를 따라 보정을 걷어냈던 앱은 다시 넣어야 합니다. 자세한 절차는 [MIGRATION.md](https://github.com/Bigtablet/bigtablet-design-system/blob/main/docs/MIGRATION.md) 의 v3.21.0 섹션
- 잠금이 스크롤바 자리를 실제로 회수하지 못하는 앱(`html { overflow-y: scroll }` 로 스크롤바를 못박은 경우)에서는 보정을 걸지 않습니다 - 걸면 콘텐츠만 안쪽으로 밀립니다

## [3.20.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.20.0) - 2026-09-14
- `Dropdown` 이 이제 필수 여부를 보조기술에 알립니다. `Field` 에 `required` 를 줘도 스크린리더에는 그 정보가 전혀 닿지 않았습니다 - 화면의 `*` 는 낭독되지 않고, 트리거의 `button` role 은 `aria-required` 를 지원하지 않습니다. 트리거를 APG select-only combobox(`role="combobox"`)로 옮겨 해결했고, `DatePicker`·`TimePicker`·`DateRangePicker` 도 내부가 `Dropdown` 이라 함께 적용됩니다
- 목록을 화살표 키로 훑을 때 활성 항목이 보조기술에 전달됩니다(`aria-activedescendant`). 지금까지는 시각적으로만 강조됐습니다
- 트리거의 접근 가능한 이름이 `라벨 + 현재 값` 이 됩니다(예: "권한 관리자"). **`getByRole("button")` 으로 트리거를 찾는 테스트는 `getByRole("combobox")` 로 바꿔야 합니다** - 자세한 절차는 [MIGRATION.md](https://github.com/Bigtablet/bigtablet-design-system/blob/main/docs/MIGRATION.md) 의 v3.20.0 섹션에 있습니다

## [3.19.4](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.19.4) - 2026-09-14
- `Field` 안에 `DatePicker`·`DateRangePicker`·`TimePicker` 를 넣으면 내부 선택 컨트롤들이 같은 `id` 를 나눠 갖던 문제를 고쳤습니다. 라벨이 전부 첫 번째 컨트롤을 가리켜, 종료일의 "년" 라벨을 눌러도 시작일 목록이 열렸습니다. 이제 각 컨트롤이 고유한 id 와 자기 라벨을 갖습니다
- `Field` 안의 `DateRangePicker` 에서 시작·종료 그룹이 둘 다 바깥 `Field` 라벨로 이름 붙던 것을 고쳤습니다. 각각 `startLabel`·`endLabel` 로 읽힙니다

## [3.19.3](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.19.3) - 2026-09-10
- (렌더 변경) 트리거가 스크롤로 화면 밖에 나가면 `Dropdown`·`Combobox`·`Menu`·`Tooltip` 이 닫힙니다. 가리킬 대상 없이 떠 있는 팝업이 어느 컨트롤의 것인지 읽히지 않던 문제입니다. 트리거가 조금이라도 보이는 동안에는 열려 있고, 포커스가 팝업 안에 있었으면 트리거로 되돌리되 화면을 되감지 않습니다. `Popover` 는 안에 폼을 담을 수 있어 그대로 열린 채 남습니다

## [3.19.2](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.19.2) - 2026-09-10
- (렌더 변경) 낮은 뷰포트에서 팝업이 화면 밖으로 나가고 스크롤 중 위아래로 순간이동하던 문제를 고쳤습니다. `Dropdown`·`Combobox`·`Menu`·`Popover`·`Tooltip` 이 배치된 방향에 남은 공간까지만 자라고 그 안에서 스크롤합니다. 위아래 어느 쪽도 다 들어가지 않으면 공간이 더 넓은 쪽으로 열립니다 - 뷰포트 250px 실측에서 목록이 495px 넘치던 것이 여백 안으로 들어옵니다
- (렌더 변경) `Menu`·`Tooltip` 의 높이 상한이 이제 세로 padding 과 border 를 포함합니다. `Popover`·`Tooltip` 은 그림자가 잘리지 않도록 상한을 패널 자신에 겁니다

## [3.19.1](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.19.1) - 2026-09-09
- (렌더 변경) `Field` 에 `labelAction` 을 넣으면 입력이 아래로 밀려, 같은 그리드 행의 `labelAction` 없는 칸과 입력 높이가 어긋나던 문제를 고쳤습니다. 조작 요소가 라벨 한 줄 높이로 고정된 슬롯에 담기므로 라벨 줄이 조작 요소 높이로 자라지 않습니다. 조작 요소가 라벨보다 높으면 위아래로 넘치게 둡니다

## [3.19.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.19.0) - 2026-09-09
- `Field` 에 `labelAction` 슬롯이 추가됐습니다. 라벨과 같은 줄 오른쪽에 토글·링크 버튼 같은 조작 요소를 놓을 수 있습니다. 조작 요소는 `<label>` 밖에 렌더되므로 라벨 클릭(입력 포커스)과 겹치지 않고, `Field` 의 context 밖이라 자기 `aria-label` 을 그대로 유지합니다. 라벨 옆 토글이 있어 `Field` 로 옮기지 못했던 폼이 이제 옮겨집니다

## [3.18.3](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.18.3) - 2026-09-09
- (렌더 변경) `Button` 을 disabled 로 토글할 때 배경과 불투명도가 글자 색보다 먼저 바뀌던 문제를 고쳤습니다. transition 목록에 `background` 와 `opacity` 가 빠져 있어 두 속성만 즉시 튀고 글자 색만 뒤따라 흐려졌습니다. Vanilla 의 `.bt-button` 도 같이 맞췄습니다

## [3.18.2](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.18.2) - 2026-09-08
- `DatePicker` 와 `Pagination` 의 구 `onChange` 가 이제 편집기에서 폐기로 표시됩니다. 지금까지는 주석 산문에만 "deprecated" 라고 적혀 있어 타입에 실리지 않았고, 그래서 IDE 취소선도 경고도 없었습니다. 동작은 그대로이며 권장 prop 은 각각 `onValueChange` · `onPageChange` 입니다
- Storybook 문서를 컴포넌트 전 범위로 보강했습니다. "여럿 중 무엇을 쓰나" 를 답하는 비교표 네 개가 새로 들어갑니다 - 로딩 표시 4종, 선택 컨트롤 4종, 날짜·시간 3종, 내비게이션 셸 3종. 각 표는 관련 컴포넌트 어디로 들어와도 같은 자리에 보입니다
- 문서가 코드와 어긋나 있던 곳들을 바로잡았습니다 - `Dropdown` 의 `fullWidth` 가 no-op 이라는 점, `Toggle` 의 `ariaLabel` 이 필수라는 점, `Menu` 가 3.18.0 부터 포탈된다는 점, `DatePicker` 반환 형식이 `mode` 에 따라 갈린다는 점

## [3.18.1](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.18.1) - 2026-09-07
- (렌더 변경) `Dropdown`·`Combobox` 목록이 트리거보다 좁을 때 옵션 라벨을 자르던 문제를 고칩니다. 트리거 폭은 이제 **하한**이라 목록이 내용만큼 넓어집니다 - 48px 컨트롤에서 `02` 가 `0.` 로 접혔습니다. 뷰포트 가용 폭은 그대로 상한이고, `DateRangePicker`·`DatePicker`·`TimePicker` 도 내부가 `Dropdown` 이라 함께 해결됩니다 (React·Vanilla 양쪽)
- `Menu` 는 3.18.0 부터 `body` 로 포탈되는데 문서에는 "포탈하지 않는다"가 남아 있었습니다 - `docs/COMPONENTS.md` 를 정정했습니다

## [3.18.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.18.0) - 2026-09-03
- (렌더 변경) `Dropdown`·`Combobox`·`Menu` 팝업이 포탈로 렌더돼 `overflow: hidden` 인 조상(카드·표 래퍼)에 잘리지 않습니다. 뷰포트를 벗어나면 위로 뒤집고 폭·높이를 뷰포트 안으로 제한합니다 (React·Vanilla 양쪽). `DatePicker`·`TimePicker`·`DateRangePicker` 도 내부가 `Dropdown` 이라 함께 해결됩니다
  - **소비자 확인 필요**: 팝업이 `body` 로 이동하므로 트리거 기준 하위 선택자(`.my-card .dropdown_list`)로 스타일링한 규칙은 더 이상 적용되지 않습니다 - 클래스만으로 선택해야 합니다
- (렌더 변경) 오버레이가 열리는 동안 예약된 거터만 먼저 어두워지던 문제를 고칩니다. 거터 색이 딤의 진입 애니메이션과 같은 진행도를 따라가고, 중첩 오버레이에서는 겹친 딤 두께를 씁니다 (React·Vanilla 양쪽)
- (렌더 변경·다크 전용) 다크 테마에서 상태색 텍스트의 대비를 고칩니다. `danger` Button 의 outline·tonal·text 라벨과 Vanilla 의 TextField helper·Alert 제목(variant 포함)·필수 표시가 2.85~3.94:1 로 AA 미달이었습니다 - 다크 대응 토큰으로 바꿔 6.66:1 이상이 됩니다. **라이트 렌더는 바뀌지 않습니다**
- `BreadcrumbItem.as` 를 추가해 라우터 `Link`(`next/link` 등)로 렌더할 수 있습니다. `NavLink` 도 `Button`·`SidebarItem` 과 같은 `as` 계약으로 열었습니다(기본값 `"a"`)
- Vanilla 에 텍스트용 상태색 토큰 4종을 추가합니다 - `--bt-color-{error,success,warning,info}-text`. 기존 `--bt-color-{...}` 는 배경·테두리 전용입니다
- `useSpringPresence` 에 `onProgress` 옵션이 추가됩니다 - 진입/퇴출 진행도를 프레임마다 받습니다

## [3.17.3](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.17.3) - 2026-09-03
- (렌더 변경) 오버레이가 열릴 때 예약된 스크롤바 거터에 밝은 띠가 남던 문제를 고칩니다. 그 띠는 캔버스(루트 배경)가 칠하는 영역이라 dim 이 닿지 못했습니다 - 잠금이 딤을 캔버스 색 위에 합성해 루트 배경색으로 심습니다 (React·Vanilla 양쪽)
- 잠금 중 루트에 `data-bt-scroll-locked` 가 붙습니다. 고정 요소나 자체 오버레이를 잠금 상태에 맞춰 조정할 때 쓸 수 있습니다
- 3.17.1 이 넣었던 오버레이의 음수 `right` 오프셋은 제거됐습니다 - 페인트되지 않는 죽은 코드였습니다. 같은 오프셋을 자체 오버레이에 넣어 둔 앱은 걷어내면 됩니다

## [3.17.2](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.17.2) - 2026-09-03
- (렌더 변경) `disabled` 를 준 `type="static"` Chip 의 라벨이 더 이상 흐려지지 않습니다. static 은 컨트롤이 아닌 텍스트 라벨이라 흐리면 대비가 1.68:1 로 AA 미달이었습니다 - remove 버튼만 흐려집니다
- `fast-uri` 오버라이드를 `^3.1.6` 으로 올려 dev 전용 의존성의 high 경보 4건을 닫습니다 (배포 패키지에는 영향 없음)

## [3.17.1](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.17.1) - 2026-09-03
- (렌더 변경) 오버레이가 열릴 때 `position: fixed` 요소가 스크롤바 폭의 절반만큼 움직이던 문제를 고칩니다. 스크롤 잠금이 거터를 놓지 않고 예약해 ICB 폭을 유지하고, dim 은 예약된 거터를 넘어가 덮습니다 (React·Vanilla 양쪽)
- (렌더 변경) `--bt-scrollbar-width` 로 고정 요소를 직접 보정하던 앱은 **그 보정을 지워야 합니다** - 잠금이 더 이상 폭을 바꾸지 않으므로 보정이 이중으로 걸립니다

## [3.17.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.17.0) - 2026-09-03
- 폼 계층을 DS 가 소유합니다. `Field` 가 라벨·필수 표시·도움말·에러와 `aria-describedby`·`aria-invalid` 연결을 갖고, `Form` 이 `errors` 맵을 각 필드로 흘립니다 — 입력 11종이 여기에 연결됩니다
- `DataView` 를 추가했습니다. 목록 화면의 네 상태(로딩·에러·빈 목록·데이터)와 툴바·선택 액션·페이지네이션을 한 곳에서 처리합니다
- `Combobox` — 후보를 서버에서 가져오는 선택 입력. 디바운스·로딩 표시·응답 경합 차단·"검색 전"과 "결과 없음" 구분을 DS 가 처리합니다
- `TagInput` — 후보 목록에 없는 값을 사용자가 만들어 넣는 다중 입력. Enter 가 폼을 제출하지 않고, 빈 입력에서 Backspace 로 마지막 태그를 지우고, 붙여넣은 목록을 쉼표·줄바꿈으로 나눕니다
- `AppShell` · `PageHeader` — 관리자 화면의 껍데기와 제목 줄. 스크롤은 문서가 갖습니다(본문을 스크롤 컨테이너로 만들면 `Modal`·`Drawer` 의 스크롤 잠금이 닿지 않습니다)
- `LocaleProvider` 를 추가했습니다. DS 가 스스로 렌더하는 문구 63개를 카탈로그로 옮겨, `locale="en"` 하나로 전환하거나 `messages` 로 한 줄만 덮어쓸 수 있습니다. Provider 를 감싸지 않으면 지금과 똑같습니다
- `Stat` · `DescriptionList` · `Timeline` — 지표 한 칸, 이름·값 목록(`<dl>`), 진행 상황(`<ol>`)
- `DateRangePicker` · `TimePicker` — 거꾸로 된 기간을 만들 수 없고(종료일의 최소값이 시작일), 시각은 `minTime`/`maxTime` 이 시 목록까지 좁힙니다
- `as` prop 이 어떤 요소·컴포넌트든 받습니다. `Button`·`SidebarItem`·`BottomNavItem`·`Container`·`Grid`·`Section`·`Stack` 에서 `as={Link}`(Next.js) 가 됩니다. 기존 타입 이름은 deprecated 별칭으로 남겨 두었습니다
- (렌더 변경) 스크롤 컨테이너 10곳(React 8 · Vanilla 2)의 스크롤바가 얇아지고 DS 색을 씁니다. 소비자는 `@include token.scrollable;` 로 같은 모양을 얻습니다
- (렌더 변경) `Dropdown`·`Combobox` 에서 방향키로 옮긴 활성 항목이 화면 밖에 있으면 따라 스크롤합니다 — 포커스가 입력에 남는 패턴이라 브라우저가 해 주지 않던 부분입니다
- (렌더 변경) `DatePicker` 의 `minDate` 가 연 목록도 좁힙니다. 이전에는 월·일만 제한돼 `minDate` 보다 이전 연도를 고를 수 있었습니다. 연 칸 너비와 비활성 라벨 대비(2.38:1 → 5.0:1)도 함께 고쳤습니다
- (렌더 변경) `Sidebar` 가 하단 BottomBar 로 변신할 때 `--bt-bottom-inset` 을 채웁니다. 그 값을 읽는 플로팅 요소가 이제 BottomBar 를 비켜 갑니다
- 문장 속 링크 규약(`.text_link`)과 `Prose` 밖에서 쓰는 인라인 링크 스타일을 추가했습니다
- `Foundation/Z-Index` 스토리가 실제 레이어 7개를 그립니다. 이름 12개를 레이어 12개로 그려 라벨이 겹치던 문제와, 의미 이름이 전부 "공통 레이어" 로 표시되던 문제를 고쳤습니다

## [3.16.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.16.0) - 2026-08-25
- `Textarea` 에 `toolbar` 슬롯을 추가했습니다. 서식 툴바를 테두리 안쪽에 넣어 포커스 표시·모서리·구분선을 DS 가 처리합니다 — 소비자가 내부 클래스를 건드리던 3곳이 사라집니다
- 비활성 `Textarea` 의 툴바는 흐려질 뿐 아니라 상호작용도 막힙니다

## [3.15.2](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.15.2) - 2026-08-25
- 오버레이가 닫히는 동안 스크롤 잠금이 먼저 풀려, `scrollbar-gutter: stable` 환경에서 오른쪽에 빈 띠가 보이고 배경 콘텐츠가 튀던 문제를 고쳤습니다 (`Modal`·`Drawer`)
- Vanilla 모달이 좁은 화면에서 잘리던 문제를 고쳤습니다 (375px 에서 우측 89px 잘림 — React 는 3.15.0 에서 이미 수정)

## [3.15.1](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.15.1) - 2026-08-25
- `scrollbar-gutter: stable` 을 쓰는 앱에서 오버레이(Modal·Alert·Drawer) 오른쪽에 배경색 띠가 남던 문제를 고쳤습니다. 스크롤 잠금이 예약된 거터를 재지 못해 보정이 걸리지 않았습니다 — React 와 Vanilla 양쪽 다 적용됩니다

## [3.15.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.15.0) - 2026-08-24
- `Modal` 이 좁은 화면에서 잘리고 우상단 닫기 버튼이 화면 밖으로 나가던 문제를 고쳤습니다 (기본 `width` 만으로도 375px 화면에서 재현됐습니다)
- `Modal`·`Drawer` 닫기 버튼 여백이 패널 패딩에서 파생됩니다 - 데스크톱에서 X 가 내용 열 밖으로 20px 튀어나가던 어긋남이 사라집니다
- spacing 스케일에 10·64·96·128, 타이포에 `font_size_10` 을 추가했습니다 (`Section` 의 화면 단위 여백과 조밀한 컨트롤 여백이 raw 값이었습니다)
- vanilla 예제·문서의 라벨이 실제 입력과 연결됩니다 (`for`/`id`, 날짜 선택은 `role="group"`)
- 회귀 검사 추가 - 오버레이 닫기 버튼 기하, prop 기본값 3축(노출 문자열 한글·JSDoc·문서 표)

## [3.14.2](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.14.2) - 2026-08-24
- Modal 이 처음부터 열린 상태로 마운트돼도(전역 모달 스택·조건부 렌더) 등장 애니메이션이 나옵니다
- `prefers-reduced-motion` 에서 Toast·Drawer·Popover·Tooltip·Menu·Dropdown 의 한 프레임 깜빡임을 없앴습니다
- Modal·Alert 의 진입/퇴출 스프링 값을 공용화하고 진입에도 오버슈트를 없앴습니다
- prop 기본값 3축(노출 문자열 한글 · JSDoc `@default` · `docs/COMPONENTS.md` 표)을 CI 에서 검사합니다

## [3.14.1](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.14.1) - 2026-08-24

- **`Prose` 제목 굵기 계층 수정 (렌더 변경)** - `h1`·`h2` 가 접미사 없는 타이포 변형(regular 400)을 써서 본문과 같은 굵기였고, `h3`~`h6` 만 700 이라 **`h1` 이 `h3` 보다 가늘게** 보였다. 제목 전부 bold 변형으로 교체했다. 스케일이 24px 이상 bold 에서 자간을 조이므로(`-0.01em`) `h1` 은 `md`·`lg` 양쪽에서, `h2` 는 `lg` 에서 자간도 함께 복원된다
- `Prose` `size="lg"` 가 크기·행간을 손으로 적는 대신 한 단계 위 믹스인을 쓴다 - 값은 이전과 같고(28/36 · 24/32 · 20/28) 빠져 있던 자간만 따라온다
- `docs/COMPONENTS.md` `Prose` 절에 **굵기·자간 표**(md/lg × h1~h6 + 본문) 추가 - 이전 `size` 표에는 크기만 있어 굵기가 어디서 오는지 알 수 없었다. `h1` 밑줄이 문서 제목일 때 장식 중복이라는 점과 opt-out 도 명시
- 회귀 방지 - `scripts/check-prose-headings.sh` 가 빌드 CSS 에서 md·lg × h1~h6 열두 제목이 전부 700 인지 확인한다. jsdom 은 스타일시트를 계산하지 않아 단위 테스트로는 잡을 수 없는 종류다
- **stylelint 에 raw 값 금지 4개** - `word-break: break-word`(한글 어절 중간 끊김) · `clip: rect()`(sr-only 복제) · 두 자리 이상 `z-index`(DS 레이어를 손으로 적음) · 숫자 `font-weight`(스케일·자간 램프 이탈). 컴포넌트 내부 겹침용 `z-index: 0/1/2` 는 허용. 이 규칙이 잡은 실제 이탈 2건(`sidebar`·`bottom-nav` 의 `600`)을 `$font_weight_semi_bold` 로 교체했고 산출 CSS 는 동일하다
- CI - `check:css-vars` · `check:prose` 를 빌드 뒤 스텝으로 편입했다(둘 다 지금까지 수동 실행 전용). `lint:css` 가 `src/vanilla/**` 를 보지 않아 `.stylelintrc.json` 의 vanilla override 가 도달하지 못하던 것도 고쳤다

## [3.14.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.14.0) - 2026-08-24

- **`Prose` `size="lg"` 가 본문까지 키운다 (동작 변경)** - 이전까지 제목만 키우고 본문은 `md` 와 같은 15px/22.5px 였다. 약관·정책처럼 페이지를 채우는 긴 본문이 오히려 작아져서 그 용도에 쓸 수 없었다. 이제 16px/28px(1.75)이고 `p`·`li`·`blockquote`·표 셀이 함께 커진다(`code` 는 13px 고정폭 유지). `h4`~`h6` 은 본문과 같은 크기가 되지 않도록 16 → 18px. **`md` 는 영향 없음**
- **z-index 를 역할 이름으로 노출** - `token.$z_content`(10) · `$z_chrome`(100) · `$z_app_chrome`(150) · `$z_notification`(200) · `$z_loading`(500) · `$z_popup`(1000) 과 같은 이름의 CSS 변수 `--bt-z-*`, TS `zIndex` 키. 이전에는 레벨 이름(`$z_level2`)뿐이라 어떤 컴포넌트가 어느 레이어에 있는지 알려면 배포 CSS 를 grep 해야 했다. `$z_level*` 은 그대로 유지된다
- `--bt-z-app-chrome`(150) - 앱이 소유한 하단·상단 크롬을 DS 크롬(100) 위, 알림(200) 아래에 놓기 위한 대역. `calc(var(--bt-z-notification) - 1)` 처럼 역할 이름 기준으로 계산해도 된다
- DS 컴포넌트 14파일 17선택자를 역할 토큰으로 교체 - **z-index 값은 하나도 바뀌지 않았다**
- **Vanilla z-index 정렬 (동작 변경)** - `--bt-z-modal` 1000 → 100, `--bt-z-toast` 1000 → 200(이전엔 미사용). 둘 다 1000 이라 Vanilla 에서 모달과 토스트의 순서를 정할 수 없었고 React(100/200)와도 어긋났다. `.bt-toast` 는 이전에 `z-index` 가 없어 DOM 순서에 의존했다. 두 이름은 역할 변수의 별칭으로 남아 오버라이드 가능하다 - **`101`~`999` 사이 자기 레이어가 있는 Vanilla 페이지는 점검 필요** (`docs/MIGRATION.md`)
- 문서 - `docs/THEMING.md` 에 레이어 표와 "DS 레이어 사이에 앱 레이어 놓는 법", `docs/COMPONENTS.md` `Prose` `size` 표에 본문 열 추가. `scripts/check-css-vars.sh` 가 "이것만 내보낸다" 고 주장하는 문서 4곳(THEMING 포함)을 모두 검사한다

## [3.13.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.13.0) - 2026-08-21

- **a11y 문자열 정책 통일 (동작 변경)** — 기본값은 한글, 모든 문자열은 prop 으로 교체 가능. 이전엔 절반이 한글·절반이 영문이라 컴포넌트마다 말하는 언어가 달랐다. `Dropdown` 은 형제 prop 이 이미 한글인데 `placeholder` 만 영문이라 한 컴포넌트 안에서도 갈려 있었다
- 교체 수단이 아예 없던 4곳에 prop 신설 — `TextField.clearLabel`(`"지우기"`), `Pagination.navLabel`(`"페이지 이동"`), `Breadcrumb.navLabel`(`"현재 위치"`), `ToastProvider.regionLabel`(`"알림"`). 랜드마크·리전 이름은 스크린리더의 리전 목록에 그대로 뜬다
- 영문 기본값 10건을 한글로 — `FileInput.label`(화면에 보이는 버튼 텍스트), `DatePicker` 의 `yearLabel`·`monthLabel`·`dayLabel`·`minDateSrFormat`·`selectableRangeUntilTodaySrText`, `Pagination` 의 `prevLabel`·`nextLabel`, `TopLoading.ariaLabel`, `ToastProvider.closeAriaLabel`, `Spinner.ariaLabel`, `TextField.passwordToggleLabels`, `Dropdown.placeholder`. **다국어(ko/en) 앱은 업그레이드 전에 라벨을 주입할 것** — `docs/MIGRATION.md` 참고
- `Modal`·`Drawer` 가 닫히는 순간의 내용을 붙잡는다 — `children`·`title`·`description`·`footer` 를 함께 얼려, 부모가 `open` 과 같은 값에 데이터를 묶어도 내용이 패널보다 먼저 사라지지 않는다. 앱이 두던 shim(`useState` + `useEffect`)이 불필요해진다
- `Modal`·`Drawer` 에 `dismissible` 추가 — Escape 와 오버레이 클릭을 한 축으로 묶는다. `closeOnOverlay={false}` 만으로는 Escape 로 여전히 닫혀 폼 입력을 지키지 못했다. `dismissible={false}` 여도 Escape 스택에는 등록되어 아래 오버레이가 대신 닫히지 않는다
- `token.visually_hidden` · `visually_hidden_reset` · `visually_hidden_focusable` 믹스인 추가 — 스크린리더 전용 숨김 레시피가 손으로 7곳에 복제돼 있었고 4곳은 deprecated `clip: rect()` 만 써서 `clip-path` 가 없었다. Vanilla 에 `.bt-sr-only-focusable`(스킵 링크) 신설
- `--bt-bottom-inset` 을 DS 몫(`--bt-bottom-nav-inset`)과 앱 몫(`--bt-bottom-inset-app`)의 합으로 분리 — 앱이 소유한 하단 크롬(플로팅 바·고정 액션 바)을 표현할 수단이 없었다. 같은 변수를 양쪽이 쓰면 `:has()` 특이도가 같아 CSS 로드 순서가 승자를 정하고 둘이 동시에 있을 때 합성되지 않았다. 읽는 쪽은 `--bt-bottom-inset` 하나만 그대로 쓰면 된다

## [3.12.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.12.0) - 2026-08-21

- `Prose` 컴포넌트 추가 - 마크다운·리치텍스트 본문을 DS 타이포로 조판한다. `size="md" | "lg"`, 루트 ref forwarding, 넘치는 `pre`·`table` 에만 `tabindex="0"` 를 붙여 키보드로 스크롤되게 하고 `ResizeObserver` + `MutationObserver` 로 다시 계산한다
- `Modal` 6건 수정 - 패널에서 시작한 드래그를 오버레이에서 놓아도 닫히지 않고(누른 곳과 놓은 곳이 모두 오버레이여야 닫는다), 내용이 길면 제목·푸터는 고정된 채 본문만 스크롤하며(`100dvh` 기준), 제목이 `heading_large_responsive` 로 좁은 화면에서 접히지 않는다. 패널의 `role="document"` 제거, 퇴출 완료 후 발화하는 `onExited` 추가
- `Drawer` 를 `Modal` 과 같은 오버레이·dialog 계약으로 - 위 수정 중 5건이 `Drawer` 에는 빠져 있었다. 오버레이 닫힘 판정, `role="document"` 제거, `onExited`, 키보드로 스크롤되는 본문, 접근성 이름 폴백 제거
- **접근성 이름 폴백 제거 (동작 변경)** - `Modal` · `Drawer` · `Popover` 가 이름이 없을 때 영문 `"Dialog"` 로 채우던 것을 없앴다. 한국어 제품에서 그대로 낭독됐고, 무엇보다 이름 누락을 가려 axe `aria-dialog-name` 이 거짓 통과했다. `title` · `ariaLabel` 중 하나는 반드시 줘야 한다
- `Toast` × `BottomNav` 겹침 해소 - `--bt-bottom-inset` 계약 신설. `body:has(.bottom_nav)` 에서 BottomNav 높이로 설정되고 `Toast` 가 스스로 비켜난다. 앱 CSS 보정이 필요 없다. `.bottom_nav` 를 `border-box` 로 바꿔 실제 높이와 값이 일치한다(safe-area 이중 계산으로 1px 틀어졌음)
- `EmptyState` 에 `fillHeight` 추가 - 부모 높이를 채우고 세로 중앙 정렬한다. 앱마다 만들던 래퍼가 필요 없다
- `TextField` 에 `identifier` 추가 - `l`·`I`·`1` 과 `0`·`O` 를 구분되게 렌더한다(Pretendard `cv05`·`cv08` + `slashed-zero`). 아이디·인증코드·시리얼처럼 화면을 보고 한 글자씩 옮겨 적는 값에 쓴다. Vanilla 는 `.bt-text-field__input--identifier`
- **한글 줄바꿈 수정 (동작 변경)** - `Button` · `Toast` 가 `word-break: break-word` 로 어절 중간에서 끊었다(`안녕하세` / `요`). 새 믹스인 `token.wrap_keep_all`(`overflow-wrap: anywhere` + `word-break: keep-all`)로 통일했고 Vanilla `.bt-button` · `.bt-toast` 도 같다. 줄바꿈 위치가 바뀐다
- `Toggle` 히트 영역이 tap target 하한을 충족 - 트랙 모양은 그대로 두고 `::after` 로 넓혔다. 데스크탑 32px / 좁은 화면 40px. Vanilla 도 미러링
- SCSS 믹스인 3개 추가 - `token.hairline($side, $color)`(1px 경계선), `token.wrap_keep_all`(한글 줄바꿈), `token.legible_identifiers`(식별자 판독)
- `a11y` 토큰에 `$tap_target_dense` 가 인터랙티브 컨트롤의 하한이라는 것과 마우스 전용 내부 도구(admin 등)의 예외를 명시
- 문서 - 컴포넌트가 노출하는 CSS 변수·마운트 수명·포털 계약(`Modal`·`Drawer` 도 `document.body` 로 포털한다), React/Vanilla 번들별 변수 차이, 하드코딩 대신 쓸 토큰 매핑. 드리프트 감지용 `scripts/check-css-vars.sh` 추가
- Storybook - 설명을 한글 단독으로 정리, GitHub Pages 하위 경로에서 깨졌던 로고·파비콘 경로 수정

## [3.11.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.11.0) - 2026-08-20

- `TextField` 에 조작 슬롯 `leadingAction` · `trailingAction` 추가 - 아이콘 슬롯(`leadingIcon`·`trailingIcon`)은 장식 전용이라 `aria-hidden` 을 유지하고, 포커스 가능한 요소는 이 새 슬롯에 넣는다. 아이콘 칸의 위치·크기 CSS 를 그대로 재사용하고 넘긴 요소가 40x40 히트 영역을 채운다
- 아이콘 슬롯에 버튼을 넣으면 발생하던 접근성 위반 해소 - `aria-hidden` 조상 때문에 포커스는 가는데 보조기기엔 존재하지 않는 요소가 되어 WCAG 4.1.2(Name/Role/Value) 위반이었고, Chrome 은 `Blocked aria-hidden on an element because its descendant retained focus` 를 남기며 `aria-hidden` 적용을 거부했다
- `TextField` 에 비밀번호 표시/숨기기 토글 내장 - `showPasswordToggle` 로 켜고, 문구는 i18n 때문에 `passwordToggleLabels` 로 앱이 주입한다(기본값 영문). 오른쪽 칸 우선순위는 `showPasswordToggle` > `clearable` > `trailingAction` > `trailingIcon`
- `TextField` 내장 버튼이 `disabled` 를 따르도록 수정 - 비밀번호 토글과 지우기(X) 버튼이 비활성 필드에서도 포커스·클릭됐다(비활성 입력의 비밀번호를 드러낼 수 있었음). 비활성 스타일은 `opacity` 만 걸고 `pointer-events` 는 건드리지 않는다
- `EmptyState.illustration` · `ErrorState.icon` 의 장식 슬롯 계약 명시 - 두 슬롯은 `aria-hidden` 으로 접근성 트리에서 제외되고, 조작 요소는 기존 `action` 슬롯을 쓴다. `ErrorState` 의 래퍼는 필수다(기본 아이콘이 이름 없는 svg 라서 빼면 `role="alert"` 이 이름 없는 그래픽까지 읽는다)
- `TextField` 아이콘·조작 칸 치수를 `$tap_target_compact` 토큰으로 교체 (하드코딩 40px 제거, 값 동일)

## [3.10.1](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.10.1) - 2026-08-18

- 오버레이 스크롤 잠금이 스크롤바 폭을 보정 - Modal · Drawer · Alert 가 열릴 때 사라지는 스크롤바 폭을 재서 `body` `padding-right` 로 되돌린다. 잠금 시 배경 콘텐츠가 그 폭만큼 튀던 문제 해소. 소비자가 이미 준 `padding-right` 에 더하므로 기존 여백은 유지된다
- `--bt-scrollbar-width` 노출 - 위 보정에 쓰인 실측 폭을 `:root` 로 함께 내보낸다(잠금 밖에서는 `0px`). `right` 기준 고정 요소는 잠금 중 그만큼 밀리므로 `right: calc(16px + var(--bt-scrollbar-width))` 로 자체 보정하면 된다
- `scrollbar-gutter: stable` 앱에서 오버레이가 전폭을 덮도록 수정 - 거터가 예약된 채 남으면 `position: fixed` 의 컨테이닝 블록이 콘텐츠 영역이라 dim 옆에 밝은 띠가 남았다(`100vw`·`100dvw`·`100lvw` 로도 넘을 수 없음). 잠금 동안 거터를 놓고 그만큼을 위의 `padding-right` 가 대신 잡는다. 해제 시 원복
- 잠금 해제 시 인라인 스타일 복원 정확도 개선 - 기존에는 `overflow` 를 계산값으로 저장해 되써서 원래 없던 인라인 선언이 생기고 소비자 스타일시트 규칙을 덮을 수 있었다. 인라인 값만 스냅샷해 되돌린다
- Vanilla 번들에도 동일 적용 - `/vanilla` CSS·JS 는 별도 번들이라 Thymeleaf/JSP 폼도 같은 문제를 겪었다
- (개발) 3중 복제였던 잠금 로직을 `utils/scroll-lock.ts` 로 통합 (Modal · Drawer · Alert). 내부 유틸이라 공개 export 는 변화 없음

## [3.10.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.10.0) - 2026-08-18

- 자동완성(autofill) 입력칸을 DS 가 소유 - 크롬/사파리가 `!important` 로 강제하는 UA 배경(연한 라벤더)·글자색을 DS 표면 토큰으로 덮는다. DS 폼 컨트롤은 배경을 컨테이너가 갖고 입력 요소가 투명해서, 자동완성된 칸만 옆 칸과 다른 색이 되고 다크 테마에선 밝은 상자로 튀던 문제 해소. `style.css` 만 import 하고 있으면 자동 적용되고 소비자가 따로 할 일은 없다
- 상태별 표면 유지 - `variant="filled"` 는 dim 채움(포커스 시 solid)을, `disabled` 는 비활성 표면·글자색을 그대로 유지한다. 에러 칸은 배경이 아니라 테두리로만 구분된다
- 둥근 모서리 유지 - UA 배경을 덮는 inset 그림자가 네모라서 컨테이너 모서리를 각지게 만들던 문제를, 자동완성된 칸에서만 컨테이너를 `:has()` 로 클리핑해 해결
- DS 컴포넌트 밖 native 입력도 커버 - 규칙이 `input`/`textarea`/`select` 요소 셀렉터라 `TextField` 로 감싸지 않은 native 입력에도 적용된다
- Vanilla 번들에도 동일 적용 - `/vanilla` CSS 는 별도 번들이라 Thymeleaf/JSP 폼도 같은 문제를 겪었다 (입력 요소가 배경·반경을 직접 가져 클리핑 규칙은 불필요)

## [3.9.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.9.0) - 2026-08-06

- Vanilla Dropdown 다중 선택·검색 지원 - React `<Dropdown multiple searchable>` 과 동등하게 `data-multiple` / `data-searchable`(또는 JS 옵션) 지원. 선택 시 패널 유지·"N개 선택" 요약·좌측 체크 슬롯·같은 `name` 반복 hidden input, 한글 IME 조합 중 필터 보류, 필터된 목록 기준 방향키·`role="combobox"` 이동 등 WAI-ARIA APG Combobox 정합. 기존 평면 `<ul>` 마크업은 그대로 동작
- TextField `variant` · `success` prop 추가 - `variant="outline"`(기본, 기존 렌더링과 동일) / `"filled"`, 검증 통과 상태 `success`(`error` 와 동시 지정 시 `error` 우선, `aria-invalid` 는 켜지 않음). Vanilla `--filled` / `--success` 와 1:1 대응
- Dropdown `variant` prop 복원 - v2.4.0 부터 no-op 이던 `@deprecated variant` 를 `"outline"`(기본) / `"filled"` 로 실제 동작하게 되살림. **(주의: 구현된 적 없는 `variant="ghost"` 제거 - 넘기던 호출부는 타입 에러, 런타임 렌더링은 불변)**
- Vanilla Card body·footer 구획 추가 - React Card 의 `heading` / `children` / `footer` 3단 구성에 맞춰 `.bt-card__body` · `.bt-card__footer`(`--start/between/end`) 추가, 예시의 `__title` 을 시맨틱 헤딩으로 교체. **(주의: `.bt-dropdown__option` 이 `space-between` → `flex-start` 로 변경 - 우측 정렬 요소를 두던 마크업은 `.bt-dropdown__option-content` 로 감싸야 함)**
- Vanilla Dropdown 초기화 버그 수정 - 마크업의 placeholder 문구를 라이브러리 기본값이 덮어쓰던 문제, 다중 모드에서 서버 렌더링된 hidden input 을 값 읽기 전에 지우던 문제 수정 (Thymeleaf `th:field` 영향)
- TextField filled × disabled 테두리 수정 - 특이도 동률로 disabled 규칙이 이겨 filled 에 회색 테두리가 되살아나던 문제 수정
- (개발) 콜백 우선순위·danger×variant 테스트 커버리지 - canonical/deprecated 콜백 쌍 10종의 우선순위와 FileInput 의 both-call 예외, Button `danger` × 4 variant 조합을 자동 검증

## [3.8.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.8.0) - 2026-08-05

- Tooltip·Popover 뷰포트 충돌 회피 + 진입/퇴출 애니메이션 - `body` 포탈 + `position: fixed` 로 조상의 `overflow`/`transform` 을 벗어나 잘리지 않게 하고, flip→shift→shrink 로 화면 안에 맞추도록 재배치. Tooltip 은 언마운트 전에 퇴출 애니메이션을 재생 (#429, #431). **(주의: 오버레이가 `body` 로 포탈됨 - z-index/스타일 상속을 부모 트리 기준으로 가정하던 코드는 확인 필요)**
- IconButton 접근 이름 필수화 - `aria-label` 또는 `aria-labelledby` 중 하나를 반드시 받도록 판별 유니온 타입으로 강제. **(주의: 접근 이름 없이 쓰던 호출부는 타입 에러 - 하나를 추가해야 함)**
- 접근성 accessible name 보강 - NavBar 로케일 트리거·IconButton·Popover dialog 에 접근 이름 부여
- 공개 컴포넌트 타입 16종 barrel re-export - `import type { ButtonProps } from "@bigtablet/design-system"` 형태로 직접 임포트 가능
- Vanilla 번들 React API 정합 - 클래스명·JS 콜백을 React 쪽 canonical 이름으로 통일하고 레거시 alias 제거. **(주의: 구 Vanilla 클래스명/콜백명 제거 - `docs/MIGRATION.md` 의 v3.8.0 가이드 참고)**
- 라이선스 통일 - MIT → Bigtablet Inc. Open Source License. **(주의: 배포 패키지 라이선스 변경)**
- reduced-motion 준수 확대 - 컴포넌트 SCSS·Vanilla 번들·layout hover mixin 에 `prefers-reduced-motion` 가드 추가 (WCAG 2.1 SC 2.3.3)
- (개발) 토큰 규율·문서 정비 - stylelint 로 컴포넌트 SCSS 의 raw `rgb/rgba/hsl/hsla` 차단, 죽은 토큰 정리, PR 라벨 자동화 워크플로우 추가, 컴포넌트/아키텍처 문서 실 API 와 동기화

## [3.7.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.7.0) - 2026-08-05

- ImageCropper 문구 다국어 대응 - 조작 안내·줌 버튼/슬라이더 접근성 레이블·이동 여유 안내를 `hint`/`zoomOutLabel`/`zoomLabel`/`zoomInLabel`/`noPanHint` prop 으로 개방(각 기본값 동일 → 기존 호출부 무영향). 다국어 앱에서 스크린리더에 한국어가 고정 낭독되던 문제 해소
- ImageCropper 네이티브 div 속성 forwarding - `ImageCropperProps` 가 `Omit<HTMLAttributes<HTMLDivElement>, "onError" | "children" | "dangerouslySetInnerHTML">` 를 확장해 `id`·`data-*`·`aria-*`·`style` 등을 루트로 전달(폼/오버레이 식별·라벨 연결). `onError`(이미지 디코드 콜백)는 그대로 유지
- ImageCropper 다중 인스턴스 접근성 - hint id 를 `useId()` 로 인스턴스별 고유화해 한 화면에 크로퍼가 여럿일 때 `aria-describedby` 가 충돌하지 않도록 수정
- ImageCropper 휠 줌 정리 - 휠 확대 시 뒤 페이지가 함께 스크롤되던 문제를 네이티브 `passive: false` 리스너로 해결하고, 최신 배율 ref 를 상태 변경 지점에서 동기화해 트랙패드 연타 시 줌 델타가 유실되지 않도록 수정
- (개발) 의존성 보안 패치 - undici `^7.29.0`·fast-uri `^3.1.5`·postcss `^8.5.23` override floor 상향(Dependabot dev-scope 알림 #100-106, 배포 패키지 무관)

## [3.6.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.6.0) - 2026-08-04

- ImageCropper 신규 컴포넌트 - 드래그 이동·휠/슬라이더/버튼/키보드 줌·원형·사각 마스크·rule-of-thirds 그리드로 이미지 크롭. `crop()` 로 `Blob` 반환, `outputSize`/`outputType`/`quality`/`circular` 등 지원 (React 19 ref-as-prop)
- 다크 모드 대비 개선 - TextField·Textarea·Dropdown placeholder 를 caption 토큰으로 낮춰 다크 모드에서 hint 로 읽히도록, FileInput 빈 미리보기 텍스트를 WCAG AA(4.5:1) 충족하게 진하게
- 테마 인식 색상 - Button·IconButton·Sidebar·Pagination brand fill 을 accent 토큰으로 교체해 다크 모드에서 안 보이던 문제 해소 (nav-bar accent variant 는 brand 유지)
- FileInput 정리 - hover 시 파일명 기본 툴팁 억제(투명 input `pointer-events: none`), 라벨에 pointer 커서 직접 지정
- Button·IconButton 아이콘 크기 - 전달한 아이콘 사이즈를 늘리지 않도록 수정
- (개발) dependabot dev 의존성 버전·보안 업데이트 (react/storybook/playwright/lucide/next 그룹)

## [3.5.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.5.0) - 2026-07-16

- 접근성(a11y) 대규모 개선 - 전체 컴포넌트 감사 후 WAI-ARIA/WCAG 위반 수정: Alert 포커스 트랩, Tooltip dismissable·hoverable(WCAG 1.4.13), Toast 자동 닫힘 hover/focus 일시정지(WCAG 2.2.1), Tabs 로빙 tabindex, Checkbox·OTP `aria-invalid`, Chip·ListItem 선택 상태 노출, NavBar locale `menuitemradio`, Table `aria-busy`
- Button `as`/`href` 지원 - `<Button as="a" href="...">` 로 동일 스타일의 anchor 렌더링(링크 시맨틱), `disabled` anchor 대응. Hero CTA 가 이를 재사용
- 폼 참여 prop 추가 - Dropdown `name`(hidden input 으로 네이티브 폼 제출), Alert `closeOnOverlay`, Chip `removeLabel`(삭제 버튼 레이블 커스터마이즈)
- 오버레이 Escape 통일 - `useOverlayEscape`/`registerOverlay` 공유 스택으로 "최상단 오버레이만 닫힘"(APG) 보장, 자식 요소 Escape 우선 처리
- Modal · Drawer 포털 렌더링 - `createPortal(document.body)` 로 transform/filter 조상 아래에서도 `position: fixed` 정상 동작 (기존 인라인 렌더 → body 포털; 후손 선택자 스타일링 시 영향 가능)
- Vanilla 번들 대폭 수정 - 색상 토큰 자기참조/미정의 해소(+다크 테마), Select `<li data-value>` 서버 마크업 파싱, Select/Toggle 폼 제출 참여(`data-name`)·combobox ARIA·Modal 포커스 트랩·스크롤 잠금 카운터·FOUC 방지
- reduced-motion(WCAG 2.3.3) - Modal/Alert 진입·퇴출, Toast progress 를 `prefers-reduced-motion` 대응
- (주의) `ButtonProps` 가 discriminated union(`ButtonAsButton | ButtonAsAnchor`)으로 변경 - 런타임/공개 prop 은 100% 호환이나, 타입 레벨에서 `interface X extends ButtonProps` 확장은 불가(union 확장 불가). 확장이 필요하면 `ButtonBaseProps` 또는 `ComponentProps<typeof Button>` 사용

## [3.4.1](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.4.1) - 2026-07-10

- Modal · Drawer: 소비자 `style`/`className`/`data-*` 는 반영하되 컴포넌트의 애니메이션 style · `onClick`/`onKeyDown`(stopPropagation·Escape) · `role` 이 항상 우선하도록 정리 (소비자 style 이 오버레이 동작을 덮던 문제 수정)
- Table clickable 행 접근성 개선 - `rowClickHint` prop 으로 동작 설명을 `aria-describedby` 로 노출(셀 데이터 낭독을 가리지 않도록 `role="button"`/`aria-label` 을 tr 에 부여하지 않음)
- Dropdown 옵션 리스트 max-height 를 `$overlay_list_max_height` 토큰으로 추출

## [3.4.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.4.0) - 2026-07-09

- Dropdown `searchable`(검색 필터) + `multiple`(다중 선택) opt-in 추가 - 한글 IME 조합 대응, 선택 요약 텍스트 커스터마이즈(`selectedSummary`)
- Table 정렬(제어형 `sort` / `onSortChange`) + 행 선택(`selectable` / `selectedKeys` / `onSelectionChange`) 추가 - 전체 선택 3-state, 다른 페이지의 선택 상태 보존
- Drawer 신규 컴포넌트 - left/right/bottom 슬라이드 오버레이 (Modal 인프라 재사용, 포커스 트랩·스크롤 잠금·방향별 애니메이션)
- `iconSize` 토큰 export 추가 (xs~xl 스케일) - 컴포넌트 내부 아이콘 사이즈 하드코딩 제거
- Modal · Drawer 포커스 트랩이 "닫힌 채 마운트 후 열림" 제어형(controlled) 패턴에서 활성화되지 않던 버그 수정
- 마이그레이션 가이드 `docs/MIGRATION.md` + 테마 가이드 `docs/THEMING.md` 문서 추가
- 문서 정합화: `docs/COMPONENTS.md` 를 v3.3.0 canonical prop 이름으로 갱신, 릴리즈 노트 양식 통일, em-dash 등 타이포 정리
- (개발) Claude PR 리뷰 워크플로 도입, dev 의존성 보안/버전 업데이트

## [3.3.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.3.0) - 2026-06-25

- `ref` 전달(React 19 ref-as-prop) 지원 - Button · IconButton · Card · Container · Stack · Grid · Section
- 변경 콜백 네이밍을 Radix식 `on*Change` 패밀리로 통일 (`onValueChange` / `onCheckedChange` / `onPageChange`) - 기존 prop은 `@deprecated` alias로 호환 유지
- 접근성: Menu · NavBar 화살표키 네비게이션(WAI-ARIA APG), Tooltip `aria-describedby` 합성, ThemeProvider SSR hydration mismatch 수정
- Chip tone · 통계 카드 트렌드 WCAG AA(4.5:1) 대비 충족, Storybook 에 테마 CSS 변수 로드(Divider 등 표시 수정)
- TS 컬러 토큰을 AA 값으로 SCSS 와 동기화, `next` peer 범위를 `>=15`(React 19 호환)로 정정
- FileInput objectURL 정리 안정화, Modal Escape 핸들러 React 19 전 버전 호환
- undici dev 의존성 보안 패치 (`>=7.28.0`, 경보 6건 해소)

## [3.2.2](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.2.2) - 2026-06-18

- caption 텍스트 색을 WCAG AA(4.5:1) 충족값으로 조정하고, axe `color-contrast` 검사를 재활성화해 전 컴포넌트 대비를 CI 가 가드
- `prefers-reduced-motion` 대응 확대 - spring 훅(Modal/Toast/Dropdown/Menu/Tooltip/Popover) + CSS 모션 컴포넌트(button/checkbox/radio/toggle/tabs/sidebar/skeleton 등), 커버 7→20개
- 커밋 컨벤션에 `refactor` 라벨 추가, 미사용 changeset 설정 정리

## [3.2.1](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.2.1) - 2026-06-17

- 라이트/다크 테마 CSS custom property를 `theme.scss`로 분리 - `scss/token`을 `@use` 하는 소비자에게 테마가 강제 주입되거나 CSS Modules pure-selector 검사가 깨지던 문제 수정
- 컴포넌트 사용 시 `@bigtablet/design-system/style.css` 가 테마 변수를 제공 (단일 번들 포함)
- dark 테마 속성 중복을 mixin 으로 정리 (출력 CSS 동일)

## [3.2.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.2.0) - 2026-06-16

- `RadioGroup` 신규 컴포넌트 - Context 기반 합성 래퍼, name/value/onChange 중앙 관리
- `Popover` 신규 컴포넌트 - 클릭 트리거 non-modal 패널, placement 4방향, spring 애니메이션
- `Textarea` 신규 컴포넌트 - auto-grow, 글자 카운터, 한글 IME 정책
- `ErrorState` 신규 컴포넌트 - error boundary / widget fallback, variant page/widget
- Card variant 확장 - glass(frosted+blur), outlined(투명+테두리), interactive hover-lift, footer 슬롯
- ListItem 텍스트 슬롯 string → ReactNode 확장 (하위호환)
- 다크모드 표면 색상 navy → 순수 중성 그레이 전환
- status 색상 WCAG AA 통과 hex + container/on-container/on-surface 토큰 신설
- Badge `appearance` prop - solid/soft 지원
- Stylelint `color-no-hex` CI 게이트 도입
- semantic-release → 태그 기반 배포 전환
- 보안 취약점 6건 수정 (vite, esbuild, @vitest/browser, js-yaml)

## [3.1.1](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.1.1) - 2026-05-26

- npm v11+ 업그레이드 - OIDC Trusted Publisher 방식 npm 배포 정상화
- release workflow에 `npm install -g npm@latest` step 추가

## [3.1.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.1.0) - 2026-05-26

- `BottomNav` 신규 컴포넌트 - iOS safe-area 대응, 2-5 항목 균등 분할, `BottomNavSpacer` helper
- `Sidebar` 자동 반응형 변신 - `mode="auto"` 시 600px 미만에서 하단 bar로 전환 (CSS-only, SSR 안전)
- `SidebarItem` + `BottomNavItem` discriminated union 타입 전환 - as="a"/"button" 조합 컴파일 에러 차단
- `docs/AGENT_GUIDE.md` 신규 - AI 코딩 에이전트용 영문 레퍼런스

## [3.0.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v3.0.0) - 2026-05-26

- 다크 모드 풀 지원 - `ThemeProvider` + `useTheme` hook, CSS custom properties 자동 swap
- Navy accent 팔레트 전면 도입 - `color_accent_*` 토큰 체계
- 15+ 신규 컴포넌트: Modal, Toast, Tooltip, Menu, Dropdown, MediaCard, Hero, NavBar, Tabs, LinearProgress, FAB, FileInput, DatePicker, Pagination, Chip
- react-spring 기반 진입/퇴출 애니메이션 - Modal, Toast, Tooltip, Menu 적용
- Vanilla JS 패키지 완성 - Thymeleaf/JSP/PHP 환경 지원
- `useSpringPresence` hook 공개 - 커스텀 overlay 애니메이션 지원
- 추가 컴포넌트: Accordion · Table · Breadcrumb · EmptyState + 레이아웃 프리미티브(Container · Stack · Grid · Section)

## [2.5.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v2.5.0) - 2026-05-18

- 6개 컴포넌트에 react-spring 자연스러운 애니메이션 일괄 적용 (Dropdown, Modal, Checkbox, Radio, Button, Card)
- Modal: 오버레이 fade + 패널 scale-up 진입 / scale-down 퇴출
- Dropdown: 패널 spring 열림/닫힘 (opacity + translateY)

## [2.4.4](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v2.4.4) - 2026-05-15

- FAB / LinearProgress 테스트 타입 에러 수정
- Typography 비교 스토리 `fontWeightMap` 사용으로 수정
- OtpInput / Dropdown SCSS 축약 변수명 → 명확한 이름으로 리네임
- Biome 스캔에서 `.claude/`, tsup 빌드 아티팩트 제외

## [2.4.3](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v2.4.3) - 2026-05-11

- CI 워크플로우 경로 기반 조건부 실행 최적화
- 의존성 업데이트: `@biomejs/biome`, `chromatic`, `@semantic-release/github`, `@material-symbols/svg-400`, `@types/node`

## [2.4.2](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v2.4.2) - 2026-05-06

- Vanilla 예제 파일 함수명 복원 - lint auto-fix가 잘못 변경한 function 이름 수정
- 코드 품질 lint 에러 정리

## [2.4.1](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v2.4.1) - 2026-05-04

- 보안 취약점 수정 (npm audit fix)
- 의존성 업데이트: `@biomejs/biome`, `@commitlint/cli`, `chromatic`, `@material-symbols/svg-300`

## [2.4.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v2.4.0) - 2026-04-28

- `Dropdown` 신규 컴포넌트 - Figma 스펙 기반 완전 재설계, 옵션 그룹핑/검색/다중 선택 지원
- `Select` 컴포넌트 deprecated (Dropdown으로 대체)
- 키보드 네비게이션, aria-* 완전 지원
- TypeScript 6.0.3 업그레이드

## [2.3.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v2.3.0) - 2026-04-24

- `neutral-600`, `neutral-800` 색상 토큰 값 조정
- `bg.inverse-surface` 신규 토큰 추가

## [2.2.4](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v2.2.4) - 2026-04-20

- DatePicker `minDay` 상한 경계 유효하지 않은 입력 방어 (clamp 적용)
- Select 포커스 하이라이트 정렬 수정

## [2.2.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v2.2.0) - 2026-04-17

- Select label floating 스타일로 재설계, TextField와 높이 통일
- TextField `size` prop 추가 (sm/md/lg)
- OtpInput paste handler 개선 - 전체 입력에 적용, 첫 번째 빈 칸으로 포커스 이동
- OtpInput disabled 상태 opacity 제거, 텍스트 색상 토큰으로 처리

## [2.1.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v2.1.0) - 2026-04-16

- `OtpInput` 신규 컴포넌트 - n자리 OTP 박스형 입력, 자동 포커스 이동, paste 지원

## [2.0.7](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v2.0.7) - 2026-04-15

- `Switch` → `Toggle` 전체 리네임 (컴포넌트, SCSS, Vanilla, 문서)
- Toggle 크기 sm/md로 단순화, OFF 상태 bg 수정, disabled compound selector 수정

## [2.0.6](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v2.0.6) - 2026-04-11

- 토큰 import 경로 수정

## [2.0.5](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v2.0.5) - 2026-04-10

- Storybook 로고 및 파비콘 상대 경로 수정
- next CVE 보안 업데이트

## [2.0.4](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v2.0.4) - 2026-04-10

- next CVE 보안 업데이트

## [2.0.3](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v2.0.3) - 2026-04-10

- Chip active/pressed 상태 이중 state layer 중복 제거
- Chip hover zone 리팩토링 - trailing 아이콘 circular hover 통일

## [2.0.2](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v2.0.2) - 2026-04-10

- Chip 더블 액션 / 더블 hover 버그 수정
- Chip trailing 아이콘 circular hover 범위 수정
- Spinner 애니메이션 수정

## [2.0.1](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v2.0.1) - 2026-04-10

- 버전 초기화 패치

## [2.0.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v2.0.0) - 2026-04-10

- GitHub Pages Storybook 배포 - 클라이언트 사이드 비밀번호 보호 적용
- Chip `aria-expanded` 및 TextField clear button 접근성 개선
- `IconButton` 컴포넌트 추가

## [1.24.2](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.24.2) - 2026-04-08

- Vanilla CSS 변수 수정
- 의존성 업데이트: playwright, sass-embedded

## [1.24.1](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.24.1) - 2026-04-03

- Escape 키 핸들러 버그 수정

## [1.24.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.24.0) - 2026-04-02

- `borderWidth`, `baseBorderWidth`, `opacity`, `baseTypography` 토큰 신규 export
- border-width, opacity 토큰 Storybook foundation 스토리 추가

## [1.23.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.23.0) - 2026-04-01

- Vanilla Alert / Pagination HTML injection XSS 취약점 수정 - HTML escape 처리
- 주요 의존성 업그레이드

## [1.22.2](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.22.2) - 2026-03-31

- 보안 취약점 수정 및 의존성 업데이트

## [1.22.1](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.22.1) - 2026-03-23

- `next`를 optional peerDependency로 설정 - 중복 React 인스턴스 방지

## [1.22.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.22.0) - 2026-03-17

- Skeleton 디자인 토큰 신규 추가 및 전체 토큰 export
- Skeleton Storybook foundation 스토리 추가

## [1.21.1](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.21.1) - 2026-03-13

- 접근성 개선 (focus ring, tap target)
- 의존성 업데이트: sass-embedded, semantic-release

## [1.21.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.21.0) - 2026-03-13

- Figma 색상 변경 자동 동기화 workflow 추가
- dependabot, commitlint, husky, CODEOWNERS 설정 추가
- Node.js 20 → 22 업그레이드

## [1.20.1](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.20.1) - 2026-03-12

- Chromatic CI 환경 변수 수정 (`CHROMATIC_PROJECT_TOKEN` → `CHROMATIC_TOKEN`)

## [1.20.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.20.0) - 2026-03-12

- Size limit 설정 추가 - bundle 크기 CI 게이트
- 보안 취약점 수정

## [1.19.4](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.19.4) - 2026-03-09

- a11y / i18n 컨벤션 개선
- 구 `tokens/design-tokens.json` 제거 (src/styles/ts/tokens.json으로 대체)
- README npm 패키지 기준으로 개선

## [1.19.3](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.19.3) - 2026-03-09

- 디자인 토큰 리뷰 피드백 반영 및 Storybook color 스토리 업데이트

## [1.19.2](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.19.2) - 2026-03-05

- Storybook 10.1.11 다운그레이드 - Chromatic 빌드 오류 수정

## [1.19.1](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.19.1) - 2026-03-03

- ToastProvider SSR 하이드레이션 불일치 수정

## [1.19.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.19.0) - 2026-02-27

- 접근성 개선 - Gemini 리뷰 피드백 반영
- 단위 테스트 커버리지 강화

## [1.18.9](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.18.9) - 2026-02-26

- Chromatic main PR 빌드 오류 수정
- ESM 빌드 경고 제거

## [1.18.8](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.18.8) - 2026-02-26

- main 브랜치 push 시 자동 릴리즈 workflow 추가

## [1.18.7](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.18.7) - 2026-02-26

- README 한국어 / 영어 분리 재작성 및 상세화

## [1.18.6](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.18.6) - 2026-02-26

- rollup, lodash, lodash-es 보안 취약점 pnpm overrides로 패치
- overrides caret range 적용으로 major 버전 점프 방지

## [1.18.5](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.18.5) - 2026-02-26

- DatePicker 옵션 상세 문서 보강

## [1.18.4](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.18.4) - 2026-02-13

- Modal overflow 수정
- AI 친화적 디자인 시스템 문서 업데이트

## [1.18.3](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.18.3) - 2026-02-11

- FileInput cursor pointer 수정

## [1.18.2](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.18.2) - 2026-02-11

- FileInput cursor 수정
- JSDoc 추가

## [1.18.1](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.18.1) - 2026-02-10

- 문서 구조 재정리

## [1.18.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.18.0) - 2026-02-10

- 전체 UI 컴포넌트 단위 테스트 추가 (form, display, overlay, navigation)
- 커버리지 설정 최적화

## [1.17.4](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.17.4) - 2026-01-26

- npm 패키지 크기 최적화 - 비압축 파일 배포 제외

## [1.17.3](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.17.3) - 2026-01-26

- Vanilla CSS 빌드에서 source map 제거

## [1.17.2](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.17.2) - 2026-01-26

- 서버 개발자용 Vanilla JS 프롬프트 파일 추가

## [1.17.1](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.17.1) - 2026-01-26

- Vanilla JS CLAUDE.md 레퍼런스 추가

## [1.17.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.17.0) - 2026-01-26

- Vanilla JS 패키지 초기 릴리즈 - Thymeleaf/JSP/PHP 등 non-React 환경 지원
- Vanilla JS 문서 추가

## [1.16.2](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.16.2) - 2026-01-26

- Select portal 롤백, absolute positioning + auto-flip으로 위치 깜빡임 수정

## [1.16.1](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.16.1) - 2026-01-26

- Select overflow createPortal로 수정

## [1.16.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.16.0) - 2026-01-26

- Select 자동 flip 드롭다운 추가 - 화면 하단 여백 부족 시 위로 열림

## [1.15.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.15.0) - 2026-01-23

- 의존성 및 설정 업데이트

## [1.14.3](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.14.3) - 2026-01-22

- Checkbox disabled 디자인 수정

## [1.14.2](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.14.2) - 2026-01-21

- README 전체 컴포넌트 문서화 업데이트

## [1.14.1](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.14.1) - 2026-01-21

- 문서 업데이트

## [1.14.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.14.0) - 2026-01-21

- Spinner / TopLoading 컴포넌트 분리 (기존 Loading 분할)
- CSS Modules 제거, global SCSS 통일

## [1.13.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.13.0) - 2026-01-16

- Skeleton 디자인 토큰 추가

## [1.12.1](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.12.1) - 2026-01-15

- 버전 문서 업데이트

## [1.12.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.12.0) - 2026-01-15

- GitHub release 복원

## [1.11.6](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.11.6) - 2026-01-13

- DatePicker 윤년 버그 추가 수정

## [1.11.5](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.11.5) - 2026-01-13

- DatePicker 윤년 처리 수정

## [1.11.4](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.11.4) - 2026-01-12

- DatePicker yyyy-mm 로직 수정

## [1.11.3](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.11.3) - 2026-01-12

- 인증 차단 UI 반영

## [1.11.2](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.11.2) - 2026-01-12

- TextField 한글 IME 처리 수정

## [1.11.1](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.11.1) - 2026-01-08

- background color 토큰 추가

## [1.11.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.11.0) - 2026-01-08

- spacing 토큰 체계 정비
- 컬러 토큰 수정

## [1.10.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.10.0) - 2026-01-07

- Button `width` 속성 추가

## [1.9.1](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.9.1) - 2026-01-06

- DatePicker Select label 수정

## [1.9.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.9.0) - 2026-01-06

- DatePicker 컴포넌트 export 추가

## [1.8.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.8.0) - 2026-01-06

- Sidebar open/close 제어 기능 추가

## [1.7.2](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.7.2) - 2025-12-18

- 로컬 전용 코드 제거

## [1.7.1](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.7.1) - 2025-12-18

- Sidebar 스타일 수정

## [1.7.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.7.0) - 2025-12-18

- Sidebar 그룹 기능 추가

## [1.6.7](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.6.7) - 2025-12-18

- Radio dot 위치 수정

## [1.6.6](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.6.6) - 2025-12-17

- layout import 수정
- spacing Storybook 문서 추가

## [1.6.5](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.6.5) - 2025-12-17

- spacing 4xl, 5xl 토큰 추가

## [1.6.4](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.6.4) - 2025-12-17

- 커밋 컨벤션 수정

## [1.6.3](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.6.3) - 2025-12-17

- Sidebar pure export 제거
- 커밋 컨벤션 문서 수정

## [1.6.2](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.6.2) - 2025-12-17

- SCSS 토큰 소비처 export 추가

## [1.6.1](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.6.1) - 2025-12-16

- Pretendard Safari 폰트 로딩 오류 수정

## [1.6.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.6.0) - 2025-12-16

- 토큰 스타일링 수정
- Storybook 설정 수정

## [1.5.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.5.0) - 2025-12-16

- Modal 문서 개선

## [1.4.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.4.0) - 2025-12-16

- Button `danger` variant 추가

## [1.3.2](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.3.2) - 2025-12-04

- next 보안 업데이트

## [1.3.1](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.3.1) - 2025-12-01

- Select Option export 추가

## [1.3.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.3.0) - 2025-12-01

- Card heading 텍스트 스타일 추가
- 자동 설치 상태 수정

## [1.2.5](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.2.5) - 2025-11-24

- Button size 수정

## [1.2.4](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.2.4) - 2025-11-18

- 커밋 컨벤션 및 릴리즈 라벨 수정
- 불필요한 마크다운 파일 삭제

## [1.2.3](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.2.3) - 2025-11-13

- CSS import 수정
- 서버 컴포넌트 사용 지원
- 컴포넌트 export 정리

## [1.2.2](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.2.2) - 2025-11-11

- Sidebar, Pagination Storybook 수정
- dist 파일 수정
- pnpm 버전 언핀

## [1.2.1](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.2.1) - 2025-11-11

- Next.js 호환성 수정
- Alert 재설계
- Storybook 오류 수정, Pretendard 폰트 적용

## [1.1.3](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.1.3) - 2025-11-07

- Divider 클라이언트 지시어 수정

## [1.1.2](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.1.2) - 2025-11-07

- 클라이언트 컴포넌트 지시어 수정

## [1.1.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.1.0) - 2025-11-06

- Sidebar Next.js 라우팅 지원

## [1.0.1](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.0.1) - 2025-11-06

- Toast 위치 수정

## [1.0.0](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/v1.0.0) - 2025-11-06

- 초기 릴리즈 - Button, TextField, Checkbox, Radio, Toggle, Select, Modal, Toast, Card, Chip, Avatar, Badge, Divider, Icon, Pagination, DatePicker, FileInput, Spinner 등 기본 컴포넌트 제공
