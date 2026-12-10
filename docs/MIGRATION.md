# Migration

버전을 올릴 때 앱 코드에서 고칠 것을 버전별로 모았습니다. 먼저 아래 체크리스트를 보세요.

---

## 목차

- [업그레이드 체크리스트](#업그레이드-체크리스트)
- [개요](#개요)
- [v5.3.0 (EmptyState illustration → icon · ErrorState variant → size · ariaLabel → aria-label)](#v530-emptystate-illustration--icon--errorstate-variant--size--arialabel--aria-label)
- [v5.2.0 (입력 error → invalid · Field help → supportingText · Button isLoading)](#v520-입력-error--invalid--field-help--supportingtext--button-isloading)
- [v5.0.0 (deprecated API 제거 · Toggle → Switch 마무리)](#v500-deprecated-api-제거--toggle--switch-마무리)
- [v4.10.0 (쓰이지 않는 SCSS 믹스인 4개 · Tabs fills deprecate · Toast 기본 위치)](#v4100-쓰이지-않는-scss-믹스인-4개--tabs-fills-deprecate--toast-기본-위치)
- [v4.1.0 (옛 이름 일괄 제거 · 의미 색 prop 을 tone 으로 · variant 값 이름 통일)](#v410-옛-이름-일괄-제거--의미-색-prop-을-tone-으로--variant-값-이름-통일)
- [v4.0.1 (react-spring 제거 · useSpringHover / useSpringPresence 삭제)](#v401-react-spring-제거--usespringhover--usespringpresence-삭제)
- [v4.0.1 (radius·spacing·font SCSS 토큰이 var() 로)](#v401-radiusspacingfont-scss-토큰이-var-로)
- [v4.0.1 (컴포넌트별 CSS - style.css import 가 필요 없습니다)](#v401-컴포넌트별-css---stylecss-import-가-필요-없습니다)
- [v3.25.0 (컴포넌트 props 에서 dangerouslySetInnerHTML 제거)](#v3250-컴포넌트-props-에서-dangerouslysetinnerhtml-제거)
- [v3.22.0 (Field 가 감싼 입력의 id·ARIA 우선순위)](#v3220-field-가-감싼-입력의-idaria-우선순위)
- [v3.14.0 (Prose lg 본문 스케일 · Vanilla z-index 정렬)](#v3140-prose-lg-본문-스케일--vanilla-z-index-정렬)
- [v3.13.0 (a11y 문자열 기본값 한글화)](#v3130-a11y-문자열-기본값-한글화)
- [v3.9.0 (React variant/success)](#v390-react-variantsuccess)
- [v3.8.0 (Vanilla 패키지 정리)](#v380-vanilla-패키지-정리)
- [v3.5.0](#v350)
- [v3.3.0](#v330)
- [v3.0.0](#v300)
- [v2.4.0](#v240)
- [v1.24.1](#v1241)
- [Before / After 예시](#before--after-예시)

---

## 업그레이드 체크리스트

1. 지금 쓰는 버전을 확인합니다 - `pnpm why @bigtablet/design-system`.
2. 아래 표에서 그 버전 줄의 섹션만 **오래된 것부터** 읽고 고칩니다.
3. 패키지를 올리고 타입 체크(`tsc --noEmit`)를 돌립니다. prop 이름이 바뀐 곳은 여기서 드러납니다.
4. 타입이 잡지 못하는 것(클래스명 · 테스트의 `vi.mock` stub · 문자열 키)은 각 섹션의 "앱 쪽에서 할 일" 대로 grep 합니다.
5. 화면을 확인합니다 - [CHANGELOG](../CHANGELOG.md) 에서 지금 버전보다 새로운 `(렌더 변경)` 줄이 확인할 곳입니다.

| 지금 버전 | 읽을 섹션 |
|------|------|
| 5.3.0 이상 | 없음. API 는 그대로입니다. CHANGELOG 의 `(렌더 변경)` 만 확인합니다 |
| 5.0.0 ~ 5.2.x | [v5.2.0](#v520-입력-error--invalid--field-help--supportingtext--button-isloading) (5.2.0 미만일 때) + [v5.3.0](#v530-emptystate-illustration--icon--errorstate-variant--size--arialabel--aria-label) |
| 4.10.0 ~ 4.14.x | [v5.0.0](#v500-deprecated-api-제거--toggle--switch-마무리) (날짜 · 시간 prop 이름 · `Toggle` → `Switch` · 표기만 다르던 prop 이름 · `fills` · SCSS 믹스인 제거) |
| 4.1.0 ~ 4.9.x | [v4.10.0](#v4100-쓰이지-않는-scss-믹스인-4개--tabs-fills-deprecate--toast-기본-위치) (Toast 기본 위치) + [v5.0.0](#v500-deprecated-api-제거--toggle--switch-마무리) |
| 4.0.x | [v4.1.0](#v410-옛-이름-일괄-제거--의미-색-prop-을-tone-으로--variant-값-이름-통일) + 위 |
| 3.x | 위 + v4.0.1 세 섹션([react-spring](#v401-react-spring-제거--usespringhover--usespringpresence-삭제) · [SCSS 토큰](#v401-radiusspacingfont-scss-토큰이-var-로) · [컴포넌트별 CSS](#v401-컴포넌트별-css---stylecss-import-가-필요-없습니다)) + 지금 버전보다 새로운 v3.x 섹션 |
| Vanilla 를 3.8 미만에서 올림 | [v3.8.0](#v380-vanilla-패키지-정리) 의 치환 스크립트를 먼저 돌립니다 |

---

## 개요

- `@deprecated` 로 표시된 prop 은 표시된 동안 계속 동작합니다. 지운 버전의 섹션에 대체 방법을 남깁니다. 사용처가 적은 제거는 minor 로 내기도 했고(v4.1.0), 이름을 넓게 바꾼 v5.0.0 은 major 로 냈습니다.
- deprecated prop 외에, **동작·타입 레벨 변경**(예: 렌더링 위치 변경, 타입 형태 변경)도 소비자에게 영향이 있으면 해당 버전 섹션에 함께 정리합니다 (v3.5.0 참고).
- deprecated 별칭이 남아 있는 동안에는 신규(canonical) prop 과 구 prop 을 동시에 넘겨도 안전합니다. 내부가 `canonical ?? deprecated` 순서로 읽어 신규 prop 이 이깁니다. v3.3.0 에 deprecated 된 콜백(`onChange` 계열 · `onChangeAction`)은 v4.1.0 에서 모두 지워졌습니다.
- 각 버전 섹션은 그 버전 시점에 코드에 있던 deprecated prop 기준입니다. 지금 남아 있는 것은 `grep -rn "@deprecated" src/ui --include=index.tsx` 로 확인하세요.
- **Vanilla JS 패키지(`/vanilla`)는 deprecated 유예 없이 한 번에 정리**했습니다. 클래스 이름은 컴파일러가 잡아주지 않으므로 [v3.8.0 섹션](#v380-vanilla-패키지-정리)의 old → new 표와 치환 스크립트를 그대로 사용하세요.
- 버전은 semver 내림차순으로 정렬되어 있습니다.

---

## v5.3.0 (EmptyState illustration → icon · ErrorState variant → size · ariaLabel → aria-label)

형제 컴포넌트인 `EmptyState` · `ErrorState` 가 같은 자리를 다른 이름으로 부르던 것을 맞췄습니다. 별칭은 없습니다. JSX 에 직접 쓴 prop 은 타입 체크(`tsc --noEmit`)가 짚습니다.

| 컴포넌트 | 예전 | 새 이름 | 왜 |
|------|------|------|------|
| `EmptyState` | `illustration` | `icon` | `ErrorState` 의 `icon` 과 같은 자리(그림 칸 · 장식 전용)입니다. 받는 값은 그대로입니다 - lucide 아이콘 · 이미지 · svg |
| `ErrorState` | `variant="page"` (기본) | `size="lg"` (기본) | `EmptyState` 의 `size`(sm · md · lg)와 같은 값으로 맞췄습니다. 렌더 결과는 그대로입니다 (높이 320 이상 · 세로 가운데) |
| `ErrorState` | `variant="widget"` | `size="sm"` | 렌더 결과는 그대로입니다 |
| 타입 | `ErrorStateVariant` | 없음 | `ErrorStateProps["size"]` 를 씁니다 |

`ErrorState` 에 `size="md"`(카드 · 패널 안)가 새로 생겼고, 둘 다 제목 요소를 고르는 `headingAs`(기본 `"h3"`)를 받습니다 - `Card` · `Accordion` 과 같은 이름입니다.

```tsx
// Before
<EmptyState illustration={<Inbox />} title="받은 메일이 없습니다" />
<ErrorState variant="widget" title="불러오기 실패" />

// After
<EmptyState icon={<Inbox />} title="받은 메일이 없습니다" />
<ErrorState size="sm" title="불러오기 실패" />
```

**앱 쪽에서 할 일:** 버전을 올리고 `tsc --noEmit` 을 돌립니다. 미리 세어 보려면 `grep -rnE "illustration=|<ErrorState" -A6 --include=*.tsx | grep -E "illustration=|variant="`.

**클래스 이름도 바뀌어 타입 체크가 못 짚습니다.** `.empty_state_illustration` → `.empty_state_icon`, `.error_state_variant_page` → `.error_state_size_lg`, `.error_state_variant_widget` → `.error_state_size_sm`. CSS 로 덮어쓰거나 테스트가 클래스를 확인하는 곳을 찾습니다: `grep -rnE "empty_state_illustration|error_state_variant" --include=*.ts --include=*.tsx --include=*.css --include=*.scss`.

### 접근성 이름 `ariaLabel` → `aria-label`

컴포넌트마다 `ariaLabel`(낙타 표기)과 HTML 그대로의 `aria-label` 이 갈려 있었습니다. 전부 **`aria-label`** 로 맞췄습니다. 값 · 동작은 그대로입니다.

| 컴포넌트 | 예전 | 새 이름 |
|------|------|------|
| `Switch` (필수) · `Spinner` · `TopLoading` · `OtpInput` · `Combobox` · `TagInput` · `TabList` · `BottomNav` · `Table` · `DataView` · `Modal` · `Drawer` | `ariaLabel="…"` | `aria-label="…"` |
| `SegmentedControl` `items` 항목 | `{ ariaLabel: "…" }` | `{ "aria-label": "…" }` |
| `NavBar` `locale` | `{ ariaLabel: "…" }` | `{ "aria-label": "…" }` |

Vanilla CopyButton 옵션 `ariaLabel`(`data-aria-label`)은 **그대로**입니다 - Vanilla 이름은 이번에 바꾸지 않았습니다.

**앱 쪽에서 할 일:** `tsc --noEmit` 이 JSX 의 `ariaLabel` 을 모두 짚습니다(`'ariaLabel' does not exist ... Did you mean '"aria-label"'?`). **`vi.mock` 으로 DS 를 가린 테스트는 짚지 못합니다** - stub 이 `({ ariaLabel }) => …` 로 받고 있으면 이름이 비어 테스트가 깨지거나 엉뚱하게 통과합니다. 식별자 전체로 찾습니다 - `grep -rnw ariaLabel --include=*.ts --include=*.tsx .` (JSX 속성 · 객체 키 · 구조 분해 매개변수를 모두 잡습니다). 결과 중 Vanilla CopyButton 옵션은 그대로 둡니다.

### 함께 바뀐 것

- `Chip` 에 `size="lg"`(32px) 추가 - 지정하지 않았을 때의 크기에 이름을 붙였습니다. 렌더는 그대로입니다
- (렌더 변경) 날짜를 보여 주는 글자를 로케일 형식으로 맞췄습니다 - 달력형 `DatePicker` 칸 `"2026. 10. 12. (월)"` → `"2026년 10월 12일 (월)"`, 범위 안내 `"최소 날짜: 2026-10-01"` → `"최소 날짜: 2026년 10월 1일"` (Vanilla 포함). 값은 그대로 `"YYYY-MM-DD"` 입니다. 화면 글자로 단언하는 테스트는 고쳐야 합니다
- (렌더 변경) 버튼형 `FileInput` 이 고른 파일 이름과 지우기 버튼을 아래에 보입니다. 이름을 직접 그리고 있었다면 `showFileName={false}` 로 끕니다

### 사내 저장소 사용처 (5.3.0 작업 시점 grep)

| 저장소 | 걸리는 곳 |
|------|------|
| notiiv-monorepo-web | `EmptyState` `illustration` 5곳, `ErrorState` `variant` 8곳, 테스트의 `error_state_variant_*` 클래스 확인 2곳 (`apps/owner/src/__tests__/shared/error-fallback.component.test.tsx`), JSX `ariaLabel` 24곳(Spinner 8 · TabList 6 · TopLoading 5 · Modal 3 · BottomNav 1 · Table 1), `vi.mock` stub 의 `ariaLabel` 6곳 |
| coupon-web | `ErrorState` `variant` 1곳 |

---

## v5.2.0 (입력 error → invalid · Field help → supportingText · Button isLoading)

5.0.0 에서 맞추지 못한 이름 넷을 마저 맞췄습니다. 별칭은 없고, 이름을 바꾼 넷은 값 · 동작 · 렌더 결과가 그대로입니다 (렌더가 바뀌는 것은 아래 "함께 고친 것" 의 `Modal` 하나입니다). JSX 에 직접 쓴 prop 은 타입 체크(`tsc --noEmit`)가 짚습니다 - 객체에 담아 펼친 것(`{...props}`)은 짚지 못하니 아래 grep 을 함께 돌립니다.

prop 이름이 바뀌는데 minor 인 이유: 사내 소비자가 모두 정확한 버전으로 고정해 두어(`"5.1.0"`) 저절로 받는 앱이 없습니다.

| 컴포넌트 | 예전 | 새 이름 | 왜 |
|------|------|------|------|
| `TextField` · `Textarea` · `Checkbox` · `RadioGroup` · `OtpInput` | `error` (boolean) | `invalid` | `Field` 의 `error` 는 **문구**(ReactNode)인데 입력의 `error` 는 **상태**(boolean)라, 같은 이름이 자리에 따라 타입이 달랐습니다. 입력 쪽을 `aria-invalid` · `FieldControl.invalid` 와 같은 이름으로 맞췄습니다 |
| `Field` | `help` | `supportingText` | 입력 6종(`TextField` · `Textarea` · `RadioGroup` · `OtpInput` · `FileInput` · `ListItem`)이 쓰는 이름입니다 |
| `Button` | `loading` | `isLoading` | `Table` · `DataView` · `FilterBar` · `TopLoading` 과 같은 이름입니다 (5.1.0 에서 하루 나간 이름) |
| `NavBar` `locale` | `hideLabel: true` | `showLabel: false` | `TextField` · `Textarea` 의 `showLabel` 과 방향을 맞췄습니다. 기본값(라벨 보임)은 그대로입니다 |

`Field` 의 `error`(문구)는 **그대로**입니다 - `error` 를 통째로 치환하면 안 됩니다. 타입 체크가 짚는 곳만 고칩니다.

```tsx
// Before
<Field name="email" label="이메일" help="로그인 ID" error={errors.email?.message}>
  <TextField error={!!errors.email} />
</Field>

// After
<Field name="email" label="이메일" supportingText="로그인 ID" error={errors.email?.message}>
  <TextField invalid={!!errors.email} />
</Field>
```

`Field` 안의 입력은 `Field` 가 `aria-invalid` 와 에러 색을 넘겨 주므로 `invalid` 를 따로 주지 않아도 됩니다. react-hook-form 이면 `fieldState.invalid` 를 그대로 넘길 수 있습니다.

**앱 쪽에서 할 일:** 버전을 올리고 `tsc --noEmit` 을 돌립니다. 미리 세어 보려면 `grep -rnE "(^|[[:space:]])(help=|hideLabel|loading[ =>])" --include=*.tsx` 와 `grep -rnE "<(TextField|Textarea|Checkbox|RadioGroup|OtpInput)" -A8 --include=*.tsx | grep -E "[[:space:]]error([ =>/]|$)"`. `vi.mock` 으로 DS 를 가린 테스트는 타입 체크가 잡지 못하니 mock 이 받는 prop 이름도 같이 봅니다.

**객체에 담아 펼치는 자리는 타입 체크가 통과시킵니다.** `const props = { loading: true }; <Button {...props} />` 는 남는 속성 검사를 받지 않아 에러 없이 컴파일되고, 스피너와 클릭 차단이 조용히 사라집니다. 입력의 `error` · `Field` 의 `help` 도 같습니다 (`help` 는 `Field` 의 `<div>` 속성으로 흘러가 도움말이 화면에서 사라집니다). 객체 속성과 래퍼 컴포넌트가 넘기는 prop 을 따로 찾습니다: `grep -rnE "\b(loading|help|hideLabel|error): " --include=*.ts --include=*.tsx` - `error:` 는 다른 뜻으로도 흔하니 DS 입력으로 펼쳐지는 객체인지 보고 고릅니다.

### 함께 고친 것

- (렌더 변경) `Modal` 패널이 `box-sizing: border-box` 를 스스로 정합니다. 호스트의 값을 그대로 받아, `* { box-sizing: border-box }` 를 건 앱에서는 긴 패널 아래에 32px 가 아니라 80~96px 가 남고 본문이 그만큼 일찍 스크롤됐습니다. 리셋이 없는 앱에서는 패널 폭이 안쪽 여백만큼(48~64px) 줄어 `width` 값과 같아집니다

### 사내 저장소 사용처 (5.2.0 작업 시점 grep)

| 저장소 | 걸리는 곳 |
|------|------|
| notiiv-monorepo-web | `Field` `help` 6곳, 입력 · `Field` 의 `error` 141줄 중 boolean 을 넘기는 쪽(대략 절반 - 타입 체크로 확정), `Button` `loading` 0곳, `hideLabel` 0곳 |

---

## v5.0.0 (deprecated API 제거 · Toggle → Switch 마무리)

이름이 갈리던 API 를 정리하고, 4.10.0 부터 deprecated 였던 것을 지웠습니다. 별칭은 남기지 않았습니다 - 타입 체크(`tsc --noEmit`)가 고칠 곳을 모두 짚습니다. Vanilla 는 클래스 이름이 바뀌어 컴파일러가 잡지 못하니 아래 grep 을 꼭 돌립니다.

### 날짜 · 시간 범위 prop 을 `min` · `max` 로

컴포넌트마다 범위 prop 이름이 달랐습니다 (`DateCalendar` 는 `min`, `DatePicker` 는 `minDate` · `selectableRange` · `startYear`, `TimePicker` 는 `minTime`). 전부 **`min` · `max`** 로 맞췄습니다. `"today"` 도 받습니다. 날마다 막는 `isDateDisabled` 를 `DatePicker` · `DateRangePicker` 에도 넣었고, 연 · 월만 고르는 칸은 `MonthPicker` 로 따로 뺐습니다.

| 컴포넌트 | 예전 | 새 이름 |
|------|------|------|
| `DatePicker` · `DateRangePicker` | `minDate="2020-01-01"` | `min="2020-01-01"` |
| `DatePicker` · `DateRangePicker` | `selectableRange="until-today"` | `max="today"` |
| `DatePicker` · `DateRangePicker` | `startYear={1950}` | `min="1950-01-01"` |
| `DatePicker` · `DateRangePicker` | `endYear={2030}` | `max="2030-12-31"` |
| `DatePicker` | `mode="year-month"` | `<MonthPicker />` (`min` · `max` 는 `"YYYY-MM"`) |
| `TimePicker` | `minTime` · `maxTime` | `min` · `max` |

`startYear` · `endYear` 는 연 목록만 정했고 `min` · `max` 는 날까지 막습니다. 1월 1일 · 12월 31일을 주면 같습니다. Vanilla `DatePicker()` 는 처음부터 `min` · `max` 였고, `"today"` 값과 `isDateDisabled` 옵션이 더해졌습니다.

화면 낭독기 안내 문구 prop `minDateSrFormat` · `selectableRangeUntilTodaySrText` 도 지웠습니다 (지운 prop 이름을 달고 있었고, `max` 날짜 안내는 prop 이 없었습니다). 문구는 `LocaleProvider` 의 `messages` 로 바꿉니다.

| 예전 | 새 방법 |
|------|------|
| `minDateSrFormat="{date} 부터"` | `<LocaleProvider messages={{ "datePicker.minDateSr": "{date} 부터" }}>` |
| `selectableRangeUntilTodaySrText="오늘까지만"` | `messages={{ "datePicker.rangeUntilTodaySr": "오늘까지만" }}` |
| (없었음) `max` 날짜 안내 | `messages={{ "datePicker.maxDateSr": "{date} 까지" }}` |

**앱 쪽에서 할 일:** `grep -rnE "minDate=|selectableRange=|startYear=|endYear=|minTime=|maxTime=|mode=\"year-month\"|minDateSrFormat|selectableRangeUntilTodaySrText" --include=*.tsx`

### Toggle → Switch

`Toggle` 은 `role="switch"` 인데, 다른 라이브러리(Radix 등)에서 Toggle 은 눌림 버튼(`aria-pressed`)을 뜻합니다. 컴포넌트 · CSS 클래스 · Vanilla 이름을 모두 `switch` 로 바꿨습니다. 렌더 결과는 같습니다.

| 예전 | 새 이름 |
|------|------|
| `Toggle` · `ToggleProps` | `Switch` · `SwitchProps` |
| CSS `.toggle` · `.toggle_on` · `.toggle_thumb` · `.toggle_size_*` · `.toggle_disabled` | `.switch` · `.switch_on` · `.switch_thumb` · `.switch_size_*` · `.switch_disabled` |
| Vanilla `.bt-toggle` · `.bt-toggle--on` · `.bt-toggle--sm/md` · `.bt-toggle__thumb` | `.bt-switch` · `.bt-switch--on` · `.bt-switch--sm/md` · `.bt-switch__thumb` |
| Vanilla `data-bt-toggle` · `Bigtablet.Toggle()` · `el._btToggle` | `data-bt-switch` · `Bigtablet.Switch()` · `el._btSwitch` |

**앱 쪽에서 할 일:** `grep -rnE "\\bToggle(Props)?\\b|\\btoggle_|[\"' .]toggle[\"' {]|bt-toggle|data-bt-toggle|Bigtablet\\.Toggle|_btToggle" --include=*.tsx --include=*.ts --include=*.scss --include=*.css --include=*.html --include=*.js`. Thymeleaf · JSP 템플릿은 `bt-toggle` → `bt-switch`, `data-bt-toggle` → `data-bt-switch` 치환으로 끝납니다.

### 표기만 다르던 prop 이름

뜻이 같은데 컴포넌트마다 이름이 달랐던 것을 다수 쪽에 맞췄습니다. 값 · 동작은 그대로입니다.

| 컴포넌트 | 예전 | 새 이름 |
|------|------|------|
| `Dropdown` | `emptyText` | `emptyMessage` (`Combobox` · `Table` 과 같음) |
| Vanilla `Dropdown()` | `emptyText` 옵션 · `data-empty-text` | `emptyMessage` · `data-empty-message` |
| `ToastProvider` | `closeAriaLabel` | `closeLabel` (`Modal` · `Drawer` 와 같음) |
| `Table` · `DataView` | `selectAllAriaLabel` · `selectRowAriaLabel` | `selectAllLabel` · `selectRowLabel` |
| `useAlert` · `useConfirm` 옵션 | `cancelText` · `confirmText` | `cancelLabel` · `confirmLabel` (버튼 문구는 다른 컴포넌트처럼 `*Label`) |
| Vanilla `Alert()` 옵션 | `cancelText` · `confirmText` | `cancelLabel` · `confirmLabel` |

**앱 쪽에서 할 일:** `grep -rnE "emptyText|data-empty-text|closeAriaLabel|select(All|Row)AriaLabel|cancelText|confirmText" --include=*.tsx --include=*.ts --include=*.html --include=*.js`. Vanilla 의 `data-empty-text` 는 컴파일러가 잡지 못합니다 - 남겨 두면 기본 문구("결과 없음")가 나옵니다.

`cancelText` · `confirmText` 는 쓰는 곳이 많습니다. 옵션 객체를 `alert({ ... })` 에 바로 넘긴 곳은 타입 체크가 잡지만, 변수에 담아 넘기거나 테스트에서 `vi.mock` 한 `alert` 의 인자를 단언하는 곳(`expect(lastAlert?.confirmText)`)은 잡지 못합니다 - 남으면 버튼이 기본 문구("확인" · "취소")로 나옵니다. 아래 치환으로 한 번에 바꿉니다 (같은 이름의 앱 자체 prop 이 있으면 치환 뒤 diff 를 확인합니다).

```bash
grep -rlE "\b(cancelText|confirmText)\b" apps packages src --include=*.ts --include=*.tsx | xargs perl -pi -e 's/\bcancelText\b/cancelLabel/g; s/\bconfirmText\b/confirmLabel/g'
```

### 4.10.0 에 deprecated 된 것 제거

| 지운 것 | 대신 쓸 것 |
|------|------|
| `Tabs variant="fills"` | 패널을 바꾸면 기본 `line`, 값만 고르면 `SegmentedControl` |
| SCSS 믹스인 `glass_light` · `hover_lift` · `hover_glow` · `slashed_zero` | [v4.10.0](#v4100-쓰이지-않는-scss-믹스인-4개--tabs-fills-deprecate--toast-기본-위치) 표의 대체 방법 |

**앱 쪽에서 할 일:** `grep -rn 'variant="fills"' --include=*.tsx`, `grep -rnE "@include +([A-Za-z0-9_-]+\.)?(glass[-_]light|hover[-_]lift|hover[-_]glow|slashed[-_]zero)\b" --include=*.scss`

### 사내 저장소 사용처 (5.0.0 릴리즈 시점 grep)

| 저장소 | 걸리는 곳 |
|------|------|
| notiiv-monorepo-web | `DatePicker` `startYear` · `endYear` 5곳 (owner `event-form`, admin `notice/form`), `ToastProvider` `closeAriaLabel` 2곳, Alert `cancelText` · `confirmText` 115줄 |
| homepage-web | `token.hover_lift` 3곳, Alert `cancelText` · `confirmText` 2줄 (3.2.2 고정 - 올릴 때 교체) |
| coupon-web | Alert `cancelText` · `confirmText` 2줄 |
| frontend-template | 없음 |

---

## v4.10.0 (쓰이지 않는 SCSS 믹스인 4개 · Tabs fills deprecate · Toast 기본 위치)

DS 와 사내 소비 저장소 어디에서도 쓰지 않는 SCSS 믹스인 4개를 deprecated 로 표시했습니다. 지금은 그대로 동작하고, 쓰면 컴파일할 때 Sass 경고가 뜹니다. 이후 버전에서 제거합니다.

| 믹스인 | 이유 | 대신 쓸 것 |
|------|------|------|
| `glass_light` | 색 · 테두리를 하드코딩합니다 | 카드면 `<Card variant="glass">`. 그 밖에는 쓰던 선언을 앱 SCSS 로 옮기고 색은 토큰으로 바꿉니다 |
| `hover_lift` | 그림자를 하드코딩합니다 | 카드면 `<Card interactive>`. 그 밖에는 `transition: token.$transition_lift;` 와 `@include token.hoverable { &:hover { transform: translateY(calc(-1 * #{token.$spacing_4})); box-shadow: token.$elevation_level3; } }`, 그리고 `prefers-reduced-motion: reduce` 에서 `transition: none` |
| `hover_glow` | 단색 DS 에 없는 파란 glow 가 기본값입니다 | 강조가 필요하면 `token.$elevation_level*` 그림자나 테두리 색 변화로 바꿉니다 |
| `slashed_zero` | `legible_identifiers` 가 이미 포함하고, `tabular_nums` 와 같은 선택자에 쓰면 뒤에 온 것만 남습니다 | 식별자 칸은 `@include token.legible_identifiers`. 자릿수 정렬까지 필요하면 `font-variant-numeric: tabular-nums slashed-zero;` 를 직접 씁니다 |

**앱 쪽에서 할 일:** `grep -rnE "@include +([A-Za-z0-9_-]+\.)?(glass[-_]light|hover[-_]lift|hover[-_]glow|slashed[-_]zero)\b" --include=*.scss` 로 찾습니다. 네임스페이스(`ds.` · `DS2.` · 없음)와 Sass 가 같게 보는 `-` · `_` 표기를 모두 잡습니다. 빌드 로그의 Sass 경고에도 위치가 나옵니다.

### Tabs `variant="fills"` deprecate

`fills`(채운 둥근 박스 그룹)는 SegmentedControl 과 거의 같아 보여 "내용 바꾸기" 와 "값 고르기" 가 구분되지 않습니다. 둥근 박스 모양은 SegmentedControl 만 갖고, Tabs 는 밑줄(`line`)만 씁니다. `fills` 는 지금 그대로 동작하고 이후 버전에서 제거합니다.

| 쓰던 곳 | 대신 쓸 것 |
|------|------|
| 탭마다 다른 패널이 나옴 | `variant` 를 빼서 기본 `line` 으로 |
| 패널 없이 값만 고름 (보기 방식 · 기간 · 상태 필터) | `<SegmentedControl items={…} value onValueChange />` |

**앱 쪽에서 할 일:** `grep -rn 'variant="fills"' --include=*.tsx` 로 찾습니다.

### Toast 기본 위치를 오른쪽 아래로

넓은 화면(600px 이상)의 토스트 기본 자리가 오른쪽 위에서 **오른쪽 아래**로 바뀝니다. 오른쪽 위는 화면 머리의 주 동작 버튼(저장 · 추가)을 가렸습니다. 폰 폭은 원래 아래라 그대로입니다.

| 쓰던 곳 | 할 일 |
|------|------|
| 기본값을 쓰고 하단에 고정 UI 가 없음 | 없음 - 오른쪽 아래로 내려갑니다 |
| CSS 로 `.toast_container` 를 아래로 덮어씀 | 그 재정의를 지웁니다. 남겨도 결과는 같습니다 |
| 하단 고정 UI(쿠키 배너 · 채팅 버튼)와 겹침 | React `<ToastProvider placement="top-right">`, Vanilla `<html data-bt-toast-placement="top-right">` |

Vanilla 의 `data-bt-toast-placement="bottom-right"` 는 이제 기본과 같아 지워도 됩니다.

**앱 쪽에서 할 일:** `grep -rn "toast_container\|bt-toast-container" --include=*.css --include=*.scss` 로 위치 재정의를 찾습니다.

---

## v4.1.0 (옛 이름 일괄 제거 · 의미 색 prop 을 tone 으로 · variant 값 이름 통일)

이름이 바뀌거나 사라진 prop·값을 **별칭 없이 한 번에** 정리했습니다. 사내 패키지라 major 를 따로 내지 않고 minor 로 냅니다.
prop 이름이 바뀐 곳은 타입 에러로 다 드러납니다. 다만 **클래스명·문자열 키는 타입이 잡지 못하니** 아래 "타입으로 안 잡히는 것" 을 따로 확인하세요.

### 1. 의미 색은 `tone` (Alert · Badge · Toast)

기준을 **모양은 `variant`, 의미 색(info·success·warning·error 등)은 `tone`** 으로 정했습니다. Chip · InlineAlert 는 원래 `tone` 이었습니다.

| 컴포넌트 | 전 | 후 |
|------|------|------|
| Badge | `<Badge variant="success">` | `<Badge tone="success">` |
| Alert | `showAlert({ variant: "warning" })` · `confirm({ variant })` | `{ tone: "warning" }` |
| Toast | `toast.update(id, { variant: "error" })` | `{ tone: "error" }` |
| Toast | 값 `"default"` | `"neutral"` (`toast.message()` 는 그대로) |
| Vanilla | `Bigtablet.Alert({ variant: 'info' })` | `{ tone: 'info' }` |
| 타입 | `BadgeVariant` · `AlertVariant` · `ToastVariant` | `BadgeTone` · `AlertTone` · `ToastTone` |

렌더되는 클래스명 `.badge_variant_*` · `.alert_variant_*` 는 **바뀌지 않았습니다**. Toast 내부 클래스만 `toast_icon_default` · `toast_progress_default` → `*_neutral` 입니다.

### 2. variant 값 이름 통일 (IconButton · Card · Chip)

같은 모양이 컴포넌트마다 다른 이름이던 것을 Button 기준으로 맞췄습니다. **클래스명도 새 값을 따릅니다.**

| 컴포넌트 | 전 | 후 |
|------|------|------|
| IconButton `variant` | `"standard"` (기본값) · `"outlined"` | `"text"` (기본값) · `"outline"` |
| Card `variant` | `"outlined"` | `"outline"` |
| Chip `tone` | `"default"` (기본값) | `"neutral"` (기본값) |
| Vanilla | `.bt-card--outlined` | `.bt-card--outline` |

### 3. 지워진 prop · 타입

| 컴포넌트 | 지워진 것 | 대신 |
|------|------|------|
| Dropdown | `onChange` | `onValueChange` |
| Dropdown | `fullWidth` · `textAlign` | 없음 (원래 no-op). 인라인 폭은 부모를 `inline-block` + `width` 로 감쌉니다 |
| DatePicker | `onChange` | `onValueChange` (당시 필수, 5.4.0 부터 선택) |
| DatePicker | `width` | `fullWidth` 또는 CSS |
| Pagination | `onChange` | `onPageChange` (이제 필수) |
| Accordion · OtpInput | `onChange` | `onValueChange` |
| NavBar | `locale.onChange` | `locale.onValueChange` |
| Toggle | `onChange` | `onCheckedChange` |
| FilterBar | `loading` | `isLoading` (DataView · Table 과 같은 이름) |
| TextField · Textarea | `onChangeAction` | `onValueChange`. 서버 액션도 이 이름으로 넘깁니다 - `Action` 접미사는 쓰는 쪽에 필요 없습니다 |
| 타입 | `ButtonAsButton` · `ButtonAsAnchor` | `ButtonProps<"button">` · `ButtonProps<"a">` |

### 앱 쪽에서 할 일

1. 패키지를 올리고 타입 체크를 돌려, 나오는 에러를 위 표대로 바꿉니다. 콜백은 시그니처가 같아 이름만 바꾸면 됩니다.
2. **타입으로 안 잡히는 것**을 grep 으로 찾습니다.
   - 테스트·CSS 에서 옛 클래스명을 잡는 곳: `icon_button_variant_standard` · `icon_button_variant_outlined` · `card_variant_outlined` · `chip_tone_default` · `toast_icon_default` · `toast_progress_default` · `.bt-card--outlined`
   - DS 를 `vi.mock` 으로 갈아 끼운 테스트 stub 이 옛 prop 이름(`onChange` 등)을 받아 호출하는 곳
   - 매핑 객체(`Record<string, BadgeVariant>` 등)의 타입 이름
   - **변수에 따로 만든 객체로 넘기는 옵션** - `const locale = { …, onChange }` 처럼 객체를 먼저 만들고 넘기면 TS 가 남는 키를 에러로 잡지 않습니다. NavBar `locale`, Alert·confirm 옵션, Toast `update` 패치가 여기에 해당합니다

---

## v4.0.1 (react-spring 제거 · useSpringHover / useSpringPresence 삭제)

런타임 의존성 `@react-spring/web` 을 뺐습니다. 이 패키지는 쓰지 않아도 트리 쉐이킹으로 빠지지 않아서, `Button` 하나만 import 해도 번들에 약 42KB(원본)가 들어갔습니다. 오버레이 9개(Modal · Drawer · Alert · Toast · Tooltip · Popover · Menu · Dropdown · Combobox)의 열고 닫는 모션은 이제 CSS 가 그립니다. 곡선은 예전 스프링(tension 280 / friction 28)을 `linear()` 로 근사해서 거의 같게 보입니다. `prefers-reduced-motion` 에서는 지금처럼 모션 없이 열리고 닫힙니다.

### 무엇이 바뀌나

- `useSpringHover` · `useSpringPresence` export 가 없어졌습니다. `import { animated } from "@react-spring/web"` 도 앱이 직접 의존성으로 두지 않았다면 깨집니다(DS 를 통해 설치돼 있던 것).
- 오버레이 요소에 `data-state="open" | "closed"` 가 붙고, 인라인 `style` 의 `opacity` · `transform` 은 더 이상 쓰지 않습니다. 테스트에서 `toHaveStyle({ transform: "scale(1) ..." })` 를 보던 코드는 `data-state` 를 보도록 바꾸세요.
- jsdom 테스트에서는 퇴출 모션 없이 바로 언마운트됩니다(`getAnimations` 가 없습니다). `Globals.assign({ skipAnimation: true })` 설정은 지워도 됩니다.

### 앱 쪽에서 할 일 - `useSpringHover`

마우스를 올리거나 키보드로 포커스했을 때 살짝 뜨는 효과는 CSS 로 충분합니다. `:focus-visible` 을 쓰면 마우스 클릭으로 생긴 포커스에는 뜨지 않아 예전보다 자연스럽습니다.

```tsx
// before
const { style, bind } = useSpringHover();
<animated.div style={style} {...bind}>...</animated.div>

// after
<div className="summary_card">...</div>
```

```scss
@use "@bigtablet/design-system/scss/token" as token;

.summary_card {
  transition: transform token.$duration_presence token.$easing_presence;

  &:hover,
  &:focus-visible,
  &:has(:focus-visible) { // 카드 안의 링크·버튼에 키보드 포커스가 있을 때
    transform: translateY(-2px) scale(1.02); // useSpringHover 기본값 (lift -2, scale 1.02)
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none; // 뜨는 상태는 남기고 움직임만 없앤다 - 예전 훅과 같다
  }
}
```

### 앱 쪽에서 할 일 - `useSpringPresence`

`token.presence` mixin 이 같은 모션을 줍니다. 열 때는 `@starting-style`, 닫을 때는 `[data-state="closed"]` 로 가는 transition 입니다.

```scss
.my_panel {
  @include token.presence(translateY(8px)); // 인자 = 닫힌 상태 transform (useSpringPresence 의 from)
}
```

닫는 모션을 보이려면 transition 이 끝날 때까지 마운트를 유지해야 합니다. `el.getAnimations()` 의 `finished` 를 기다린 뒤 언마운트하세요. 퇴출 모션이 필요 없으면 `open && <div className="my_panel" />` 만으로 진입 모션이 납니다.

---

## v4.0.1 (radius·spacing·font SCSS 토큰이 var() 로)

`scss/token` 의 `$radius_*` · `$spacing_*` · `$font_family_primary` 가 숫자에서 `var(--bt-radius-md, 8px)` 같은 문자열로 바뀝니다. 사용처가 `:root { --bt-radius-md: 4px }` 로 덮어쓰면 DS 컴포넌트가 따라가게 하려는 변경입니다([THEMING](./THEMING.md#모서리간격글꼴-덮어쓰기)). 덮어쓰지 않으면 렌더 결과는 같습니다.

### 무엇이 바뀌나

- 원래 숫자는 `$radius_base_*` · `$spacing_base_*` · `$font_family_base_primary` 로 남습니다.
- 값이 문자열이라 **`calc()` 밖의 Sass 산술**이 깨집니다. `token.$spacing_48 * 2` 는 컴파일 에러(`Undefined operation`)이고, `-token.$spacing_4` 는 에러 없이 무효한 `-var(...)` 를 냅니다. `math.div`·비교 연산도 마찬가지입니다.
- `calc(-1 * token.$spacing_24)` · `calc(token.$spacing_16 + var(--x))` · `clamp(token.$spacing_48, 6vw, calc(token.$spacing_48 * 2))` 처럼 `calc()` 안에서 계산하던 코드는 그대로 동작합니다.

### 앱 쪽에서 할 일

```scss
// before
padding-bottom: token.$spacing_48 * 2;
transform: translateY(-token.$spacing_4);

// after - 덮어쓰기를 따라간다
padding-bottom: calc(2 * #{token.$spacing_48});
transform: translateY(calc(-1 * #{token.$spacing_4}));

// after - 고정 숫자가 필요하면 (Sass 함수 인자, 비교 등)
padding-bottom: token.$spacing_base_48 * 2;
```

---

## v4.0.1 (컴포넌트별 CSS - style.css import 가 필요 없습니다)

패키지 진입점(`.`)이 한 덩어리 번들에서 모듈 단위 ESM(`dist/esm`)으로 바뀝니다. 컴포넌트마다 자기 CSS 와 공통 CSS(테마 변수 · autofill · 링크)를 import 하므로, 사용처 번들러가 쓰지 않는 컴포넌트를 JS 와 CSS 째로 뺍니다. Button 만 쓰는 페이지의 DS CSS 가 약 20KB → 3KB(gzip)입니다. import 하는 이름과 타입은 그대로입니다.

### 무엇이 바뀌나

- 컴포넌트를 import 하면 CSS 가 자동으로 실립니다. `@bigtablet/design-system/style.css` 는 계속 있고 내용도 같습니다
- 둘을 함께 import 하면 화면은 같지만 CSS 가 두 번 실립니다(Notiiv support 앱 4개 화면 × 라이트·다크에서 계산된 스타일 · 스크린샷 비교로 확인)
- 토큰 객체(`colors` 등)만 import 하는 모듈에는 CSS 가 실리지 않습니다. 테마 변수가 필요하면 `cssVars` 를 쓰거나 `style.css` 를 import 합니다

### 앱 쪽에서 할 일

1. layout 의 `import "@bigtablet/design-system/style.css";` 를 지웁니다 - 남겨도 깨지지 않고 크기 이득만 없습니다. Notiiv support 앱(Turbopack)에서 이 한 줄을 지우면 페이지 CSS 전체(앱 CSS 포함)가 gzip 33.7KB → 20.1KB(랜딩), 34.7KB → 24.6KB(문의)로 줄었습니다. 브랜드 팔레트처럼 `--bt-*` 를 덮는 CSS 는 레이어 밖이라 순서와 상관없이 그대로 이깁니다
2. Next.js 를 webpack 으로 빌드한다면 `next.config` 에 추가합니다. Turbopack(Next 16 기본)은 필요 없습니다

```ts
experimental: {
  optimizePackageImports: ["@bigtablet/design-system"],
},
```

이 설정이 없으면 webpack 은 배럴에서 닿는 모든 `"use client"` 컴포넌트의 CSS 를 싣습니다(지금과 같은 크기 - 동작 문제는 없음).

사내 사용처 - Notiiv(owner · admin · status · support layout)와 bigtablet-homepage-web(3.2.2 고정) layout 이 `style.css` 를 import 합니다.

---

## v3.25.0 (컴포넌트 props 에서 dangerouslySetInnerHTML 제거)

DS 컴포넌트의 props 타입에서 `dangerouslySetInnerHTML` 이 빠집니다(시큐어코딩 가이드 W-1-4-6). 지금까지는 대부분의 컴포넌트가 HTML 속성 타입을 그대로 확장해 `<Button dangerouslySetInnerHTML={{ __html: input }} />` 가 타입 검사를 통과하고, 그 값이 루트 요소에 그대로 닿았습니다. 이제는 **컴파일 에러**입니다.

> 타입에서 prop 하나가 사라지므로 엄밀히는 breaking 입니다. 그 prop 을 DS 컴포넌트에 넘기던 코드는 이미 가이드 위반이고, 사내 저장소에서 사용처가 없어서 minor 로 올립니다. 런타임 동작은 바뀌지 않습니다.

### 무엇이 바뀌나

공개 export 된 컴포넌트 전부입니다. `ImageCropper` 는 처음부터 막혀 있었고, 이번에 나머지(`as` 를 받는 `Button`·`SidebarItem`·`BottomNavItem`·`NavLink`·레이아웃 프리미티브 포함)가 맞춰졌습니다.

### 앱 쪽에서 할 일

`tsc` 가 에러를 내는 자리만 고치면 됩니다. 마크업은 `children` 으로 넘깁니다.

```tsx
// Before - 타입 에러
<Card dangerouslySetInnerHTML={{ __html: html }} />

// After - 신뢰할 수 있는 HTML 이 꼭 필요하면, 소독한 뒤 DS 밖의 요소에서 렌더한다
<Card>
  <div dangerouslySetInnerHTML={{ __html: sanitize(html) }} />
</Card>
```

---

## v3.22.0 (Field 가 감싼 입력의 id·ARIA 우선순위)

prop 이 사라지지도, 시그니처가 바뀌지도 않습니다. 바뀌는 것은 **`Field` 안에서 누가 이기는가** 이고, 그래서 `Field` 안의 입력에 `id` 를 직접 주던 코드가 조용히 무시됩니다.

> **이 절의 변경은 3.21.1 에 먼저 실려 나갔습니다.** 소비자 코드가 깨지는 변경이라 patch 가 아니라 minor 가 맞아, 3.22.0 에서 이 문서를 붙였습니다. 3.21.1 을 이미 받았다면 **여기 적힌 id·ARIA 우선순위는** 그때 이미 적용됐습니다 - 아래 "앱 쪽에서 할 일" 은 그대로 해당합니다.
>
> 다만 3.22.0 은 그 뒤에 머지된 수정들(오버레이 초기 포커스, 카드 키보드 조작, 표 행 번호)도 함께 담고 있어 **3.21.1 과 내용이 같지 않습니다.** 전체 목록은 [CHANGELOG](https://github.com/Bigtablet/bigtablet-design-system/blob/main/CHANGELOG.md) 를 보세요.

### 무엇이 바뀌나

바뀐 컴포넌트는 **`Radio`·`TextField`·`Textarea`** 셋입니다. `Field` 안에서 이들이 소비자 값을 뒤에 덮어써, `Field` 가 만든 `<label for>` 이 문서에 없는 id 를 가리켰습니다 - 라벨을 눌러도 아무 일이 없었습니다.

`Checkbox`·`Toggle` 은 처음부터 `Field` 가 이기는 순서였습니다. 이번에 나머지 셋이 거기에 맞춰졌습니다.

`Field` 에서 받는 속성은 컴포넌트마다 다릅니다.

| 컴포넌트 | `Field` 에서 받는 속성 |
| --- | --- |
| `TextField` · `Textarea` | `id` · `aria-describedby` · `aria-invalid` · `aria-required` |
| `Radio` | `id` · `aria-describedby` · `aria-invalid` |

| `Field` 안, `Radio`·`TextField`·`Textarea` 에 준 `id` | 3.21.0 이하 | 3.21.1 · 3.22.0 |
| --- | --- | --- |
| 누가 이기나 | 소비자 값 (라벨 연결이 끊김) | **`Field` 값** |

`Field` **밖에서** 쓰는 입력은 달라지지 않습니다. 각 속성이 `Field` 가 없을 때 소비자 값으로 되돌아갑니다.

> `Checkbox` 는 `Field` 밖에서도 소비자가 준 `aria-required` 를 지우는 결함이 따로 있었습니다(그 한 줄만 `{...props}` 뒤에서 fallback 없이 계산됐습니다). 이 변경이 만든 것이 아니라 그 전부터였고, **3.22.0 에서 함께 고쳤습니다**([#649](https://github.com/Bigtablet/bigtablet-design-system/issues/649)). 앱 쪽에서 할 일은 없습니다.

### 앱 쪽에서 할 일

`Field` 안의 입력에 `id` 를 주고 그 값을 어딘가에서 쓰고 있었다면 그 참조를 끊어야 합니다.

```diff
- <Field name="email" label="이메일">
-   <TextField id="email-input" />
- </Field>
+ <Field name="email" label="이메일">
+   <TextField />
+ </Field>
```

테스트에서 그 id 로 요소를 찾고 있었다면 라벨이나 role 로 바꾸세요. `Field` 가 라벨을 연결해 두므로 이제 이름으로 찾을 수 있습니다.

```diff
- container.querySelector("#email-input")
+ screen.getByRole("textbox", { name: "이메일" })
```

`Field` 밖에서 id 가 필요하면 그대로 주면 됩니다 - 그 경로는 바뀌지 않았습니다.

### 함께 들어간 것

같은 릴리즈에서 `Checkbox`·`Toggle`·`Radio`·`ImageCropper` 가 `Field` 의 에러 상태를 `aria-invalid` 로 전달하기 시작했습니다. 화면에는 빨간 문구가 있는데 보조기술에는 정상 입력으로 보이던 문제입니다. 앱 쪽에서 할 일은 없습니다.

---

## v3.21.0 (오버레이 잠금이 스크롤바 자리를 회수합니다)

타입·prop 변경은 없습니다. 잠금 동안의 레이아웃 처리가 바뀌어, **오른쪽에 고정된 앱 요소**가 영향을 받습니다.

### 무엇이 바뀌나

Modal · Drawer · Alert 가 열려 있는 동안 DS 가 스크롤바 자리(또는 앱이 `scrollbar-gutter: stable` 로 예약해 둔 거터)를 **회수하고** 그 폭만큼 `body` 에 `padding-right` 를 줍니다. 3.17~3.20 은 반대로 거터를 예약해 두고 그 띠를 루트 배경색으로 칠했는데, 배경이 단색이 아니면 경계에 세로선이 남았습니다(#635).

### 앱 쪽에서 할 일

- **오른쪽에 고정된 요소**(FAB · 플로팅 툴바 · 자체 토스트)가 있으면 회수된 폭을 더해 제자리를 지키세요. 안 하면 오버레이가 열린 동안 스크롤바 폭만큼 오른쪽으로 움직입니다.

  ```css
  .my-fab { right: calc(16px + var(--bt-scrollbar-width, 0px)); }
  ```

- 3.17~3.20 에서 "보정을 걷어내라" 는 안내를 따라 지웠던 앱은 이 보정을 **다시 넣어야** 합니다.
- 자체 오버레이를 가운데 정렬해 두었다면 컨테이너에 `padding-right: var(--bt-scrollbar-width, 0px)` 를 주세요 - DS 오버레이가 쓰는 것과 같은 상쇄입니다.
- 루트 배경색을 잠금 중에 읽어 무언가를 하던 코드가 있다면 더 이상 바뀌지 않습니다.

`--bt-scrollbar-width` 의 의미(잠금 중 실측 폭, 밖에서는 `0px`)와 `html[data-bt-scroll-locked]` 표식은 그대로입니다.

---

## v3.20.0 (Dropdown 트리거 role = combobox)

타입·prop 변경은 없습니다. 바뀌는 것은 **접근성 트리**이고, 그래서 `getByRole` 로 트리거를 찾는 테스트가 깨집니다.

### 무엇이 바뀌나

`Dropdown` 의 트리거가 `role="combobox"` 를 갖습니다(APG select-only combobox). `DatePicker`·`TimePicker`·`DateRangePicker` 는 내부가 `Dropdown` 이라 함께 바뀝니다.

이유는 `aria-required` 입니다. `button` role 은 이 속성을 지원하지 않아, `Field` 에 `required` 를 줘도 필수 여부가 보조기술에 **전혀 닿지 않았습니다** — 화면의 `*` 는 `aria-hidden` 입니다. `combobox` 는 지원하는 role 이고, 이미 `aria-expanded`·`aria-controls`·`aria-haspopup="listbox"` 를 그 패턴대로 쓰고 있었습니다.

### 테스트 수정

```diff
- screen.getByRole("button", { name: "권한" })
+ screen.getByRole("combobox", { name: "권한" })
```

`searchable` Dropdown 을 **연 상태**에서는 combobox 가 둘입니다 — 트리거와 패널의 검색 입력. 이름으로 가르거나(`{ name: "검색…" }`) `getAllByRole("combobox")[0]` 로 트리거를 집으세요.

### 트리거의 접근 가능한 이름이 `라벨 + 현재 값` 이 됩니다

`button` 은 내용으로 이름이 붙지만 `combobox` 는 붙지 않습니다. 그대로 두면 값을 골라도 이름에 반영되지 않으므로, 컴포넌트가 값 요소를 `aria-labelledby` 로 함께 가리킵니다.

```
label="권한", 미선택         → "권한 선택…"
label="권한", "관리자" 선택   → "권한 관리자"
라벨 없음, 미선택            → "선택…"        (button 이던 때와 같음)
```

이름으로 조회하는 테스트는 값이 이름에 들어온다는 점을 반영해야 합니다.

```diff
- screen.getByRole("button", { name: "권한" })
+ screen.getByRole("combobox", { name: /권한/ })
```

---

## v3.14.0 (Prose lg 본문 스케일 · Vanilla z-index 정렬)

동작 변경이 두 건입니다. 하나는 React(`Prose size="lg"`), 하나는 Vanilla(z-index)입니다.

### `Prose size="lg"` 의 본문이 커집니다

`size="lg"` 는 이전까지 제목만 키우고 본문은 `md` 와 같은 15px 였습니다. prop 문서는 `lg` 를 "약관·정책처럼 페이지를 채우는 긴 본문" 이라고 설명하는데 정작 그 용도에 쓸 수 없는 상태였습니다.

| | 이전 | 이후 |
|---|---|---|
| 본문 (`p` · `li` · `blockquote` · 표 셀) | 15px / 22.5px (1.5) | **16px / 28px (1.75)** |
| `h4` ~ `h6` | 16px / 24px | **18px / 28px** |
| `h1` · `h2` · `h3` | 28 / 24 / 20 | 그대로 |
| `code` | 13px 고정폭 | 그대로 |

`h4`~`h6` 을 올린 이유: 16px 로 두면 새 본문과 같은 크기가 되어 굵기만 다른 상태가 됩니다. 28/24/20/18 사다리에 본문 16 이 붙습니다.

**`size="md"`(기본값)는 영향이 없습니다.** `lg` 를 쓰는 곳만 확인하세요 — 대개 의도에 가까워지는 방향입니다. 이전 크기를 유지해야 하면 `md` 로 바꾸거나 소비처에서 덮으세요.

> 표를 별도 래퍼로 감싸고 그 래퍼에 세로 여백을 둔 경우, `.prose table` 의 `margin-bottom: 16px` 과 더해집니다. `Prose` 로 옮길 때 함께 확인하세요.

### Vanilla z-index 정렬

> **Vanilla 번들만 영향받습니다.** React 번들의 z-index 값은 하나도 바뀌지 않았습니다.

#### 무엇이 바뀌었나

| CSS 변수 | 이전 | 이후 |
|---|---|---|
| `--bt-z-modal` | `1000` | **`100`** (`var(--bt-z-chrome)`) |
| `--bt-z-toast` | `1000` (미사용) | **`200`** (`var(--bt-z-notification)`) |

이전에는 둘 다 `1000` 이라 Vanilla 에서 **모달과 토스트의 순서를 정할 수 없었고**, React 번들(모달 100 · 토스트 200)과도 어긋났습니다. 두 번들이 같은 값을 쓰도록 맞췄습니다.

`.bt-dropdown__list` · `.bt-alert__overlay` 는 `--bt-z-popup`(1000)으로 옮겼습니다 — **값은 그대로입니다.** `.bt-toast` 는 이전에 `z-index` 가 아예 없어 모달 위에 뜨는지가 DOM 순서에 달려 있었고, 이제 `200` 을 갖습니다.

#### 점검이 필요한 경우

**Vanilla 페이지에 `101`~`999` 사이의 자기 레이어가 있다면**, 그 요소가 이제 모달 위로 올라옵니다. 이전에는 모달이 `1000` 이라 아래에 있었습니다.

```text
확인 순서
1. 페이지 CSS 에서 z-index 값을 전부 찾는다
2. 101 ~ 999 범위의 값이 있는지 본다
3. 그 요소가 `.bt-modal` 과 동시에 화면에 뜰 수 있는지 확인한다
```

해당하면 두 방법 중 하나를 씁니다.

```css
/* 방법 1 (권장) - 자기 레이어를 역할 이름 기준으로 다시 놓는다 */
.my_floating_bar { z-index: var(--bt-z-app-chrome); }        /* 150 - 모달 위, 토스트 아래 */
.my_sticky_panel { z-index: calc(var(--bt-z-chrome) - 1); }  /*  99 - 모달 아래 */

/* 방법 2 - 이전 동작을 유지한다 (변수가 공개 오버라이드 지점이다) */
:root { --bt-z-modal: 1000; }
```

**방법 1 을 권합니다.** 값을 베끼면 DS 가 스케일을 조정할 때 조용히 어긋납니다 — 역할 이름으로 계산하면 상대 순서가 유지됩니다. 전체 레이어 표와 사용법은 [THEMING.md](./THEMING.md#쌓임-순서-z-index)를 참고하세요.

#### 새로 쓸 수 있는 것 (React · Vanilla 공통)

레벨 이름 대신 역할 이름으로 DS 레이어를 참조할 수 있습니다. `$z_level0`~`$z_level5` 는 그대로 남아 있어 기존 코드는 손댈 필요가 없습니다.

| 역할 | 값 | SCSS | CSS 변수 |
|---|---|---|---|
| content | 10 | `token.$z_content` | `--bt-z-content` |
| chrome | 100 | `token.$z_chrome` | `--bt-z-chrome` |
| app-chrome | 150 | `token.$z_app_chrome` | `--bt-z-app-chrome` |
| notification | 200 | `token.$z_notification` | `--bt-z-notification` |
| loading | 500 | `token.$z_loading` | `--bt-z-loading` |
| popup | 1000 | `token.$z_popup` | `--bt-z-popup` |

---

## v3.13.0 (a11y 문자열 기본값 한글화)

> **다국어(ko/en) 앱은 업그레이드 전에 라벨을 주입하세요.** 지금까지 영문 기본값이 영어 UI 에서는 **우연히 맞는 동작**이었습니다. 이번 변경으로 라벨을 주입하지 않은 자리에 한글이 낭독됩니다. deprecated 가 아니라 **기본값 변경**이므로 컴파일러가 잡아주지 않습니다.

### 기본값이 바뀐 prop

> 이 절의 prop 이름은 3.13.0 당시의 것입니다. 지금 이름: `Spinner` · `TopLoading` 의 `ariaLabel` → `aria-label` (5.3.0), `ToastProvider` 의 `closeAriaLabel` → `closeLabel` · `Dropdown` 의 `emptyText` → `emptyMessage` (5.0.0).

`Dropdown` 은 형제 prop 이 이미 한글이었습니다 (`searchPlaceholder = "검색…"`, `emptyText = "결과 없음"`) — `placeholder` 만 영문이라 한 컴포넌트 안에서 갈려 있었습니다.

| 컴포넌트 | prop | 이전 | 이후 |
|---|---|---|---|
| `FileInput` | `label` | `"Choose file"` | `"파일 선택"` |
| `DatePicker` | `yearLabel` / `monthLabel` / `dayLabel` | `"Year"` / `"Month"` / `"Day"` | `"년"` / `"월"` / `"일"` |
| `Pagination` | `prevLabel` / `nextLabel` | `"Previous page"` / `"Next page"` | `"이전 페이지"` / `"다음 페이지"` |
| `TopLoading` | `ariaLabel` | `"Page loading"` | `"페이지 로딩 중"` |
| `ToastProvider` | `closeAriaLabel` | `"Close"` | `"닫기"` |
| `Spinner` | `ariaLabel` | `"Loading"` | `"로딩 중"` |
| `TextField` | `passwordToggleLabels` | `"Show password"` / `"Hide password"` | `"비밀번호 표시"` / `"비밀번호 숨기기"` |
| `Dropdown` | `placeholder` | `"Select…"` | `"선택…"` |
| `DatePicker` | `minDateSrFormat` | `"Minimum date: {date}"` | `"최소 날짜: {date}"` |
| `DatePicker` | `selectableRangeUntilTodaySrText` | `"Selectable up to today"` | `"오늘까지 선택 가능"` |

`minDateSrFormat` · `selectableRangeUntilTodaySrText` 는 v5.0.0 에서 지웠습니다 - 문구는 `LocaleProvider` `messages` 로 바꿉니다 ([v5.0.0](#v500-deprecated-api-제거--toggle--switch-마무리)).

`FileInput` 의 `label` 은 `aria-label` 이 아니라 **화면에 보이는 버튼 텍스트**입니다 - 영어 화면에서 가장 눈에 띕니다.

### 신설된 prop — 이전엔 교체 수단이 아예 없었습니다

아래 4곳은 문자열이 하드코딩돼 있어 앱이 고칠 방법이 없었습니다. 랜드마크·리전 이름은 스크린리더의 리전 목록에 그대로 뜹니다.

| 컴포넌트 | 신규 prop | 기본값 | 이전 |
|---|---|---|---|
| `TextField` | `clearLabel` | `"지우기"` | `aria-label="Clear"` 하드코딩 |
| `Pagination` | `navLabel` | `"페이지 이동"` | `aria-label="Pagination"` 하드코딩 |
| `Breadcrumb` | `navLabel` | `"현재 위치"` | `aria-label="Breadcrumb"` 하드코딩 |
| `ToastProvider` | `regionLabel` | `"알림"` | `aria-label="Notifications"` 하드코딩 |

### 다국어 앱의 업그레이드 절차

1. 위 두 표의 prop 을 **전부** 자기 i18n 사전에서 주입하도록 바꿉니다 (기본값에 의존하지 않게)
2. 그 다음 버전을 올립니다

```tsx
// ✅ 언어에 관계없이 앱이 결정한다
<Pagination
  page={page}
  totalPages={total}
  onPageChange={setPage}
  navLabel={t("pagination.nav")}
  prevLabel={t("pagination.prev")}
  nextLabel={t("pagination.next")}
/>
<Spinner ariaLabel={t("common.loading")} />
<ToastProvider closeAriaLabel={t("common.close")} regionLabel={t("common.notifications")}>
```

### 왜 기본값을 영어로 두지 않았나

랜드마크·리전 이름은 반드시 어떤 문자열이어야 하고 언어 중립인 값이 없습니다. DS 는 이미 절반이 한글 기본값이었습니다(`closeLabel "닫기"`, `BottomNav "주요 메뉴"`, `Table "전체 선택"`, `Sidebar "사이드바 토글"`, `OtpInput "OTP 입력"`, `ImageCropper`, `FileInput` 의 이미지 제거). 한쪽으로 통일하는 것이 신규 컴포넌트가 같은 실수를 반복하지 않는 유일한 방법입니다.

**다국어 앱에서는 DS 기본값이 항상 틀린 값**이라는 것을 계약으로 인정하고, 대신 모든 문자열에 주입 수단을 보장합니다 - 위 신설 prop 4개가 그 마지막 구멍을 막습니다.

---

## v3.9.0 (React variant/success)

### Dropdown - `variant="ghost"` 제거 (타입 레벨 파괴적 변경)

`Dropdown` 의 `variant` 는 v2.4.0 부터 `@deprecated` no-op 이었습니다. 이번 릴리즈에서 **다시 동작하게 되살리면서** Vanilla 번들과 같은 두 값만 남겼습니다.

| 컴포넌트 | 구 타입 | 신 타입 | 비고 |
|------|------|------|------|
| Dropdown | `'outline' \| 'filled' \| 'ghost'` (no-op) | `'outline' \| 'filled'` (동작함, 기본 `'outline'`) | `'ghost'` 는 어떤 스타일도 구현된 적이 없고 대응하는 Vanilla 클래스도 없어 제거 |

- **런타임 영향 없음** - `'ghost'` 는 no-op 이었으므로 지우면 렌더링이 그대로입니다. 다만 `variant="ghost"` 를 넘기던 호출부는 **타입 에러**가 납니다.
- `variant` 를 아예 넘기지 않던 코드는 영향이 없습니다 (`'outline'` 이 기본값이고 기존 렌더링과 동일).

Before:
```tsx
<Dropdown options={options} variant="ghost" />
```

After:
```tsx
{/* 기본(테두리) */}
<Dropdown options={options} />
{/* 채움 배경 */}
<Dropdown options={options} variant="filled" />
```

### 신규 추가 (비파괴 — 마이그레이션 불필요, 참고용)

| 컴포넌트 | 추가 | 설명 |
|------|------|------|
| TextField | `variant` | `'outline'`(기본) / `'filled'`. Vanilla `.bt-text-field__input--outline/--filled` 와 1:1 |
| TextField | `success` | 검증 통과 상태. `error` 와 동시에 주면 `error` 우선, `aria-invalid` 는 켜지 않음. Vanilla `.bt-text-field__input--success` 와 1:1 |
| Dropdown | `variant` | `'outline'`(기본) / `'filled'`. Vanilla `.bt-dropdown__control--outline/--filled` 와 1:1 |

---

## v3.8.0 (Vanilla 패키지 정리)

> ⚠️ **Vanilla 패키지(`@bigtablet/design-system/vanilla`, `dist/vanilla/*`)의 파괴적 변경입니다.**
> React export 는 영향이 없습니다.

Vanilla 번들의 클래스·JS API 이름이 React 컴포넌트 API 와 갈라져 있어, 같은 디자인 시스템인데도 두 벌의 이름을 외워야 했습니다. v3.8.0 에서 **구 이름을 별칭으로 남기지 않고 전부 제거**하고 React 쪽 이름으로 통일했습니다. 처음부터 React API 를 보고 설계한 것처럼 보이게 하는 것이 목표라, deprecated 별칭은 두지 않았습니다.

**타입 검사가 잡아주지 않습니다.** 구 클래스를 쓰면 에러 없이 스타일만 조용히 사라지므로, 아래 표와 치환 스크립트로 마크업 전체를 한 번에 훑으세요.

### 1. Button - variant 이름

React `<Button variant>` 값과 동일하게 맞췄습니다.

| 구 클래스 (제거됨) | 대체 |
|---|---|
| `.bt-button--primary` | `.bt-button--filled` |
| `.bt-button--secondary` | `.bt-button--outline` |
| `.bt-button--ghost` | `.bt-button--text` |

`.bt-button--danger` 는 그대로입니다. React 의 `danger` boolean 처럼 variant 와 **직교**하므로 `--outline --danger` 같이 조합해 쓸 수 있고, variant 없이 단독으로 쓰면 React `<Button danger />`(기본 variant `filled`)와 같은 red filled 입니다.

### 2. Button - 기본 radius 와 filled 채움색 (클래스 이름은 그대로, 렌더링이 바뀜)

| 항목 | 구 동작 | 신 동작 (React 와 동일) |
|---|---|---|
| 기본 `border-radius` | `--bt-radius-md` (8px) | `--bt-radius-full` (pill) |
| `--filled` 배경 | `--bt-color-primary` (양 테마 검정 고정) | `--bt-color-accent` (light 검정 / dark 흰색 자동 반전) |

- **각진 버튼을 유지하려면** 새로 추가된 `.bt-button--radius-md` 를 명시하세요 (React `radius` prop 과 같은 `none/xs/sm/md/lg/xl/full` 스케일 전체 제공).
- filled 색 변경은 **다크 테마에서만** 눈에 띕니다. 구 동작은 다크에서도 검정 채움이라 페이지 배경에 묻혔습니다. 양 테마 고정색이 꼭 필요하면 `--bt-color-primary` 를 직접 적용하세요.

### 3. Card - elevation → shadow, 기본값 도입

| 구 클래스 (제거됨) | 대체 |
|---|---|
| `.bt-card--elevation-1` | `.bt-card--shadow-sm` |
| `.bt-card--elevation-2` | `.bt-card--shadow-md` |
| `.bt-card--elevation-3` | `.bt-card--shadow-lg` |

`.bt-card` 의 **기본값도 React `<Card>` 와 같아졌습니다** - shadow 클래스를 안 붙이면 `shadow=sm`, padding 클래스를 안 붙이면 `padding=md` 가 적용됩니다 (구 Vanilla 는 둘 다 없음). 그림자·여백이 없는 맨 카드가 필요하면 `.bt-card--shadow-none .bt-card--p-none` 을 명시하세요.

React 의 `variant`(`accent` / `glass` / `outlined`)와 `interactive` 도 새로 추가됐습니다 (`.bt-card--accent` / `--glass` / `--outlined` / `--interactive`) - 추가라 마이그레이션은 불필요합니다.

### 4. Select → Dropdown 전면 개명

React 컴포넌트 이름이 `Dropdown` 이므로 블록 이름·data 속성·JS 팩토리를 모두 맞췄습니다. **CSS 만의 변경이 아니라 JS 런타임까지 걸쳐 있습니다.**

| 구 이름 (제거됨) | 대체 |
|---|---|
| `.bt-select` | `.bt-dropdown` |
| `.bt-select__label` | `.bt-dropdown__label` |
| `.bt-select__control` | `.bt-dropdown__control` |
| `.bt-select__control--outline` / `--filled` | `.bt-dropdown__control--outline` / `--filled` |
| `.bt-select__control--sm` / `--md` / `--lg` | `.bt-dropdown__control--sm` / `--md` / `--lg` |
| `.bt-select__value` | `.bt-dropdown__value` |
| `.bt-select__placeholder` | `.bt-dropdown__placeholder` |
| `.bt-select__icon` | `.bt-dropdown__icon` |
| `.bt-select__list` | `.bt-dropdown__list` |
| `.bt-select__list--up` | `.bt-dropdown__list--up` |
| `.bt-select__option` | `.bt-dropdown__option` |
| `data-bt-select` (자동 초기화 속성) | `data-bt-dropdown` |
| `Bigtablet.Select(el, options)` | `Bigtablet.Dropdown(el, options)` |
| `el._btSelect` (자동 초기화 인스턴스) | `el._btDropdown` |

`.is-open` / `.is-selected` / `.is-active` / `.is-disabled` 상태 클래스와 인스턴스 API(`getValue` / `setValue` / `open` / `close` / `toggle` / `setDisabled` / `destroy`)는 그대로입니다.

> React `Dropdown` 의 `multiple`(다중 선택)·`searchable`(검색 필터)도 Vanilla 에서 지원합니다 (JS 옵션 또는 `data-multiple` / `data-searchable`). 사용법은 [VANILLA.md#dropdown](./VANILLA.md#dropdown) 참고.

### 5. Spinner - size enum → px 커스텀 프로퍼티

React `<Spinner size>` 는 enum 이 아니라 px 숫자(기본 24)를 받습니다. Vanilla 도 자유 스케일로 맞췄습니다.

| 구 클래스 (제거됨) | 대체 |
|---|---|
| `.bt-spinner--sm` | `style="--bt-spinner-size: 16px"` |
| `.bt-spinner--md` | (기본값 24px - 아무것도 안 붙이면 됨) |
| `.bt-spinner--lg` | `style="--bt-spinner-size: 32px"` |
| `.bt-spinner--xl` | `style="--bt-spinner-size: 48px"` |

React `<Spinner>` 가 자동으로 붙이는 `role="status"` + `aria-label` 은 Vanilla 에선 마크업에서 직접 지정해야 합니다.

### 6. JS 변경 콜백 - `onChange` 제거

v3.3.0 에서 React 가 `on*Change` 패밀리로 통일된 것에 맞춰 Vanilla 도 canonical 이름만 남겼습니다. `onChange` 를 계속 넘기면 **조용히 무시**됩니다(에러 없음).

| 팩토리 | 구 옵션 (제거됨) | 대체 |
|---|---|---|
| `Bigtablet.Dropdown` | `onChange(value, option)` | `onValueChange(value, option)` |
| `Bigtablet.Toggle` | `onChange(checked)` | `onCheckedChange(checked)` |
| `Bigtablet.Pagination` | `onChange(page)` | `onPageChange(page)` |

### 7. Alert - 오버레이·Escape 닫힘이 `onCancel` 을 경유

구 동작에서는 오버레이 클릭이나 Escape 로 닫으면 `onCancel` 이 호출되지 않아, 취소 정리 로직(롤백 등)이 조용히 우회됐습니다. React `Alert`(`dismiss = onCancel ?? onClose`)와 동일하게 두 경로 모두 `onCancel` 을 먼저 호출한 뒤 닫습니다 (WAI-ARIA APG alertdialog).

- **영향**: `onCancel` 안에서 "취소 버튼을 눌렀다"고 가정하고 로그를 남기거나 카운트를 올리던 코드는 이제 오버레이/Escape 에서도 실행됩니다.
- 오버레이 닫힘 자체를 막고 싶으면 `closeOnOverlay: false` 를 쓰세요.

또한 `Bigtablet.Alert` 가 생성하는 확인/취소 버튼의 클래스가 `bt-button--primary` / `bt-button--secondary` → `bt-button--filled` / `bt-button--outline` 로 바뀝니다. 생성된 마크업의 클래스를 셀렉터로 잡아 스타일을 덮어쓰던 CSS 가 있다면 함께 수정하세요.

### 치환 스크립트

기계적으로 바꿀 수 있는 항목만 모았습니다. **순서대로** 실행하세요 (`bt-select` → `bt-dropdown` 을 먼저 돌려야 다른 규칙과 겹치지 않습니다).

```bash
# 대상 디렉터리로 이동 후 실행. 확장자는 프로젝트에 맞게 조정하세요.
# macOS(BSD sed)는 -i '' , GNU sed 는 -i 를 사용합니다.
# 소스만 대상으로 하고 의존성/빌드 산출물은 제외. 경로에 공백이 있어도 안전하도록 NUL 구분 사용.
INCLUDES=(--include='*.html' --include='*.jsp' --include='*.php' --include='*.js' --include='*.css' --include='*.scss')
EXCLUDES=(--exclude-dir=node_modules --exclude-dir=dist --exclude-dir=.git)

# 1) Select → Dropdown (클래스 / data 속성 / JS 팩토리 / 인스턴스 프로퍼티)
grep -rlZ -E 'bt-select|Bigtablet\.Select|_btSelect' "${INCLUDES[@]}" "${EXCLUDES[@]}" . \
  | xargs -0 sed -i '' -e 's/bt-select/bt-dropdown/g' \
                       -e 's/Bigtablet\.Select/Bigtablet.Dropdown/g' \
                       -e 's/_btSelect/_btDropdown/g'

# 2) Button variant
grep -rlZ -E 'bt-button--(primary|secondary|ghost)' "${INCLUDES[@]}" "${EXCLUDES[@]}" . \
  | xargs -0 sed -i '' -e 's/bt-button--primary/bt-button--filled/g' \
                       -e 's/bt-button--secondary/bt-button--outline/g' \
                       -e 's/bt-button--ghost/bt-button--text/g'

# 3) Card elevation → shadow
grep -rlZ -E 'bt-card--elevation' "${INCLUDES[@]}" "${EXCLUDES[@]}" . \
  | xargs -0 sed -i '' -e 's/bt-card--elevation-1/bt-card--shadow-sm/g' \
                       -e 's/bt-card--elevation-2/bt-card--shadow-md/g' \
                       -e 's/bt-card--elevation-3/bt-card--shadow-lg/g'

# 4) 확인 - 남은 구 이름이 없어야 합니다 (동일 --include 로 이 문서(.md) 는 대상에서 제외됨)
grep -rn -E 'bt-select|bt-button--(primary|secondary|ghost)|bt-card--elevation|bt-spinner--|Bigtablet\.Select|_btSelect|data-bt-select' \
  "${INCLUDES[@]}" "${EXCLUDES[@]}" . || echo "clean"
```

기계적으로 치환할 수 없어 **손으로 확인해야 하는 항목**:

- `.bt-spinner--*` → `--bt-spinner-size` 인라인 스타일 (클래스 삭제 + `style` 추가라 1:1 치환 불가)
- JS 옵션의 `onChange:` → `onValueChange:` / `onCheckedChange:` / `onPageChange:` (같은 이름이 다른 팩토리에서 다른 이름으로 바뀌므로 호출부별 판단 필요)
- 각진 버튼을 유지할지(`.bt-button--radius-md` 추가) 아니면 pill 기본값을 받아들일지
- 그림자·여백 없는 `.bt-card` 를 유지할지(`--shadow-none --p-none` 추가) 아니면 React 기본값을 받아들일지
- `onCancel` 이 오버레이/Escape 에서도 불리게 된 것에 대한 영향

---

## v3.5.0

v3.5.0 은 deprecated prop 제거는 없지만, **소비자에게 영향이 있을 수 있는 동작·타입 변경 2건**이 있습니다. (신규 추가 prop/export 는 비파괴 — 맨 아래 표 참고.)

### 1. Modal · Drawer 가 `document.body` 포털로 렌더링 (동작 변경)

기존에는 트리거 위치에 인라인 렌더됐으나, `transform`/`filter` 조상 아래에서 `position: fixed` 가 깨지는 문제 때문에 이제 `createPortal(document.body)` 로 body 끝에 렌더링됩니다 (Alert/Toast 와 동일).

- **영향**: 패널을 **후손 선택자**로 스타일링하던 코드가 조용히 깨집니다. 패널이 더 이상 감싸던 래퍼의 자식이 아니기 때문입니다.
  ```css
  /* ❌ 이제 매칭 안 됨 - .modal_panel 이 body 로 이동 */
  .my-wrapper .modal_panel { ... }
  ```
- **해결**: (a) 패널 스타일은 `className` prop 으로 직접 넘기거나, (b) 래퍼 종속 없는 전역 셀렉터를 쓰세요.
  ```tsx
  // ✅ className 으로 패널에 직접 적용
  <Modal open={open} onClose={close} className="my-modal-panel">...</Modal>
  ```
  ```css
  /* ✅ 또는 래퍼 없이 전역으로 */
  .modal_panel.my-modal-panel { ... }
  ```
- SSR: 서버·하이드레이션 첫 렌더에서는 `null` 을 반환하고 마운트 후 포털이 붙습니다(`useIsMounted` 게이트). open 상태로 첫 페인트되는 경우에도 hydration mismatch 가 없습니다.

### 2. `ButtonProps` 가 discriminated union 으로 변경 (타입 레벨)

Button 이 `as`/`href` 로 anchor 렌더링을 지원하면서 `ButtonProps` 가 `ButtonAsButton | ButtonAsAnchor` union 이 됐습니다.

- **런타임·공개 prop 은 100% 호환** — 기존 `<Button variant size onClick disabled>` 사용은 그대로 동작합니다.
- **타입 레벨만 영향**: TS interface 는 union 을 확장할 수 없어 `interface X extends ButtonProps {}` 형태가 깨집니다.
- **해결**: `React.ComponentProps<typeof Button>` 로 참조한 뒤 교차 타입(`&`) 으로 확장하세요. (내부 공통 베이스 `ButtonBaseProps` 는 export 되지 않으므로 소비자가 쓸 수 없습니다.)
  ```tsx
  // ❌ An interface can only extend an object type...
  interface MyButtonProps extends ButtonProps { extra?: string }
  // ✅
  type MyButtonProps = React.ComponentProps<typeof Button> & { extra?: string };
  ```

### 신규 추가 (비파괴 — 마이그레이션 불필요, 참고용)

| 컴포넌트/모듈 | 추가 | 설명 |
|------|------|------|
| Button | `as` / `href` / `target` / `rel` / `disabled` | `as="a"`(또는 `href`) 시 동일 스타일 anchor 렌더. anchor disabled 는 `aria-disabled`+클릭 차단 |
| Dropdown | `name` | hidden input 으로 네이티브 폼 제출 참여 |
| Alert | `closeOnOverlay` | 오버레이 클릭 닫힘 on/off (기본 true) |
| Chip | `removeLabel` | 삭제 버튼 접근성 레이블 커스터마이즈 (기본 `"{label} 제거"`) |

> Vanilla JS 패키지도 폼 참여(`data-name` on Select/Toggle)·combobox ARIA 등이 추가됐습니다. HTML/CSS/JS 환경 사용법은 [docs/VANILLA.md](./VANILLA.md) 참고.

---

## v3.3.0

변경 콜백 네이밍을 Radix 스타일 `on*Change` 패밀리로 통일했습니다 (`onValueChange` / `onCheckedChange` / `onPageChange`). 기존 `onChange`(TextField/Textarea 는 `onChangeAction`) 는 `@deprecated` alias 로 남겼다가 **v4.1.0 에서 모두 제거했습니다** - [v4.1.0 섹션](#v410-옛-이름-일괄-제거--의미-색-prop-을-tone-으로--variant-값-이름-통일) 참고.

| 컴포넌트 | 구 prop | 신 prop | 도입 버전 | 비고 |
|------|------|------|------|------|
| Dropdown | `onChange` | `onValueChange` | v3.3.0 | 시그니처 동일: `(value: string \| null, option?: DropdownOption \| null) => void` |
| OtpInput | `onChange` | `onValueChange` | v3.3.0 | 시그니처 동일: `(value: string) => void` |
| Toggle | `onChange` | `onCheckedChange` | v3.3.0 | 시그니처 동일: `(checked: boolean) => void` |
| TextField | `onChangeAction` | `onValueChange` | v3.3.0 | 시그니처 동일: `(value: string) => void`. v4.1.0 에서 `onChangeAction` 제거 - 서버 액션도 `onValueChange` 로 넘깁니다 |
| Textarea | `onChangeAction` | `onValueChange` | v3.3.0 | 시그니처 동일: `(value: string) => void`. v4.1.0 에서 `onChangeAction` 제거 |
| DatePicker | `onChange` | `onValueChange` | v3.3.0 | 시그니처 동일: `(value: string) => void`. v4.1.0 에서 `onChange` 제거. `onValueChange` 는 5.4.0 부터 선택 prop |
| Accordion | `onChange` | `onValueChange` | v3.3.0 | 시그니처 동일: `(openKeys: string[]) => void` |
| NavBar | `locale.onChange` | `locale.onValueChange` | v3.3.0 | `NavBarProps.locale`(`NavBarLocaleConfig`) 내부 필드입니다. 시그니처 동일: `(next: string) => void` |
| Pagination | `onChange` | `onPageChange` | v3.3.0 | 시그니처 동일: `(page: number) => void`. v4.1.0 에서 `onChange` 제거 - 지금은 `onPageChange` 가 필수 |

---

## v3.0.0

| 컴포넌트 | 구 prop | 신 prop | 도입 버전 | 비고 |
|------|------|------|------|------|
| Dropdown | `fullWidth` | 없음 | v3.0.0 | Dropdown 은 이제 항상 부모 너비를 채웁니다. 인라인 폭이 필요하면 부모를 `inline-block + width` 로 감싸세요 |

---

## v2.4.0

Figma 스펙 기반으로 Dropdown 이 전면 재설계되면서 아래 prop 이 더 이상 동작에 영향을 주지 않습니다.

| 컴포넌트 | 구 prop | 신 prop | 도입 버전 | 비고 |
|------|------|------|------|------|
| Dropdown | `variant` | 없음 | v2.4.0 | Dropdown 은 outline 스타일만 지원합니다. **v3.9.0 에서 `'outline' \| 'filled'` 로 부활** - [v3.9.0 섹션](#v390-react-variantsuccess) 참고 |
| Dropdown | `textAlign` | 없음 | v2.4.0 | 더 이상 지원되지 않습니다 |

---

## v1.24.1

| 컴포넌트 | 구 prop | 신 prop | 도입 버전 | 비고 |
|------|------|------|------|------|
| DatePicker | `width` | `fullWidth` 또는 CSS | v1.24.1 | 커스텀 너비가 필요하면 `fullWidth` 를 사용하거나 wrapper 에 CSS 로 처리하세요 |

---

## Before / After 예시

### 1. 변경 콜백 rename (Dropdown 예시)

가장 흔한 패턴 - `onChange` 를 `onValueChange` 로 바꾸기만 하면 됩니다. Toggle(`onCheckedChange`), Pagination(`onPageChange`) 도 이름만 다를 뿐 동일한 패턴입니다.

Before:
```tsx
<Dropdown
  options={options}
  value={fruit}
  onChange={(value, option) => setFruit(value)}
/>
```

After:
```tsx
<Dropdown
  options={options}
  value={fruit}
  onValueChange={(value, option) => setFruit(value)}
/>
```

### 2. TextField / Textarea - onChangeAction → onValueChange

Before:
```tsx
<TextField
  label="이름"
  value={name}
  onChangeAction={(value) => setName(value)}
/>
```

After:
```tsx
<TextField
  label="이름"
  value={name}
  onValueChange={(value) => setName(value)}
/>
```

> `onChangeAction` 은 v4.1.0 에서 지워졌습니다. 서버 액션도 `onValueChange` 로 넘기면 됩니다 - `Action` 접미사 규칙은 `"use client"` 컴포넌트를 **선언하는** 쪽(DS)에 걸리는 경고라, 쓰는 쪽 prop 이름과는 상관이 없습니다.

### 3. Dropdown - fullWidth / textAlign 제거

`fullWidth`/`textAlign` 은 넘겨도 에러가 나지는 않지만 아무 효과가 없습니다(no-op). Dropdown 은 항상 부모 너비를 채웁니다.

> `variant` 는 v2.4.0~v3.8.0 동안 no-op 이었지만 v3.9.0 에서 `'outline' | 'filled'` 로 되살아났습니다 - [v3.9.0 섹션](#v390-react-variantsuccess) 참고.

Before:
```tsx
<Dropdown options={options} fullWidth textAlign="left" />
```

After:
```tsx
{/* 인라인 폭이 필요하면 부모를 inline-block + width 로 감싸세요 */}
<span style={{ display: "inline-block", width: 240 }}>
  <Dropdown options={options} />
</span>
```
