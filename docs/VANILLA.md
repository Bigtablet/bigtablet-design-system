# Bigtablet Design System - Vanilla JS

React 없이 순수 HTML/CSS/JS 환경에서 사용하는 가이드입니다.
**Thymeleaf, JSP, PHP, Django Template** 등 서버 사이드 템플릿 환경에서 활용할 수 있습니다.

---

## 목차

- [설치](#설치)
- [빠른 시작](#빠른-시작)
- [컴포넌트](#컴포넌트)
  - [Button](#button)
  - [TextField](#textfield)
  - [Checkbox](#checkbox)
  - [Radio](#radio)
  - [Switch](#switch)
  - [Dropdown](#dropdown)
  - [Modal](#modal)
  - [Alert](#alert)
  - [Toast](#toast)
  - [InlineAlert](#inlinealert)
  - [Badge](#badge)
  - [Table](#table)
  - [CopyButton](#copybutton)
  - [Card](#card)
  - [Spinner](#spinner)
  - [Pagination](#pagination)
  - [DatePicker](#datepicker)
  - [FileInput](#fileinput)
  - [AppShell · Sidebar](#appshell--sidebar)
  - [건너뛰기 링크 · 기본 포커스 링](#건너뛰기-링크--기본-포커스-링)
  - [문장 단위 줄바꿈](#문장-단위-줄바꿈)
- [다크 모드](#다크-모드)
- [CSS Custom Properties](#css-custom-properties)
- [JavaScript API](#javascript-api)

---

## 설치

### CDN

```html
<!-- CSS - 메이저를 고정한다. 버전 없는 URL 은 새 메이저가 나오면 화면이 바로 바뀐다 -->
<link rel="stylesheet" href="https://unpkg.com/@bigtablet/design-system@4/dist/vanilla/bigtablet.min.css">

<!-- JS (선택사항 - 인터랙티브 컴포넌트용) -->
<script src="https://unpkg.com/@bigtablet/design-system@4/dist/vanilla/bigtablet.min.js"></script>
```

`@4` 는 4.x 의 최신을 받는다 - 메이저(깨지는 변경)는 막고 수정은 받는다. 화면을 완전히 고정하려면 `@4.9.1` 처럼 정확한 버전을 쓴다 ([릴리즈 목록](https://github.com/Bigtablet/bigtablet-design-system/releases)).

### NPM

```bash
npm install @bigtablet/design-system
```

```html
<!-- CSS 직접 링크 -->
<link rel="stylesheet" href="node_modules/@bigtablet/design-system/dist/vanilla/bigtablet.min.css">

<!-- 또는 빌드 도구 사용 시 -->
@import '@bigtablet/design-system/vanilla/style.min.css';
```

**Spring Boot(Thymeleaf) · JSP 처럼 정적 파일을 서버가 내보내는 경우** - 두 파일을 정적 리소스 폴더로 복사하고 그 경로로 링크한다. 복사는 빌드 스크립트에 넣어 두면 버전을 올릴 때 함께 바뀐다.

```bash
cp node_modules/@bigtablet/design-system/dist/vanilla/bigtablet.min.css src/main/resources/static/css/
cp node_modules/@bigtablet/design-system/dist/vanilla/bigtablet.min.js  src/main/resources/static/js/
# → <link rel="stylesheet" th:href="@{/css/bigtablet.min.css}">
#   <script th:src="@{/js/bigtablet.min.js}"></script>
```

> 컴포넌트를 한 화면에 모아 둔 예제는 저장소의 [`src/vanilla/examples/index.html`](../src/vanilla/examples/index.html) 이다 (npm 패키지에는 없다). 저장소에서 `pnpm build` 후 `dist/vanilla/examples/index.html` 을 브라우저로 열면 된다.

> 배포 패키지에 들어가는 Vanilla 산출물은 **압축본 2개뿐**입니다 - `bigtablet.min.css`(약 93KB, gzip 약 12KB),
> `bigtablet.min.js`(약 60KB, gzip 약 20KB). 비압축본(`bigtablet.css` / `bigtablet.js`)은 `package.json` 의
> `files` 에서 제외돼 npm·CDN 어느 쪽에도 없습니다. 소스를 읽어야 하면 저장소의
> `src/vanilla/js/` · `src/vanilla/scss/`(컴포넌트별 파일)를 보세요.

---

## 빠른 시작

```html
<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>My App</title>

  <!-- Pretendard 폰트 (권장) -->
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard/dist/web/static/pretendard.css">

  <!-- Bigtablet CSS -->
  <link rel="stylesheet" href="https://unpkg.com/@bigtablet/design-system@4/dist/vanilla/bigtablet.min.css">
</head>
<body>
  <div style="padding: 2rem;">
    <h1>Hello Bigtablet</h1>

    <button class="bt-button bt-button--md bt-button--filled">
      버튼
    </button>

    <div class="bt-text-field" style="margin-top: 1rem; max-width: 300px;">
      <label class="bt-text-field__label" for="email">이메일</label>
      <div class="bt-text-field__wrap">
        <input id="email" type="email" class="bt-text-field__input bt-text-field__input--outline bt-text-field__input--md" placeholder="email@example.com">
      </div>
    </div>
  </div>

  <!-- Bigtablet JS (인터랙티브 컴포넌트용) -->
  <script src="https://unpkg.com/@bigtablet/design-system@4/dist/vanilla/bigtablet.min.js"></script>
</body>
</html>
```

---

## 컴포넌트

### Button

```html
<!-- 기본 -->
<button class="bt-button bt-button--md bt-button--filled">Filled</button>

<!-- Variants (React <Button variant> 와 동일) -->
<button class="bt-button bt-button--md bt-button--filled">Filled</button>
<button class="bt-button bt-button--md bt-button--tonal">Tonal</button>
<button class="bt-button bt-button--md bt-button--outline">Outline</button>
<button class="bt-button bt-button--md bt-button--text">Text</button>

<!-- danger 는 variant 와 직교하는 modifier (React <Button danger /> 와 동일) -->
<button class="bt-button bt-button--md bt-button--filled bt-button--danger">Delete</button>
<button class="bt-button bt-button--md bt-button--outline bt-button--danger">Delete</button>
<button class="bt-button bt-button--md bt-button--danger">Delete</button> <!-- variant 생략 시 filled -->

<!-- Sizes -->
<button class="bt-button bt-button--sm bt-button--filled">Small</button>
<button class="bt-button bt-button--md bt-button--filled">Medium</button>
<button class="bt-button bt-button--lg bt-button--filled">Large</button>
<button class="bt-button bt-button--xl bt-button--filled">XLarge</button>

<!-- 기다리는 중 (React <Button isLoading>) - 글자 앞에 고리가 돈다. 클래스는 모양뿐이라 눌림은 disabled 로 막는다.
     React 는 포커스를 남기려 aria-disabled + 클릭 차단을 쓰지만 CSS 만으로는 클릭을 막을 수 없다 - 포커스를 남기려면
     disabled 대신 aria-disabled="true" 를 달고 클릭을 직접 막는다 -->
<button class="bt-button bt-button--md bt-button--filled bt-button--loading" disabled aria-busy="true">저장하는 중…</button>

<!-- 전체 너비 -->
<button class="bt-button bt-button--md bt-button--filled bt-button--full-width">전체 너비</button>

<!-- 비활성화 -->
<button class="bt-button bt-button--md bt-button--filled" disabled>Disabled</button>
```

**클래스 조합:**
- `.bt-button` (필수)
- `.bt-button--{size}`: `sm`, `md`, `lg`, `xl`
- `.bt-button--{variant}`: `filled`, `tonal`, `outline`, `text`
- `.bt-button--danger` (선택) - variant 와 함께 조합
- `.bt-button--radius-{none|xs|sm|md|lg|xl|full}` (선택) - React `radius` prop 과 동일. 기본값은 `full`(pill)
- `.bt-button--full-width` (선택)

```html
<!-- radius 는 기본이 pill - 사각형에 가깝게 하려면 modifier 로 -->
<button class="bt-button bt-button--md bt-button--filled bt-button--radius-md">Radius md</button>
```

> `--filled` 는 React `variant="filled"` 와 동일하게 accent 색을 씁니다 - 라이트에선 검정,
> 다크에선 흰색으로 자동 반전되어 다크 테마에서 버튼이 배경에 묻히지 않습니다.
> 양 테마 고정색이 필요하면 `--bt-color-primary` 를 직접 적용하세요.

---

### TextField

> 자동완성(autofill)으로 채운 칸은 크롬/사파리가 UA 배경(연한 라벤더)을 `!important` 로
> 강제하는데, Vanilla CSS(`@bigtablet/design-system/vanilla/style.min.css`)가 이를 DS 표면색으로 덮는다. `input`/`textarea`/`select`
> 요소 셀렉터라 DS 클래스를 안 붙인 native 입력에도 적용되고, 비활성 칸은 비활성 표면·
> 글자색을 유지한다. 소비자가 따로 할 일은 없다.

```html
<!-- 기본 -->
<div class="bt-text-field">
  <label class="bt-text-field__label" for="field-basic">라벨</label>
  <div class="bt-text-field__wrap">
    <input id="field-basic" type="text" class="bt-text-field__input bt-text-field__input--outline bt-text-field__input--md" placeholder="입력하세요">
  </div>
</div>

<!-- Variants (React <TextField variant="outline" /> · variant="filled" 와 동등) -->
<input class="bt-text-field__input bt-text-field__input--outline bt-text-field__input--md">
<input class="bt-text-field__input bt-text-field__input--filled bt-text-field__input--md">

<!-- Sizes -->
<input class="bt-text-field__input bt-text-field__input--outline bt-text-field__input--sm">
<input class="bt-text-field__input bt-text-field__input--outline bt-text-field__input--md">
<input class="bt-text-field__input bt-text-field__input--outline bt-text-field__input--lg">

<!-- 에러 상태 -->
<div class="bt-text-field">
  <label class="bt-text-field__label" for="field-email">이메일</label>
  <div class="bt-text-field__wrap">
    <input id="field-email" type="email" aria-describedby="field-email-helper" aria-invalid="true" class="bt-text-field__input bt-text-field__input--outline bt-text-field__input--md bt-text-field__input--error" value="invalid">
  </div>
  <span id="field-email-helper" class="bt-text-field__helper bt-text-field__helper--error">유효하지 않은 이메일입니다</span>
</div>

<!-- 성공 상태 -->
<div class="bt-text-field">
  <label class="bt-text-field__label" for="field-nickname">닉네임</label>
  <div class="bt-text-field__wrap">
    <input id="field-nickname" type="text" aria-describedby="field-nickname-helper" class="bt-text-field__input bt-text-field__input--outline bt-text-field__input--md bt-text-field__input--success" value="bigtablet">
  </div>
  <span id="field-nickname-helper" class="bt-text-field__helper bt-text-field__helper--success">사용 가능한 닉네임입니다</span>
</div>

<!-- 전체 너비 -->
<div class="bt-text-field bt-text-field--full-width">
  <input type="text" class="bt-text-field__input bt-text-field__input--outline bt-text-field__input--md">
</div>
```

---

### Checkbox

```html
<!-- 기본 -->
<label class="bt-checkbox">
  <input type="checkbox" class="bt-checkbox__input">
  <span class="bt-checkbox__box"></span>
  <span class="bt-checkbox__label">동의합니다</span>
</label>

<!-- 체크됨 -->
<label class="bt-checkbox">
  <input type="checkbox" class="bt-checkbox__input" checked>
  <span class="bt-checkbox__box"></span>
  <span class="bt-checkbox__label">선택됨</span>
</label>

<!-- Sizes - React Checkbox · Radio 와 같다: 상자 20 · 24 · 28px, 라벨 13 · 14 · 16px, 누르는 칸 48px -->
<label class="bt-checkbox bt-checkbox--sm">...</label>
<label class="bt-checkbox">...</label>  <!-- 기본 md -->
<label class="bt-checkbox bt-checkbox--lg">...</label>

<!-- 비활성화 -->
<label class="bt-checkbox">
  <input type="checkbox" class="bt-checkbox__input" disabled>
  <span class="bt-checkbox__box"></span>
  <span class="bt-checkbox__label">비활성화</span>
</label>
```

---

### Radio

```html
<label class="bt-radio">
  <input type="radio" name="options" value="1" class="bt-radio__input" checked>
  <span class="bt-radio__dot"></span>
  <span class="bt-radio__label">옵션 1</span>
</label>

<label class="bt-radio">
  <input type="radio" name="options" value="2" class="bt-radio__input">
  <span class="bt-radio__dot"></span>
  <span class="bt-radio__label">옵션 2</span>
</label>

<label class="bt-radio">
  <input type="radio" name="options" value="3" class="bt-radio__input">
  <span class="bt-radio__dot"></span>
  <span class="bt-radio__label">옵션 3</span>
</label>

<!-- Sizes - Checkbox 와 같다: 원 20 · 24 · 28px (가운데 점은 절반), 라벨 13 · 14 · 16px, 누르는 칸 48px -->
<label class="bt-radio bt-radio--sm">...</label>
<label class="bt-radio">...</label>  <!-- 기본 md -->
<label class="bt-radio bt-radio--lg">...</label>
```

---

### Switch

```html
<!-- 기본 (Off) - 이름은 필수다. 보이는 라벨이 있으면 aria-labelledby 로 잇는다 -->
<button type="button" class="bt-switch" data-bt-switch aria-label="알림 받기">
  <span class="bt-switch__thumb"></span>
</button>

<!-- On 상태 -->
<span id="dark-label">다크 모드</span>
<button type="button" class="bt-switch bt-switch--on" data-bt-switch aria-labelledby="dark-label">
  <span class="bt-switch__thumb"></span>
</button>

<!-- Sizes (React Switch `size` 와 동일) -->
<button type="button" class="bt-switch bt-switch--sm" data-bt-switch aria-label="...">...</button>
<button type="button" class="bt-switch bt-switch--md" data-bt-switch aria-label="...">...</button>  <!-- 기본값 (클래스 없어도 같다) -->
<button type="button" class="bt-switch bt-switch--lg" data-bt-switch aria-label="...">...</button>

<!-- 비활성화 - React Switch 와 동일하게 native disabled 속성을 쓴다 -->
<button type="button" class="bt-switch" data-bt-switch disabled aria-label="자동 저장">
  <span class="bt-switch__thumb"></span>
</button>
```

**JavaScript 연동:**

```html
<button type="button" class="bt-switch" data-bt-switch id="my-switch" aria-label="알림 받기">
  <span class="bt-switch__thumb"></span>
</button>

<script>
  // 자동 초기화 (data-bt-switch 속성이 있으면 자동으로 초기화됨)

  // 또는 수동 초기화 - 자동 초기화된 요소에 다시 부르면 앞 인스턴스를 풀고 교체한다 (Modal 도 같음)
  const switchEl = document.getElementById('my-switch');
  const mySwitch = Bigtablet.Switch(switchEl, {
    defaultChecked: false,
    name: 'notify',   // 주면 hidden input 으로 폼 제출 참여 (data-name 과 같음)
    disabled: false,  // true 면 비활성으로 시작 (native disabled 와 같음)
    onCheckedChange: (checked) => {
      console.log('Switch:', checked);
    }
  });

  // API
  mySwitch.isChecked();     // 현재 상태
  mySwitch.setChecked(true); // 상태 설정
  mySwitch.toggle();        // 토글
  mySwitch.setDisabled(true); // 비활성화 (hidden input 도 disabled 라 제출되지 않음)
  mySwitch.destroy();       // 바인딩한 리스너 해제
</script>
```

**제어 모드 - 바꾸기 전에 확인 · 비동기 (React `checked` + `onCheckedChange` 와 같은 모델):**

권한 요청 · 서버 저장 · 확인 대화상자가 끝난 뒤에 바뀌어야 하는 토글은 `controlled: true`(또는 `data-controlled`)로 만든다.
클릭은 `onCheckedChange(next)` 만 부르고 켜짐/꺼짐은 그대로 둔다 - 결과에 맞게 `setChecked()` 로 정한다. 실패하면 부르지 않으면 원래 상태로 남는다.

```html
<button type="button" class="bt-switch" id="push-toggle" aria-label="이 단말로 알림 받기">
  <span class="bt-switch__thumb"></span>
</button>

<script>
  const push = Bigtablet.Switch('#push-toggle', {
    controlled: true,
    onCheckedChange: async (next) => {
      try {
        const ok = next ? await subscribePush() : await unsubscribePush();
        if (!ok) throw new Error('push subscription failed');
        push.setChecked(next);
      } catch {
        // reject 도 실패다 - 잡지 않으면 Switch 는 대기만 풀고 사용자는 실패를 모른다
        Bigtablet.Toast('알림 받기를 켜지 못했습니다', 'error');
      }
    }
  });
</script>
```

- 콜백이 Promise 를 돌려주면 끝날 때까지 `aria-busy="true"` 를 두고 클릭을 무시한다 - 권한 창이 떠 있는 동안 연타해도 두 번 등록되지 않는다
- 제어 모드의 `setChecked()` 는 `onCheckedChange` 를 **부르지 않는다** (React 도 `checked` 가 바뀔 때 안 부름). 비제어(기본)는 예전처럼 부른다

> `type="button"` 을 반드시 지정하세요 - 폼 안에서 기본 type(submit)이면 토글 클릭이
> 폼을 제출합니다 (JS 초기화 시 자동 보정되지만 JS 로드 전 클릭은 막지 못합니다).

**폼 제출 참여 (Thymeleaf/JSP):**

`data-name` 을 지정하면 hidden input 이 생성되어 on/off 가 폼 POST 에 포함됩니다.
전송 값은 `"true"`/`"false"` 이며, `role="switch"` + `aria-checked` 는 자동으로 관리됩니다.
`<button>` 은 내부에 폼 요소를 자식으로 둘 수 없어 hidden input 은 버튼의 **형제**로 삽입됩니다.

서버 템플릿이 초기값 hidden input 을 미리 렌더링한 경우 그 값을 읽어 초기 상태를 맞추며,
`"true"` 외에 `"1"`/`"on"`/`"y"`/`"yes"`(대소문자 무시)도 켜짐으로 인식합니다.

```html
<!-- data-name 으로 자동 생성 -->
<button type="button" class="bt-switch" data-bt-switch data-name="notifications" aria-label="알림 받기">
  <span class="bt-switch__thumb"></span>
</button>

<!-- 또는 서버 렌더링 초기값 - data-name 과 같은 name 의 형제 hidden input 을 읽고 갱신한다 -->
<button type="button" class="bt-switch" data-bt-switch data-name="notifications" aria-label="알림 받기">
  <span class="bt-switch__thumb"></span>
</button>
<input type="hidden" name="notifications" th:value="${enabled}">
```

---

### Dropdown

React `<Dropdown>` 의 Vanilla 대응입니다. 기본은 단일 선택이고,
React 와 동일하게 `multiple`(다중 선택) / `searchable`(검색)을 지원합니다.

```html
<div class="bt-dropdown" data-bt-dropdown style="width: 300px;">
  <!-- 라벨은 React 처럼 트리거 버튼과 연결하세요 (button 은 labelable 요소입니다) -->
  <label class="bt-dropdown__label" for="fruit-control">과일 선택</label>
  <button type="button" id="fruit-control" class="bt-dropdown__control bt-dropdown__control--outline bt-dropdown__control--md">
    <span class="bt-dropdown__placeholder">선택하세요...</span>
    <span class="bt-dropdown__icon">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M6 9l6 6 6-6"/>
      </svg>
    </span>
  </button>
  <ul class="bt-dropdown__list">
    <li class="bt-dropdown__option" data-value="apple">사과</li>
    <li class="bt-dropdown__option" data-value="banana">바나나</li>
    <li class="bt-dropdown__option" data-value="cherry">체리</li>
    <li class="bt-dropdown__option is-disabled" data-value="mango">망고 (품절)</li>
    <li class="bt-dropdown__option" data-value="orange">오렌지</li>
  </ul>
</div>
```

옵션은 위처럼 서버가 렌더링한 `<li data-value>` 마크업에서 자동 파싱됩니다
(우선순위는 `data-options` JSON 속성 > JS `options` 설정 > `<li>` 마크업 순입니다. 옵션 목록만 속성이 이기고, `multiple` · `searchable` · `placeholder` · `name` 같은 나머지 설정은 JS 옵션이 `data-*` 속성보다 우선합니다). `data-options` · JS `options` 를 주면서 `<li>` 도 그려 두면, `<li>` 는 지우지 않고 그대로 화면에 쓰고 값은 배열에서 **같은 순서(인덱스)** 로 읽습니다 - 두 목록의 순서와 값을 맞추거나, 배열을 줄 때는 `<li>` 를 그리지 않습니다(그러면 JS 가 배열로 그립니다).

**폼 제출 참여 (Thymeleaf/JSP):**

`data-name` 을 지정하면 hidden input 이 생성되어 선택 값이 폼 POST 에 포함됩니다.
서버 템플릿이 `.bt-dropdown` 안에 hidden input 을 미리 렌더링해 두면 (예: `th:field`)
그 input 의 name/초기값을 그대로 이어받아 표시·동기화합니다. hidden input 이 없거나 비어 있으면
옵션에 그려 둔 `is-selected` 를 초기값으로 읽습니다 (`th:classappend="${...} ? 'is-selected'"`, #975).

```html
<div class="bt-dropdown" data-bt-dropdown data-name="fruit">
  <!-- 또는 서버 바인딩: <input type="hidden" th:field="*{fruit}"> -->
  ...
</div>
```

**Variants:**
- `.bt-dropdown__control--outline` (기본) - React `Dropdown` 과 동등한 스타일
- `.bt-dropdown__control--filled` - React `<Dropdown variant="filled" />` 와 동등

**Sizes:**
- `.bt-dropdown__control--sm`
- `.bt-dropdown__control--md`
- `.bt-dropdown__control--lg`

**다중 선택 (`multiple`):**

`data-multiple` 또는 JS `multiple: true` 를 주면 React `<Dropdown multiple>` 과 같게 동작합니다.
옵션을 클릭하면 **토글되고 패널은 열린 채로 유지**되며, 선택된 옵션 왼쪽에 체크
슬롯(`.bt-dropdown__option-check`)이 표시됩니다. 트리거에는 chip 이 아니라
`N개 선택` 요약 문자열이 들어가고(`selectedSummary` 로 변경), listbox 에는
`aria-multiselectable="true"` 가 붙습니다.

값 타입도 React `value` prop 규칙 그대로입니다 - 단일은 `string | null`, 다중은 `string[]`.
`getValue()` / `setValue()` / `onValueChange` 가 모두 이 규칙을 따릅니다.

폼 제출은 **같은 `name` 의 hidden input 을 선택 개수만큼 반복**해 담습니다
(React 가 `selectedValues.map(...)` 로 hidden input 을 반복 렌더하는 것과 동일).
선택이 0개면 hidden input 도 0개입니다 - 필드 자체가 전송되지 않습니다.
Spring 처럼 "필드 없음" 을 "바꾸지 않음" 으로 보는 서버(`@SessionAttributes`, 기존 엔티티 수정 폼)에서는
전부 해제한 것이 반영되지 않으니, 서버에서 빈 목록으로 받도록 처리하세요 (예: `@RequestParam(defaultValue = "")`).
비활성(`disabled`) 상태에서는 hidden input 도 `disabled` 가 되어 전송되지 않습니다 (`<select disabled>` 와 같음).

```html
<div class="bt-dropdown" data-bt-dropdown data-multiple data-name="topping">
  <label class="bt-dropdown__label" for="topping-control">토핑</label>
  <button type="button" id="topping-control" class="bt-dropdown__control bt-dropdown__control--outline bt-dropdown__control--md">
    <span class="bt-dropdown__placeholder">토핑을 고르세요...</span>
    <span class="bt-dropdown__icon">▼</span>
  </button>
  <ul class="bt-dropdown__list">
    <li class="bt-dropdown__option" data-value="cheese">치즈</li>
    <li class="bt-dropdown__option" data-value="bacon">베이컨</li>
    <li class="bt-dropdown__option is-disabled" data-value="pineapple">파인애플 (품절)</li>
  </ul>
</div>

<!-- 선택 2개 → 서버에는 topping=cheese&topping=bacon 으로 전송됩니다.
     Spring MVC 라면 List<String> topping 으로 바인딩됩니다. -->
```

**검색 (`searchable`):**

`data-searchable` 또는 JS `searchable: true` 를 주면 패널 상단에 검색 행이 생깁니다.
필터는 옵션 `label` 부분 일치이고 **대소문자·공백을 무시**합니다. 한글은 **초성**(`ㅅㅇ` → 서울)으로도 찾습니다 (React `matchesSearch` 와 같은 규칙).
패널을 열면 검색 입력에 포커스가 가고, 닫으면 검색어가 초기화됩니다.
결과가 0개면 `emptyMessage`(기본 `결과 없음`)가 표시됩니다.

> **한글 IME**: 조합이 끝나기를 기다리지 않고 입력마다 거릅니다. 조합 중인 마지막 글자도
> 받아 줍니다 - `서우`, `성`(받침이 다음 글자 초성) 모두 "서울" 에 맞습니다. 조합 중 Enter 는
> 조합 확정용이라 선택/닫기를 트리거하지 않습니다. (React Dropdown 과 같은 동작)

검색 행·스크롤 컨테이너·빈 결과 안내는 JS 가 자동으로 만들어 넣으므로 마크업은 그대로 둡니다.
결과 DOM 은 React 와 같은 구조입니다:

```html
<div class="bt-dropdown__list">          <!-- 패널 (스크롤 없음) -->
  <div class="bt-dropdown__search">
    <span class="bt-dropdown__search-icon">…</span>
    <input class="bt-dropdown__search-input" role="combobox" aria-autocomplete="list" …>
  </div>
  <ul class="bt-dropdown__options" role="listbox">   <!-- 스크롤 컨테이너 -->
    <li class="bt-dropdown__option" …>…</li>
    <li class="bt-dropdown__empty" hidden>결과 없음</li>
  </ul>
</div>
```

> **`__list` 에 커스텀 클래스를 붙였다면 주의**
> 평면 `<ul class="bt-dropdown__list">` 마크업 + `searchable` 조합이면, `<ul>` 안에는 `<li>`
> 밖에 못 오므로 JS 가 새 `<div class="bt-dropdown__list">` 를 만들어 그 `<ul>` 을 감싸 올리고,
> 원래 `<ul>` 은 `.bt-dropdown__options`(스크롤 컨테이너)가 됩니다. 이때 `bt-dropdown__list`
> 로 시작하지 않는 커스텀 클래스는 **원래 붙어 있던 `<ul>` 에 그대로 남습니다** — 즉 패널
> wrapper 가 아니라 안쪽 스크롤 컨테이너를 가리키게 됩니다.
>
> 패널 wrapper 를 직접 스타일링해야 하면 승격에 맡기지 말고 최종 구조를 그대로 렌더링하세요.
> `__options` 컨테이너가 이미 있으면 JS 는 승격을 건너뛰므로 클래스가 의도한 자리에 남습니다:
>
> ```html
> <div class="bt-dropdown__list my-panel">
>   <ul class="bt-dropdown__options" role="listbox">…</ul>
> </div>
> ```

`searchable` 일 때는 React 와 동일하게 **검색 입력도 `role="combobox"` 가 되고**
(`aria-autocomplete` / `aria-expanded` / `aria-controls` / `aria-activedescendant` 포함 - 활성 옵션은 검색 입력이 가리킨다),
트리거도 `role="combobox"`(이름 = 라벨 + 현재 값)로 남습니다.

**키보드 (WAI-ARIA APG Combobox):**

| 키 | 동작 |
|----|------|
| `Enter` / `Space` | 닫힘이면 열기, 열림이면 활성 옵션 확정 (다중은 토글 후 유지) |
| `↑` / `↓` | **검색 필터를 통과한 옵션 목록** 위에서 이동 (비활성 건너뜀, 순환) |
| `Home` / `End` | 첫/마지막 활성 가능 옵션 (검색 입력 안에서는 커서 이동에 양보) |
| `Esc` | 닫기 (searchable 이면 트리거로 포커스 복귀) |
| `Tab` | 리스트를 닫고 기본 포커스 이동을 그대로 진행 |

**data-\* 속성:**

| 속성 | 대응 JS 옵션 |
|------|-------------|
| `data-multiple` | `multiple` |
| `data-searchable` | `searchable` |
| `data-search-placeholder` | `searchPlaceholder` |
| `data-empty-message` | `emptyMessage` |
| `data-placeholder` | `placeholder` (미지정 시 `.bt-dropdown__placeholder` 의 마크업 텍스트를 이어받음) |
| `data-options` | `options` (JSON 배열) - 둘 다 있으면 **`data-options` 가 우선** |
| `data-name` | `name` - 서버가 hidden input 을 미리 그려 뒀으면 그 input 을 재사용하고 이름을 이 값으로 맞춥니다 |

> boolean 속성은 값을 생략해도 되고(`data-multiple`), 끄려면 `data-multiple="false"` 로 명시합니다.
> `data-options` 를 뺀 나머지 속성은 같은 이름의 JS 옵션을 넘기면 JS 옵션이 우선합니다.
> `selectedSummary` 는 함수라 JS 옵션으로만 지정할 수 있습니다.

**JavaScript 연동:**

```html
<script>
  // 옵션을 직접 넘겨 수동 초기화할 때는 `data-bt-dropdown` 을 붙이지 않는다.
  // 그 속성이 있으면 DOMContentLoaded 에 자동 초기화되어 인스턴스가 두 개 생기고
  // (각각 리스너·상태를 갖는다) 클릭 처리와 상태 동기화가 어긋난다.
  // 자동 초기화된 요소를 다루려면 새로 만들지 말고 `el._btDropdown` 을 재사용할 것.
  const myDropdown = Bigtablet.Dropdown('#fruit-dropdown', {
    placeholder: '선택하세요',
    defaultValue: 'banana',   // 처음 값 (multiple 이면 배열). onValueChange 는 부르지 않는다
    disabled: false,          // true 면 비활성으로 시작 (native disabled 나 is-disabled 로 렌더해도 같음)
    options: [
      { value: 'apple', label: '사과' },
      { value: 'banana', label: '바나나' },
      { value: 'mango', label: '망고', disabled: true },
    ],
    onValueChange: (value, option) => {
      console.log('Selected:', value, option);
    }
  });

  // 다중 + 검색 (옵션 이름은 React Dropdown prop 과 동일)
  const cityDropdown = Bigtablet.Dropdown('#city-dropdown', {
    multiple: true,
    searchable: true,
    searchPlaceholder: '도시 검색…',
    emptyMessage: '일치하는 도시가 없습니다',
    selectedSummary: (count) => `도시 ${count}곳`,
    options: [
      { value: 'seoul', label: '서울 Seoul' },
      { value: 'busan', label: '부산 Busan' },
    ],
    // multiple 이면 (values, options) 로 호출됩니다
    onValueChange: (values, options) => console.log(values, options),
  });

  // API
  myDropdown.getValue();       // 단일 → string | null / 다중 → string[]
  myDropdown.setValue('apple'); // 값 설정 (다중은 배열도 가능: setValue(['a', 'b']))
  myDropdown.open();           // 드롭다운 열기
  myDropdown.close();          // 드롭다운 닫기
  myDropdown.toggle();         // 열림/닫힘 토글
  myDropdown.setDisabled(true); // 비활성화
  myDropdown.destroy();        // 바인딩한 이벤트 리스너 해제
</script>
```

> `options` / `data-options` 만 주고 `<li class="bt-dropdown__option">` 마크업을 두지 않으면
> 옵션 DOM 을 JS 가 대신 생성합니다 (라벨은 `textContent` 로 넣으므로 XSS 위험 없음).
> 서버가 `<li>` 를 렌더링한 경우에는 그 DOM 을 그대로 씁니다.

---

### Modal

```html
<!-- 트리거 버튼 -->
<button class="bt-button bt-button--md bt-button--filled" data-bt-modal-open="my-modal">
  모달 열기
</button>

<!-- 모달 -->
<div id="my-modal" class="bt-modal" data-bt-modal>
  <div class="bt-modal__panel" style="width: 480px;">
    <button class="bt-modal__close" data-modal-close aria-label="닫기">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
    </button>
    <div class="bt-modal__header">모달 제목</div>
    <div class="bt-modal__body">
      <p>모달 내용을 여기에 작성합니다.</p>
      <p>여러 줄의 콘텐츠도 가능합니다.</p>
    </div>
    <div class="bt-modal__footer">
      <button class="bt-button bt-button--md bt-button--outline" data-modal-close>취소</button>
      <button class="bt-button bt-button--md bt-button--filled" data-modal-close>확인</button>
    </div>
  </div>
</div>
```

- 패널 윗변은 화면 높이의 15%(최소 32px · 최대 128px) 자리에 고정되고, 내용이 늘면 아래로만 자랍니다. 오류 안내가 나타나거나 단계가 바뀌어도 모달이 위아래로 튀지 않습니다 (React Modal 과 같음)
- 화면보다 긴 패널은 딤 안에서 스크롤되고, 끝까지 내리면 아래에 32px 가 남습니다

**접근성 이름은 필수다.** `.bt-modal__header` 가 있으면 그 id 로 `aria-labelledby` 를 잇는다.
헤더가 없으면 `.bt-modal__panel` 에 `aria-label` 을 직접 단다 - 번들이 이름을 지어내지 않고 콘솔에 경고만 남긴다
(이전에는 영어 `"Dialog"` 로 채웠다. React Modal 과 같은 이유로 제거).

`[data-modal-close]` 는 클릭 위임이라 열린 뒤 넣은 버튼도 닫는다. 안에 겹친 모달의 닫기 버튼은 그 모달만 닫는다.
`type` 이 없으면 `<form>` 안에서도 제출하지 않는다. 패널 안에서 누른 채 딤 위에서 떼면(입력칸 글자를 드래그로 고르다
밖에서 놓기) 닫히지 않는다 (#973).

**JavaScript 연동:**

```html
<script>
  const modalEl = document.getElementById('my-modal');
  const myModal = Bigtablet.Modal(modalEl, {
    closeOnOverlay: true,
    closeOnEscape: true,
    // dismissible: false,  // 주면 위 둘을 이긴다 (React dismissible 과 같음) - false 는 Escape · 오버레이 모두 막음
    onOpen: () => console.log('Modal opened'),
    onClose: () => console.log('Modal closed'),      // 닫기를 시작할 때 바로
    onExited: () => console.log('Modal hidden')       // 퇴출 모션이 끝나 사라진 뒤 (React onExited 와 같음)
  });

  // API
  myModal.open();   // 열기
  myModal.close();  // 닫기
  myModal.toggle(); // 토글
  myModal.isOpen(); // 상태 확인
  myModal.setDismissible(false); // 열린 뒤에 Escape · 오버레이 닫기를 잠근다 (요청을 기다리는 동안). 풀 때는 true, 옵션으로 돌아가려면 undefined
  myModal.destroy(); // 바인딩 해제. 열린 채 부르면 close() 와 같은 정리(Escape·스크롤 잠금·포커스 복원)를 하되 onClose 는 부르지 않는다
</script>
```

**단계 바꾸기** - 입력 → 본인 확인 → 결과처럼 같은 창 안에서 내용을 바꿀 때 씁니다 (React `ModalSteps` 와 같음).
패널 안 단계마다 `data-bt-modal-step="이름"` 을 달면 처음엔 `hidden` 이 아닌 첫 단계만 보이고, `showStep` 으로 바꿉니다.

```html
<div class="bt-modal__body">
  <section data-bt-modal-step="form">...</section>
  <section data-bt-modal-step="verify">...</section>
</div>
<script>
  myModal.showStep('verify');                          // 마크업 순서로 방향을 정한다 (뒤 → 오른쪽에서)
  myModal.showStep('form', { direction: 'back' });      // 방향을 직접 줄 수도 있다
  myModal.currentStep();                               // 'form'
</script>
```

- 창은 그대로 두고 패널 높이를 이어서 바꾸고(0.2s), 새 단계는 나아가면 오른쪽 · 돌아가면 왼쪽에서 16px 밀려 들어옵니다
- 포커스는 새 단계의 첫 컨트롤로 가고, 돌아가면 그 단계에서 마지막으로 있던 자리로 돌아옵니다
- 닫혀 있거나 닫히는 중 · `prefers-reduced-motion` 이면 바로 바꿉니다 - `onExited` 에서 `showStep('form')` 으로 되돌리면 움직임이 보이지 않습니다

열고 닫을 때 React Modal 과 같은 모션이 돈다 - 딤은 페이드, 패널은 살짝 작아지며(`scale(0.96)`) 위로 사라진다.
닫을 때는 포커스를 바로 돌려주고, 모션이 끝난 뒤 `is-open` 을 떼고 스크롤 잠금을 푼다. 그사이 모달에는
`data-state="closed"` 와 `inert` 가 붙는다. 닫히는 중 `open()` 하면 그 자리에서 되돌아 열리고, `destroy()` 는 기다리지 않고 바로 걷는다.
`prefers-reduced-motion` 에서는 모션 없이 바로 닫힌다.
`.bt-modal` · `.bt-modal__panel` 의 `data-state` 와 `inert` 는 번들이 쓰는 속성이다 - 소비자 마크업에서 따로 쓰지 않는다.

> Escape 는 열린 오버레이들이 **공유하는 스택**이 처리한다 - Modal 위에 `Alert` 를 띄우면 Escape 한 번에
> 최상단(Alert)만 닫히고 Modal 은 남는다. React 쪽 `useOverlayEscape` 와 같은 규약이다. 이전에는 오버레이마다
> 자기 document 리스너를 걸어 둘이 함께 닫혔다. `closeOnEscape: false` 인 Modal 도 스택에는 등록되어
> Escape 를 **소비**한다 - 닫히지는 않지만 아래 오버레이로 내려가지도 않는다.

**서버가 열린 채로 그리기** - 입력 오류로 폼을 다시 그리거나 `?edit=` 로 수정 폼을 바로 열 때는 `is-open` 을 붙여 그리면 된다.
초기화가 그 클래스를 보고 `open()` 과 같은 경로로 연다 - 스크롤 잠금, 본문 첫 칸 포커스, Escape · 바깥 클릭 · 닫기 버튼이 모두 듣는다.
`load` 뒤에 `open()` 을 따로 부르는 우회는 필요 없다.

```html
<!-- Thymeleaf: 검증 오류가 있으면 열린 채로 -->
<div id="edit-modal" class="bt-modal" data-bt-modal
     th:classappend="${#fields.hasErrors('*')} ? 'is-open' : ''">
  ...
</div>
```

열린 채로 그린 모달을 `Bigtablet.Modal(el, { onClose })` 로 다시 만들어도 열린 상태를 이어받는다. 이때 `onOpen` 은 생성 직후(다음 마이크로태스크)에 불려 콜백 안에서 반환값을 쓸 수 있다.

---

### Alert

Alert는 JavaScript로만 사용합니다.

```html
<button class="bt-button bt-button--md bt-button--filled" onclick="showAlert()">
  알림 표시
</button>

<script>
  function showAlert() {
    Bigtablet.Alert({
      title: '알림',
      message: '작업이 완료되었습니다.',
      tone: 'info',  // 'info', 'success', 'warning', 'error'
      confirmLabel: '확인'
    });
  }

  // 확인/취소 Alert
  function showConfirm() {
    Bigtablet.Alert({
      title: '삭제 확인',
      message: '정말 삭제하시겠습니까?',
      tone: 'warning',
      showCancel: true,
      confirmLabel: '삭제',
      cancelLabel: '취소',
      actionsAlign: 'right',  // 'left', 'center', 'right'
      onConfirm: () => {
        console.log('삭제됨');
      },
      onCancel: () => {
        console.log('취소됨');
      }
    });
  }
</script>
```

**옵션:**

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `title` | `string` | - | 제목 |
| `message` | `string` | - | 메시지 |
| `tone` | `string` | `'info'` | `'info'`, `'success'`, `'warning'`, `'error'` |
| `confirmLabel` | `string` | `'확인'` | 확인 버튼 텍스트 |
| `cancelLabel` | `string` | `'취소'` | 취소 버튼 텍스트 |
| `showCancel` | `boolean` | `false` | 취소 버튼 표시 |
| `destructive` | `boolean` | `false` | 확인 버튼을 danger(빨강)로 강조 (React `AlertOptions.destructive` 와 동일) |
| `actionsAlign` | `string` | `'right'` | 버튼 정렬 |
| `closeOnOverlay` | `boolean` | `true` | 오버레이 클릭으로 닫기 허용 (React `AlertOptions.closeOnOverlay` 와 동일) |
| `onConfirm` | `function` | - | 확인 콜백 |
| `onCancel` | `function` | - | 취소 콜백 |

닫을 때 퇴출 모션(페이드아웃 + 아래로)이 끝난 뒤 DOM 에서 걷고 스크롤 잠금을 풉니다. 포커스는 바로 트리거로 돌아갑니다. `prefers-reduced-motion` 에서는 기다리지 않습니다.

열리면 첫 버튼에 포커스가 갑니다 - 취소가 있으면 취소(React Alert 와 같음). `destructive` "삭제?" 에서 Enter 한 번에
지워지지 않습니다. `onConfirm` · `onCancel` 이 예외를 던져도 Alert 는 닫힙니다 (#973).

---

### Toast

짧은 결과를 알리고 저절로 사라지는 알림입니다. React `useToast` 와 같은 모양·동작이며 JavaScript 로만 씁니다 - 마크업은 번들이 만듭니다.

```html
<script>
  Bigtablet.Toast("저장했습니다", "success");
  Bigtablet.Toast("알림 받기를 켜지 못했습니다", "error");

  // 되돌리기 버튼 - 누르면 실행하고 닫힌다
  Bigtablet.Toast("삭제했습니다", "neutral", {
    action: { label: "실행 취소", onClick: () => restore() },
  });

  // 같은 토스트 갱신 - 연달아 불러도 하나만 남고 남은 시간을 다시 센다
  Bigtablet.Toast("설정을 저장했습니다.", "success", { id: "settings-save" });

  // 저절로 닫히지 않는 진행 토스트 - 돌려받은 dismiss 로 닫는다
  const uploading = Bigtablet.Toast("업로드 중…", "info", { duration: Infinity });
  uploading.dismiss();
</script>
```

`Bigtablet.Toast(message, tone, options)` → `{ dismiss }`

| 인자 | Type | Default | Description |
|------|------|---------|-------------|
| `message` | `string` | - | 본문. 텍스트로 넣는다 (HTML 은 해석하지 않음) |
| `tone` | `string` | `'neutral'` | `'success'`, `'error'`, `'warning'`, `'info'`, `'neutral'` |
| `options.id` | `string` | - | 같은 id 의 토스트가 떠 있으면 새로 쌓지 않고 그 자리에서 내용을 바꾸고 남은 시간을 다시 셉니다. 문구는 화면 낭독기에 다시 알립니다 (React `ToastOptions.id` 와 같음). 저장을 연달아 눌러도 토스트가 하나만 남습니다. id 가 없어도 같은 tone · 같은 문구(액션 없는 것끼리)는 하나로 합칩니다 |
| `options.duration` | `number` | `3000` (`error` 는 `6000`) | 자동 닫힘까지 ms. `Infinity` 이거나 0 이하면 시간이 지나도 닫히지 않고 진행 막대도 없습니다. 이때도 닫기 버튼 · `dismiss` · `action` 버튼으로 닫히고, 토스트가 5개를 넘으면 가장 오래된 것부터 닫힙니다 |
| `options.action` | `{ label, onClick }` | - | 메시지 옆 텍스트 버튼. 한 번만 실행되고 토스트를 닫는다 |
| `options.closeLabel` | `string` | `'닫기'` | 닫기 버튼 `aria-label` |
| `options.regionLabel` | `string` | `'알림'` | 토스트 리전(`.bt-toast-container`) 이름. 리전은 토스트가 하나 이상 있을 때만 `role="region"` + `aria-label` 을 달고, 비면 둘 다 뗍니다. 이름은 리전을 처음 만들 때(서버가 그린 리전이면 그 `aria-label`)만 정합니다. 읽어 주기는 리전이 아니라 JS 가 안에 만드는 숨은 `.bt-toast__announcer`(`role="status"` · `role="alert"`) 둘이 맡습니다 |

- 오른쪽 아래에 쌓이고(간격 8px) 최신은 늘 모서리 쪽(맨 아래)에 붙습니다. 최대 5개를 넘으면 반대쪽 끝의 가장 오래된 것이 퇴출 모션으로 나가, 남은 토스트는 움직이지 않습니다. 닫힐 때 자리도 같은 시간 동안 접힙니다. compact(600px 미만)에서는 아래쪽에 가로로 채웁니다
- 하단 고정 UI(쿠키 배너 · 채팅 버튼)와 겹치면 `<html data-bt-toast-placement="top-right">` 로 넓은 화면에서 오른쪽 위에 띄운다 (React `ToastProvider` 의 `placement` 와 같음). CSS 만으로 바뀌어 언제 붙여도 되고, compact 는 그대로다. 예전 값 `bottom-right` 는 이제 기본과 같다
- 쌓인 토스트가 화면 높이를 넘으면 목록 안에서 스크롤된다 (막대는 숨김 - 휠 · 터치 · Tab). 최신 토스트가 화면 밖으로 밀리지 않는다
- 아래 막대가 남은 시간이다. 포인터를 올리거나 키보드 포커스가 안에 있으면 멈춘다 (WCAG 2.2.1)
- `error` 는 `role="alert"`, 나머지는 `role="status"` 로 메시지만 읽힌다
- `prefers-reduced-motion` 에서는 모션만 빠지고 시간은 그대로 간다
- 두 문장 이상이면 문장 사이에서 먼저 줄이 바뀐다 (React Toast `message` 와 같음 - [문장 단위 줄바꿈](#문장-단위-줄바꿈)). Alert `message` 도 같다

---

### InlineAlert

페이지 안에 **계속 남는** 안내·경고 블록입니다. React `InlineAlert` 와 같은 모양이며 스크립트 없이 CSS 만으로 동작합니다.
사라지는 알림은 [Toast](#toast), 확인을 받아야 하면 [Alert](#alert) 를 쓰세요.

```html
<div class="bt-inline-alert bt-inline-alert--warning">
  <span class="bt-inline-alert__icon" aria-hidden="true"></span>   <!-- 비워 두면 톤 아이콘이 그려진다 -->
  <div class="bt-inline-alert__content">
    <div class="bt-inline-alert__title">구독이 7일 뒤 만료됩니다</div>  <!-- 선택 -->
    <div class="bt-inline-alert__message">만료되면 팀원 초대가 막힙니다.</div>
    <div class="bt-inline-alert__action">                              <!-- 선택 -->
      <button type="button" class="bt-button bt-button--sm bt-button--outline">갱신</button>
    </div>
  </div>
</div>

<!-- Thymeleaf: 폼 오류를 서버가 그대로 그린다 -->
<div class="bt-inline-alert bt-inline-alert--error" role="alert" th:if="${#fields.hasGlobalErrors()}">
  <span class="bt-inline-alert__icon" aria-hidden="true"></span>
  <div class="bt-inline-alert__content">
    <div class="bt-inline-alert__message" th:each="err : ${#fields.globalErrors()}" th:text="${err}"></div>
  </div>
</div>
```

| 클래스 | 설명 |
|---|---|
| `--neutral` · `--info` · `--success` · `--warning` · `--error` | 톤 (React `InlineAlertTone` 과 같은 이름). 없으면 `info` |
| `__icon` | 빈 `<span>` - 톤 아이콘(React 와 같은 lucide)을 CSS 가 그린다. 아이콘이 필요 없으면 빼면 된다 |
| `__title` · `__message` · `__action` | 굵은 제목 · 본문 · 버튼/링크 줄 (`__content` 안) |

- `role` 은 상황에 맞게 소비자가 준다 - 처음부터 있는 안내는 주지 않는다(스크린리더가 끼어들면 소음). 나중에 나타나는 정보·성공은 `role="status"`, 즉시 알아야 하는 오류만 `role="alert"`
- 나타날 때(서버가 처음부터 그린 경우 포함 · 스크립트가 `hidden` 을 풀 때) 짧은 진입 모션(0.2s, 4px)이 돈다 - React 와 같다. `prefers-reduced-motion` 에서는 없음
- 닫기 버튼은 없다 - 닫아야 하는 안내는 React `onDismiss` 처럼 소비자 스크립트로 요소를 숨긴다

---

### Badge

상태·분류를 보여 주는 작은 라벨입니다 (사용 중 · 정지 · 만료 등). React `Badge` 의 label 모양과 같으며 CSS 만으로 동작합니다.

```html
<span class="bt-badge bt-badge--success bt-badge--soft">사용 중</span>
<span class="bt-badge bt-badge--warning bt-badge--soft">만료 임박</span>
<span class="bt-badge bt-badge--neutral">정지</span>
<span class="bt-badge">New</span>  <!-- 기본 accent · solid -->
```

| 클래스 | 설명 |
|---|---|
| `--accent`(기본) · `--neutral` · `--info` · `--success` · `--warning` · `--error` | 톤 (React `BadgeTone` 과 같은 이름) |
| `--soft` | 옅은 배경 + 진한 글자 (React `appearance="soft"`). 없으면 solid(진한 배경 + 흰/검 글자) |

- 목록의 상태 표시처럼 여러 개가 나란히 있으면 `--soft` 가 차분하다. 눈에 띄어야 하는 하나만 solid
- `neutral` 은 solid · soft 가 같다 (React 와 같음)
- 크기(`sm`/`lg`)와 모양(dot · count)은 아직 없다 - React 기본값(md · label)과 같은 하나

---

### Table

서버가 그린 `<table>` 에 클래스만 붙입니다. React `Table` 과 같은 모양이며 CSS 만으로 동작합니다 (정렬 버튼 · 행 선택 · 행 클릭 키보드는 React 에만 있습니다).

```html
<!-- 넘칠 수 있는 표(minWidth · 칸이 많음)는 키보드로 가로 스크롤할 수 있게 tabindex + 이름을 준다 -->
<section class="bt-table-wrap" tabindex="0" aria-label="접속 기록">
  <!-- --cards 를 쓰면 role 을 명시한다 (아래 표 참고). 보통 표에는 필요 없다 -->
  <table class="bt-table bt-table--fixed bt-table--cards" role="table" style="--bt-table-min-width: 60rem">
    <colgroup>
      <col style="width: 12rem"><col style="width: 10rem"><col>   <!-- 너비 없는 열이 남는 폭을 가져간다 -->
    </colgroup>
    <thead role="rowgroup">
      <tr role="row">
        <th scope="col" role="columnheader">시각</th><th scope="col" role="columnheader">사람</th><th scope="col" role="columnheader">내용</th>
      </tr>
    </thead>
    <tbody role="rowgroup">
      <tr role="row" th:each="log : ${logs}">
        <td role="cell" class="bt-table__truncate" data-label="시각" th:text="${log.time}" th:title="${log.time}"></td>
        <td role="cell" class="bt-table__truncate" data-label="사람" th:text="${log.person}" th:title="${log.person}"></td>
        <td role="cell" data-label="내용" th:text="${log.detail}"></td>
      </tr>
    </tbody>
  </table>
</section>
```

| 클래스 | 설명 |
|---|---|
| `.bt-table-wrap` | 가로 스크롤 상자 (테두리 · 둥근 모서리). `--sticky-header` 면 머리가 붙는다 - 감싼 요소에 확정된 높이가 있어야 한다 (React `stickyHeader` 와 같음). `--borderless` 면 테두리 · 모서리를 뺀다 - 카드 안에 넣을 때 (React `bordered={false}`) |
| `.bt-table` | 머리 · 칸 여백, 구분선, 14px, 행 hover. `--sm` · `--lg` 는 React `size` |
| `--fixed` | 열 너비 고정 (React `layout="fixed"`). 너비는 `<colgroup>` 으로 준다 - 쪽을 넘기거나 칸 글자가 바뀌어도 열 위치가 같다. 최소 폭은 `--bt-table-min-width` |
| `td.bt-table__truncate` | 한 줄 칸 - 넘치면 말줄임. 전체 값은 `title` 로 단다 (React `truncate`) |
| `--cards` | 좁은 화면(600px 미만)에서 행을 카드로 쌓는다 (React `cards`). 칸 머리는 화면 읽기용으로 남고, 칸의 `data-label` 이 라벨로 보인다. 표 요소를 `display: block` 으로 바꾸는데 Safari(VoiceOver)가 그러면 표 의미를 버리므로 **`table`·`thead`/`tbody`·`tr`·`th`·`td` 에 `role="table"`·`"rowgroup"`·`"row"`·`"columnheader"`·`"cell"` 을 단다** (React 는 `cards` 일 때 자동) |
| `tr.is-selected` · `.bt-table__empty` | 선택된 행 강조 · 빈 목록 문구 (표 아래 `<div>`) |

**`--fixed` 를 쓰는 표** - 쪽으로 넘기는 기록 표만이 아닙니다. 행마다 길이가 달라지는 값(상태 배지 "사용 중" ↔ "사용 중지", 바뀌는 버튼 글자 "사용 중지" ↔ "다시 사용", 연결 상태 문구)이 있는 표도 `--fixed` 로 둡니다. 기본(자동 너비) 표는 그 칸 글자가 바뀔 때마다 열이 넓어지거나 좁아져 다른 열이 통째로 밀립니다.

너비는 이렇게 정합니다 - 바뀌는 칸은 가장 긴 값 기준으로 재고, 이름처럼 길이를 모르는 열 하나는 너비 없이 두어 남는 폭을 가져가게 합니다. 그 열에는 `bt-table__truncate` 와 `title` 을 답니다.

- 상자가 가로로 넘칠 수 있으면(`--bt-table-min-width` · 칸이 많은 표) `tabindex="0"` 과 `aria-label` 을 준다 - 키보드 사용자가 상자에 포커스를 두고 ←→ 로 가려진 열을 본다. CSS 는 넘침을 알 수 없어 React 처럼 자동으로 달지 못한다 (axe `scrollable-region-focusable`)
- 칸은 세로 가운데 맞춤이라 행 안의 `bt-button--sm` 이 글자 줄보다 높아도 글씨가 처지지 않는다 - 따로 당길 필요 없다
- 칸 머리 안의 `bt-sr-only` 는 상자 기준으로 숨는다 (`.bt-table-wrap` 이 `position: relative`) - 페이지 폭을 넓히지 않는다

---

### CopyButton

값을 클립보드에 복사하는 버튼입니다. React `CopyButton` 과 같은 동작이며, `data-bt-copy` 를 단 버튼은 자동으로 초기화됩니다.

```html
<!-- 기본 - 누르면 값을 복사하고 2초간 "복사됨" 으로 바뀐다 -->
<button class="bt-button bt-button--sm bt-button--outline" data-bt-copy="10.8.0.2/32" th:attr="data-bt-copy=${peer.address}">복사</button>

<!-- 아이콘과 함께 - 바뀌는 문구만 data-copy-label 로 감싼다 -->
<button class="bt-button bt-button--sm bt-button--outline" data-bt-copy="https://example.com/invite/abc">
  <svg aria-hidden="true" ...></svg><span data-copy-label>링크 복사</span>
</button>

<script>
  // 직접 만들기 - 누를 때 계산하는 값 · 결과 콜백 (React 와 같은 이름)
  Bigtablet.CopyButton('#copy-key', {
    text: () => document.querySelector('#api-key').value,
    label: 'API 키 복사',
    copiedLabel: '복사됨',
    failedLabel: '복사하지 못했습니다',
    resetAfter: 2000,
    onCopy: () => Bigtablet.Toast('복사했습니다', 'success'),
    onError: () => Bigtablet.Toast('복사하지 못했습니다. 직접 선택해 복사해 주세요', 'error'),
  });
</script>
```

| 옵션 (`data-*`) | 기본값 | 설명 |
|---|---|---|
| `text` (`data-bt-copy`) | - | 복사할 값. 함수면 누를 때 계산한다 (throw 하면 실패로 처리) |
| `label` (`data-label`) | 버튼의 지금 글자 | 버튼 이름 · 문구. 이름(`aria-label`)은 "복사됨" 으로 바뀌지 않는다 |
| `ariaLabel` (`data-aria-label`) | `label` | 이름만 따로 - 표처럼 여러 개면 `data-aria-label="192.168.10.1 주소 복사"` + 보이는 "복사". 보이는 문구를 이름 안에 넣는다 (WCAG 2.5.3). 버튼에 직접 쓴 `aria-label` 속성은 읽지 않고 덮는다 - 이 옵션을 쓴다 |
| `copiedLabel` (`data-copied-label`) | `복사됨` | 복사 직후 문구 |
| `failedLabel` (`data-failed-label`) | `복사하지 못했습니다` | 실패 시 스크린리더에 알리는 문구 |
| `resetAfter` | `2000` | 문구를 되돌리기까지(ms). `0` 이면 되돌리지 않는다 |
| `onCopy` · `onError` | - | 성공(값) · 실패(오류) - Toast 를 띄우려면 여기서 |

- 복사되면 `data-state="copied"` 로 체크 아이콘 · 성공 색, 실패하면 `data-state="failed"` 로 X 아이콘 · 오류 색이 됩니다 (평소는 `"idle"`). 평소에는 복사 아이콘을 두고(React 와 같음), 버튼 바로 안에 직접 넣은 svg 가 있으면 평소엔 그것을 쓰고 결과 동안만 숨깁니다. 단추 폭은 두 문구 중 긴 쪽으로 고정됩니다
- 결과는 버튼 옆에 넣는 숨은 `role="status"` 로 알린다 (보이는 문구만 바뀌고 이름은 그대로 - 포커스 중 두 번 읽지 않게)
- Clipboard API 가 없거나 거부되는 환경(HTTP 사내망 · 인앱 브라우저)에서는 `execCommand("copy")` 로 대신 복사하고, 사용자가 잡아 둔 선택 영역과 포커스를 되돌린다. 그것도 막히면 `onError` - 값을 옆에 보이게 두면 사용자가 직접 복사할 수 있다
- 연타하면 마지막 복사만 반영한다. `copyButton.destroy()` 로 리스너와 status 를 걷는다

---

### Card

```html
<!-- 기본 - title / body / footer 3단 구성 (React Card 의 heading / children / footer 와 동일) -->
<div class="bt-card bt-card--bordered bt-card--p-md">
  <h3 class="bt-card__title">카드 제목</h3>
  <div class="bt-card__body">
    <p>카드 내용입니다.</p>
  </div>
  <div class="bt-card__footer">
    <button class="bt-button bt-button--sm bt-button--text">취소</button>
    <button class="bt-button bt-button--sm bt-button--filled">저장</button>
  </div>
</div>

<!-- Footer 정렬 (React footerAlign prop 과 동일, 기본 end) -->
<div class="bt-card__footer bt-card__footer--start">...</div>
<div class="bt-card__footer bt-card__footer--between">...</div>
<div class="bt-card__footer bt-card__footer--end">...</div>

<!-- Shadow (React Card shadow prop 과 동일) -->
<div class="bt-card bt-card--shadow-none bt-card--p-md">내용</div>
<div class="bt-card bt-card--shadow-sm bt-card--p-md">내용</div>
<div class="bt-card bt-card--shadow-md bt-card--p-md">내용</div>
<div class="bt-card bt-card--shadow-lg bt-card--p-md">내용</div>

<!-- Padding (React Card padding prop 과 동일) -->
<div class="bt-card bt-card--bordered bt-card--p-none">No padding</div>
<div class="bt-card bt-card--bordered bt-card--p-sm">Small padding</div>
<div class="bt-card bt-card--bordered bt-card--p-md">Medium padding</div>
<div class="bt-card bt-card--bordered bt-card--p-lg">Large padding</div>

<!-- Variant (React Card variant prop 과 동일) -->
<div class="bt-card bt-card--accent bt-card--p-md">Accent</div>
<div class="bt-card bt-card--outline bt-card--p-md">Outline (shadow 무시)</div>
<div class="bt-card bt-card--glass bt-card--p-md">Glass (컬러/이미지 배경 위에서)</div>

<!-- interactive - hover 시 살짝 떠오름 (React interactive prop) -->
<div class="bt-card bt-card--interactive bt-card--p-md">클릭 가능한 카드</div>
```

**클래스 조합:**
- `.bt-card` (필수) - 기본값은 React 와 동일하게 `shadow=sm` / `padding=md`
- `.bt-card--shadow-{none|sm|md|lg}` (선택)
- `.bt-card--p-{none|sm|md|lg}` (선택)
- `.bt-card--bordered` (선택)
- `.bt-card--{accent|outline|glass}` (선택) - variant. 미지정 시 `default`
- `.bt-card--interactive` (선택)

**내부 요소:**
- `.bt-card__title` - 제목. React `headingAs`(기본 `h3`)와 맞춰 **`<h2>`~`<h6>` 시맨틱 헤딩**을 쓰세요
  (`<div>` 로 쓰면 스크린리더 문서 개요에서 빠집니다)
- `.bt-card__body` - 본문 영역
- `.bt-card__footer` - 하단 액션 영역. 위에 구분선(`border-top`)이 붙고,
  `--start` / `--between` / `--end`(기본) 로 정렬을 바꿉니다.
  `--accent` / `--glass` 카드에서는 구분선이 반투명 흰색으로 자동 전환됩니다 (React 와 동일)

> `.bt-card` 는 클래스를 하나도 더 붙이지 않아도 React `<Card>` 기본값과 같은
> 그림자(sm)·여백(md)을 갖습니다. 없애려면 `--shadow-none` / `--p-none` 을 명시하세요.

---

### Skeleton

내용을 불러오는 동안 자리를 잡아 두는 회색 블록입니다. React `<Skeleton variant radius>` 와 같은 값이고 CSS 만 씁니다.

```html
<div aria-busy="true">
  <div class="bt-skeleton bt-skeleton--title" style="width: 40%" aria-hidden="true"></div>
  <div class="bt-skeleton bt-skeleton--text" aria-hidden="true"></div>
  <p class="value"><span class="bt-skeleton bt-skeleton--line" style="width: 160px" aria-hidden="true"></span></p>
  <div class="bt-skeleton bt-skeleton--avatar" aria-hidden="true"></div>
  <div class="bt-skeleton bt-skeleton--rect bt-skeleton--radius-lg" aria-hidden="true"></div>
</div>
```

- 모양: `--text`(기본) · `--line` · `--title` · `--avatar` · `--rect`. 크기는 `style` 의 `width` · `height` 로 덮어씁니다
- `--line` 은 둘러싼 글자의 줄 높이 · 기준선을 그대로 가진 한 줄 자리입니다. 값이 들어올 글자 상자 안에 두면 도착해도 아래가 밀리지 않습니다 - `--text` 는 12px 막대뿐입니다
- 모서리: `--radius-sm/md/lg/full`
- 블록마다 `aria-hidden="true"` 를 달고, 기다리는 영역에 `aria-busy="true"` 를 답니다 - React 는 `aria-hidden` 을 자동으로 답니다

### Spinner

React `<Spinner size>` 가 px 숫자를 그대로 받는 것과 맞춰, 크기는 size enum 클래스가 아니라
`--bt-spinner-size` CSS 커스텀 프로퍼티로 지정합니다. 기본값은 React 와 같은 **24px** 입니다.

```html
<!-- 기본 24px -->
<span class="bt-spinner" role="status" aria-label="로딩 중"></span>

<!-- 임의 크기 -->
<span class="bt-spinner" style="--bt-spinner-size: 16px" role="status" aria-label="로딩 중"></span>
<span class="bt-spinner" style="--bt-spinner-size: 32px" role="status" aria-label="로딩 중"></span>
<span class="bt-spinner" style="--bt-spinner-size: 48px" role="status" aria-label="로딩 중"></span>
```

> `role="status"` + `aria-label` 을 직접 붙이세요 - React `<Spinner>` 는 이 둘을 자동으로
> 렌더링하지만 Vanilla 는 CSS 만 제공하므로 마크업에서 지정해야 스크린리더에 로딩 상태가 전달됩니다.
>
> **회전 모양은 React 와 다릅니다 (의도된 차이, 통일 계획 없음).**
> React `<Spinner>` 는 12개 bar 가 순차적으로 페이드하는 iOS 스타일이고, Vanilla 는 단일 border ring 입니다.
> React 는 컴포넌트가 12개 `<span>` 을 직접 렌더링하지만, Vanilla 는 Thymeleaf/JSP 같은
> 서버 템플릿에서 **빈 요소 하나(`<span class="bt-spinner">`)만 찍으면 되는 마크업 단순성**을
> 우선했습니다. 12개 bar 를 CSS 만으로(추가 DOM 없이) 만들 수 없으므로 형태를 맞추려면
> 템플릿마다 12개 자식을 반복해야 하고, 그 비용이 시각적 일치보다 크다고 판단했습니다.
>
> **reduced motion 대응도 이 형태 차이 때문에 갈립니다 (역시 의도된 차이).**
> React 는 `prefers-reduced-motion: reduce` 에서 애니메이션을 완전히 정지시킵니다
> (`animation: none; opacity: .5`) - 12개 spoke 는 멈춰 있어도 "로딩 위젯"으로 읽히기 때문입니다.
> Vanilla 의 단일 ring 은 멈추면 그냥 원 하나라 상태 정보가 사라지므로, 정지 대신
> 회전을 크게 늦춥니다(0.8s → 2.4s). 둘 다 "모션은 줄이되 로딩 상태는 유지"라는 같은 원칙의
> 서로 다른 구현입니다.

---

### Pagination

```html
<nav class="bt-pagination" data-bt-pagination data-page="1" data-total-pages="10">
  <!-- JS가 자동으로 렌더링 -->
</nav>
```

**링크로 넘기기 (서버 렌더 화면):** `data-href` 에 주소 틀을 주면 번호·이전·다음을 `<a href>` 로 그린다.
`{page}` 만 쪽 번호로 바뀌고, 첫 쪽의 이전·마지막 쪽의 다음은 눌리지 않는 버튼으로 남는다.
링크 모드에서는 브라우저가 이동하므로 `onPageChange` 는 부르지 않는다.
Thymeleaf `@{...}` 처럼 `{page}` 가 `%7Bpage%7D` 로 인코딩돼 들어와도 치환한다.
`http(s)` 가 아닌 틀(`javascript:` 등)은 무시하고 버튼 모드로 그린다.

```html
<!-- Thymeleaf 예 -->
<nav class="bt-pagination" data-bt-pagination
     th:attr="data-page=${page}, data-total-pages=${totalPages}"
     th:data-href="@{/logs(from=${from}, page='{page}')}">
</nav>

<!-- 렌더 결과의 href 예: /logs?from=2026-10-01&page=3 -->
<nav class="bt-pagination" data-bt-pagination data-page="3" data-total-pages="12"
     data-href="/logs?from=2026-10-01&amp;page={page}"></nav>
```

수동 초기화에서는 `href` 옵션으로 같은 틀을 넘긴다: `Bigtablet.Pagination(el, { page, totalPages, href: '/logs?page={page}' })`.

**쪽 번호로 바로 가기:** `data-page-jump`(수동 초기화는 `showPageJump: true`)를 주면 현재 쪽 칸이 테두리 있는
입력칸이 된다 (React `showPageJump` 와 같음). 번호를 적고 Enter 로 이동하고, 범위 밖 값이나
숫자가 아닌 값은 이동하지 않고 오류로 표시하며 칸 아래에 `"1–{total} 사이 숫자를 적어 주세요"` 를 띄운다. Esc 나 포커스를 잃으면 현재 쪽으로 되돌린다. 링크 모드(`data-href`)면 `{page}` 를 적은
번호로 바꾼 주소로 이동하고, 아니면 `onPageChange` 를 부른다. 입력칸 이름은 `data-page-jump-label`
(기본 `"현재 {page}쪽 - 이동할 쪽 번호 (1–{total})"` - `{page}` 는 현재 쪽, `{total}` 은 마지막 쪽).

```html
<nav class="bt-pagination" data-bt-pagination data-page="3" data-total-pages="3650"
     data-href="/logs?page={page}" data-page-jump></nav>
```

**칸 수:** 쪽이 많으면 넓은 폭에서는 `2 * sibling + 5` 칸(기본 9), 좁은 폭(600px 미만)에서는
`1 · … · 현재 · … · 끝` 다섯 칸입니다 - 9칸은 375px 화면에서 넘칩니다 (React Pagination 과 같음). 넓은 폭의 칸 수는
`data-sibling`(수동 초기화는 `sibling`)으로 바꿉니다. 두 폭의 칸을 함께 그리고 CSS 가 한쪽만 숨겨, 창 크기를 바꿔도 다시 그리지 않습니다.

```html
<nav class="bt-pagination" data-bt-pagination data-page="8" data-total-pages="16" data-sibling="1"></nav>
```

**이름:** `<nav>` 에 `aria-label` 이 없으면 `"페이지 이동"` 을 단다 (`data-nav-label` / `navLabel` 로 변경).
이전·다음 버튼 이름 기본값은 React `ko` 카탈로그와 같은 `"이전 페이지"` · `"다음 페이지"` 다.
다른 언어 화면이면 `data-prev-label` · `data-next-label` (수동 초기화는 `prevLabel` · `nextLabel` 옵션, React props 와 같은 이름)로 바꾼다.

```html
<nav class="bt-pagination" data-bt-pagination data-page="1" data-total-pages="10"
     data-prev-label="Previous page" data-next-label="Next page"></nav>
```

**JavaScript 연동:**

```html
<script>
  // 수동 초기화 대상에는 `data-bt-pagination` 을 붙이지 않아도 된다 - 붙여도 손으로 만든 인스턴스가
  // 이기고(자동 초기화가 건너뛰거나 교체된다) onPageChange 가 사라지지 않는다 (#976).
  const pagination = Bigtablet.Pagination('#article-pagination', {
    page: 1,
    totalPages: 20,
    sibling: 2,      // 넓은 폭에서 현재 쪽 양옆에 보일 번호 수 (기본 2, data-sibling). 좁은 폭은 늘 0
    onPageChange: (page) => {
      console.log('Page:', page);
      // 데이터 로드 등
    }
  });

  // API
  pagination.getPage();       // 현재 페이지
  pagination.setPage(5);      // 페이지 이동
  pagination.setTotalPages(30); // 총 페이지 수 변경 (현재 쪽은 범위 안으로 보정)
  pagination.destroy();       // 그린 버튼과 리스너 제거
</script>
```

---

### DatePicker

```html
<div class="bt-date-picker">
  <span class="bt-date-picker__label" id="birth-label">
    생년월일
    <span class="bt-date-picker__label-required">*</span>
  </span>
  <div class="bt-date-picker__fields" role="group" aria-labelledby="birth-label">
    <select class="bt-date-picker__select" name="year" aria-label="연도">
      <option value="">연도</option>
      <option value="2024">2024</option>
      <option value="2023">2023</option>
      <option value="2022">2022</option>
      <!-- ... -->
    </select>
    <select class="bt-date-picker__select" name="month" aria-label="월">
      <option value="">월</option>
      <option value="1">1월</option>
      <option value="2">2월</option>
      <!-- ... -->
      <option value="12">12월</option>
    </select>
    <select class="bt-date-picker__select" name="day" aria-label="일">
      <option value="">일</option>
      <option value="1">1일</option>
      <option value="2">2일</option>
      <!-- ... -->
      <option value="31">31일</option>
    </select>
  </div>
</div>

<!-- 전체 너비 -->
<div class="bt-date-picker bt-date-picker--full-width">
  ...
</div>
```

#### 한 줄에 둘 때 (조회 조건)

폼 칸(Dropdown · TextField · DatePicker)과 Button 은 React 와 같은 높이 단계를 쓴다 - 칸 `sm` · `md` 40px,
`lg` 48px(좁은 화면은 한 단계 위), 모서리 12px, 라벨 → 칸 6px. 아래 맞춤(`align-items: flex-end`)으로
나란히 두면 라벨 · 칸 윗선이 맞는다. 버튼은 칸과 같은 높이의 크기를 고른다 - 칸 `sm` · `md` 옆에는
`bt-button--md`(40px), 칸 `lg` 옆에는 `bt-button--lg`(48px). `bt-button--sm` 은 32px 이라 칸보다 낮다.

```html
<div style="display: flex; align-items: flex-end; gap: 8px">
  <div class="bt-dropdown" data-bt-dropdown>...<button class="bt-dropdown__control bt-dropdown__control--outline bt-dropdown__control--md">...</button>...</div>
  <div class="bt-text-field">...<input class="bt-text-field__input bt-text-field__input--outline bt-text-field__input--md">...</div>
  <div class="bt-date-picker" data-bt-date-picker data-size="md">...</div>
  <button class="bt-button bt-button--md bt-button--filled">조회</button>
</div>
```

#### 달력형 · 시각 선택

React `DatePicker variant="calendar"` · `TimePicker` 에 대응한다. 칸을 누르면 월 달력 팝오버가 열리고, 고른 값은 숨은
`<input>` 으로 폼에 실린다. `data-time` 을 주면 달력 아래 시 · 분 칸이 붙고 값이 `datetime-local` 과 같은
`YYYY-MM-DDTHH:mm` 이 된다 - `<input type="datetime-local">` 을 바꿔 끼워도 서버는 그대로다.

```html
<!-- 시작 ~ 종료 - 칸 두 개. 종료는 data-min-from 으로 시작보다 앞을 막는다 -->
<div class="bt-date-picker" id="from" data-bt-date-picker data-name="from" data-time data-minute-step="1">
  <span class="bt-date-picker__label">시작 시각</span>
</div>
<div class="bt-date-picker" data-bt-date-picker data-name="to" data-time data-minute-step="1" data-min-from="#from">
  <span class="bt-date-picker__label">종료 시각</span>
</div>
<!-- 폼을 보내면 from=2026-10-01T14:00&to=2026-10-02T09:00 -->
```

옵션 이름은 React prop 과 같다 - JS 로 줄 때는 camelCase, 마크업은 `data-` + kebab-case.

| 옵션 (data-*) | React 대응 | 기본값 | 설명 |
|---------------|-----------|--------|------|
| `name` (`data-name`) | - | - | 숨은 input 이름. 서버가 `<input type="hidden">` 을 미리 그려 두면 그것을 쓴다 |
| `defaultValue` (`data-value`) | `DateCalendar defaultValue` | 숨은 input 값 | 처음 값 `YYYY-MM-DD` · `YYYY-MM-DDTHH:mm` |
| `time` (`data-time`) | `TimePicker` | `false` | 시 · 분까지 고른다 |
| `minuteStep` (`data-minute-step`) | `TimePicker minuteStep` | `5` | 분 간격. 60 의 약수 |
| `min` · `max` (`data-min` · `data-max`) | `DatePicker` · `DateCalendar` · `TimePicker` 의 `min` · `max` | - | 고를 수 있는 범위. `"today"` 는 기기의 오늘(`today` 옵션을 주면 그 날). 시각까지 주면 그날의 시 · 분도 막는다 |
| `isDateDisabled` | `isDateDisabled` | - | 날마다 막는다 - `"YYYY-MM-DD"` 를 받아 true 면 고를 수 없다. 함수라 JS 옵션으로만 준다 |
| `minFrom` · `maxFrom` (`data-min-from` · `data-max-from`) | - | - | 다른 DatePicker(셀렉터 · 요소)의 값을 최소 · 최대로 따른다. 그 값이 바뀌면 범위 밖 값은 경계로 맞춘다 |
| `today` (`data-today`) | `DateCalendar today` | 기기의 오늘 | 서버 기준 날짜를 쓸 때 |
| `weekStartsOn` (`data-week-starts-on`) | `DateCalendar weekStartsOn` | `0` (일) | 주의 첫 요일 |
| `placeholder` (`data-placeholder`) | `placeholder` | "날짜 선택" / "날짜와 시각 선택" | 값이 없을 때 칸 문구 |
| `disabled` (`data-disabled`) | `disabled` | `false` | 비활성 |
| `clearable` (`data-clearable`) | `clearable` | `false` | 값이 있으면 칸 오른쪽에 지우기(×). 누르거나 칸에서 Delete · Backspace 면 값을 비운다(`onValueChange(null)`, 숨은 input `""`). 팝오버는 열지 않는다. `minFrom` 으로 이 칸을 따르는 칸은 제한이 풀린다. 필수 칸에는 두지 않는다 |
| `clearLabel` (`data-clear-label`) | `clearLabel` | "날짜 지우기" | 지우기 버튼 이름 (로케일 `datePicker.clear`) |
| `size` (`data-size`) | `size` | `md` | 칸 크기 `sm` · `md` · `lg` - Dropdown · TextField 칸과 같은 높이 (`bt-date-picker--{size}` 클래스를 직접 써도 된다) |
| `prevMonthLabel` · `nextMonthLabel` · `hourLabel` · `minuteLabel` · `doneLabel` · `todayLabel` · `dialogLabel` | 같은 이름 (`todayLabel` 은 Vanilla 만) | 로케일 카탈로그 | 버튼 · 칸 이름 |
| `onValueChange` | `onValueChange` | - | 값이 바뀔 때 `(value \| null)` |

```javascript
const to = Bigtablet.DatePicker('#to', { time: true, minFrom: '#from', onValueChange: (v) => {} });
to.getValue();                  // "2026-10-02T09:00" | null
to.setValue('2026-10-03T10:00'); // 범위 밖이면 경계로 맞춘다, null 이면 비운다
to.setMin('2026-10-01');  to.setMax(null);
to.open();  to.close();  to.setDisabled(true);  to.destroy();
```

- 값이 바뀌면 바뀐 숨은 input 이 `change`(bubbles)를 낸다(범위면 시작 · 종료 중 바뀐 쪽만, `minFrom` 으로 따르는 칸이 다시 맞춘 뒤) - 폼 단위 리스너로 자동 조회 · 바뀜 표시를 걸 수 있다. `form.reset()` 은 처음 값으로 되돌린다 (#974)
- 팝오버는 `position: fixed` 라 Modal · 표 상자 같은 `overflow: hidden` 조상에 잘리지 않는다. 스크롤 · 리사이즈를 따라가고, 위아래 어느 쪽에도 다 안 들어가면 화면 안으로 민다 (#974)
- 키보드는 React DateCalendar 와 같다 - ←→ 하루, ↑↓ 한 주, Home/End 주의 처음 · 끝, PageUp/PageDown 한 달(Shift 면 한 해), Enter/Space 선택, Escape 닫기
- 달력 제목("2026년 11월")을 누르면 월 보기, 월 보기 제목을 누르면 연 보기(12년)다. 고르면 한 단계씩 내려온다. 월 · 연 보기에서는 ←→ 한 칸, ↑↓ 한 줄, PageUp/PageDown 한 쪽(한 해 · 12년)
- 날짜만 고르면 누르는 즉시 닫힌다. 시각을 켜면 열린 채로 남아 시 · 분을 고르고(키보드로 고르면 시 칸으로 포커스가 간다), 완료 · Escape · 바깥 클릭으로 닫는다
- 아래 줄의 "오늘" 은 어느 달 · 보기에 있든 오늘을 고른다 (시각은 그대로). 오늘이 범위 밖이면 그 근처 달로 옮기기만 한다
- 시각은 날짜보다 먼저 골라도 된다 - 들고 있다가 날짜(또는 "오늘")를 고르는 순간 합친다
- 아래 공간이 모자라면 위로, 오른쪽이 넘치면 칸의 오른쪽 끝에 맞춰 연다

#### 범위형 (#951)

React `DateRangePicker` 대응 - 칸 하나 + 달력 하나에서 시작 · 종료를 차례로 고른다. 사이 날은 띠로 칠하고,
시작만 고른 동안 마우스가 가리키는 날까지 미리 보인다. 시각을 켜면 시작일 · 종료일 시각 줄이 두 개 생긴다.

```html
<div class="bt-date-picker" data-bt-date-picker data-range
     data-start-name="from" data-end-name="to" data-time data-minute-step="10">
  <span class="bt-date-picker__label">조회 기간</span>
</div>
<!-- from=2026-10-01T09:00&to=2026-10-02T18:00 - 칸 두 개 방식과 같은 값 형식 -->
```

| 옵션 (data-*) | 설명 |
|---------------|------|
| `range` (`data-range`) | 범위형으로 그린다. `Bigtablet.DateRangePicker(el, options)` 는 `range: true` 와 같다 |
| `startName` · `endName` (`data-start-name` · `data-end-name`) | 시작 · 종료 숨은 input 이름. 서버가 같은 이름으로 그려 둔 input 은 재사용한다 |
| `defaultValue` (`data-start` · `data-end`) | 처음 값 `{ start, end }` |

나머지 옵션(`time` · `minuteStep` · `min` · `max` · `today` …)은 한 칸과 같다. 값은 `{ start, end }` 다 -
`getValue()` · `setValue({ start, end })` · `onValueChange({ start, end })`. `clearable` 이면 시작 · 종료를 함께 비운다.

- 첫 클릭은 시작, 두 번째는 종료다. 종료가 이미 있거나 시작보다 앞을 누르면 새 시작이 된다. 날짜만 고르면 종료를 고르는 순간 닫힌다
- **시작을 종료 뒤로 옮기면 종료를 비운다** (React `DateRangePicker` 와 같은 규칙) - 시작으로 맞춰 버리면 고르지 않은 날짜가 조회 · 저장된다. 같은 날의 더 이른 종료 시각만 시작 시각으로 올린다
- 종료 시각의 처음 값은 그날 끝(분 간격 마지막)이다 - 하루 단위 조회가 그날 전체를 덮는다. 종료 시각을 먼저 골라 두었으면 그 시각
- 날짜 없이 시각만 고르고 **완료**를 누르면 오늘 날짜로 채운다 (한 칸도 같다, #971). 종료 시각을 안 골랐으면 그날 끝. 오늘이 `min` · `max` 밖이면 채우지 않는다

---

### FileInput

```html
<div class="bt-file-input">
  <input type="file" class="bt-file-input__control" id="file-upload" accept="image/*">
  <label class="bt-file-input__label" for="file-upload">파일 선택</label>
</div>

<!-- 여러 파일 -->
<div class="bt-file-input">
  <input type="file" class="bt-file-input__control" id="files-upload" multiple>
  <label class="bt-file-input__label" for="files-upload">파일 선택</label>
</div>

<!-- 비활성화 -->
<div class="bt-file-input bt-file-input--disabled">
  <input type="file" class="bt-file-input__control" id="file-disabled" disabled>
  <label class="bt-file-input__label" for="file-disabled">파일 선택</label>
</div>
```

---

### AppShell · Sidebar

React `AppShell` · `Sidebar` 와 같은 모양의 관리자 화면 틀이다. 마크업은 서버가 그리고 클래스만 붙인다. 고정 헤더 높이(`AppShell()`, 헤더가 있으면 자동)와 사이드바 접기(`Sidebar()` · `data-bt-sidebar`)만 스크립트가 맡는다.

```html
<div class="bt-app-shell">
  <a class="bt-skip-link" href="#main">본문으로 건너뛰기</a>
  <aside class="bt-sidebar">
    <div class="bt-sidebar__brand"><img src="/logo.svg" alt="Bigtablet" height="24"></div>
    <nav class="bt-sidebar__nav" aria-label="사이드 메뉴">  <!-- CSS 만 쓰면 이름을 직접 준다. Sidebar() 로 초기화하면 비어 있을 때 "사이드 메뉴" 를 채운다 -->
      <div class="bt-sidebar__section">
        <div class="bt-sidebar__section-label">관리</div>
        <a class="bt-sidebar__item" href="/" aria-current="page">
          <span class="bt-sidebar__item-icon"><svg …></svg></span>
          <span class="bt-sidebar__item-label">대시보드</span>
        </a>
        <a class="bt-sidebar__item" href="/logs">
          <span class="bt-sidebar__item-icon"><svg …></svg></span>
          <span class="bt-sidebar__item-label">접속 기록</span>
        </a>
      </div>
      <div class="bt-sidebar__section">…</div>  <!-- 구역 사이에 구분선 -->
    </nav>
    <div class="bt-sidebar__footer">…</div>
  </aside>
  <main class="bt-app-shell__main" id="main" tabindex="-1">…</main>
</div>
```

| 클래스 | 설명 |
|--------|------|
| `.bt-app-shell` | 사이드바 열 + 본문 열 grid. 문서가 스크롤하고 사이드바는 `sticky` 다. 본문 열은 `minmax(0, 1fr)` 라 넓은 표가 열을 늘리지 않는다 |
| `.bt-app-shell__main` | 본문 (여백 32px, 600px 아래 16px). `--flush` 면 여백 없음 (React `padded={false}`) |
| `.bt-sidebar` | 좌측 메뉴. 너비는 `--bt-sidebar-width` (기본 240px) |
| `__brand` · `__nav` · `__footer` | 로고 줄 · 메뉴 목록(넘치면 스크롤) · 아래 고정 영역 |
| `__section` · `__section-label` | 구역 묶음 · 구역 제목. 구역이 이어지면 사이에 구분선 |
| `__item` · `__item-icon` · `__item-label` | 메뉴 항목. `<a>` · `<button>` 모두 된다 |

- **현재 메뉴**는 `aria-current="page"` 만 달면 accent 로 채워진다 (`.is-active` 도 같음). 다크에서도 accent 토큰이 함께 뒤집혀 앱이 색을 바꿀 필요가 없다
- **비활성** 항목은 `aria-disabled="true"` - 클릭 차단은 앱이 한다 (`<a>` 에는 native `disabled` 가 없다)
- **좁은 화면(< 600px)** 에서는 React `Sidebar` 와 같이 화면 아래 고정 바로 바뀐다. 로고 · 구역 제목 · footer 는 숨고, 본문 끝은 `--bt-bottom-inset` 만큼 띄운다. 바꾸지 않으려면 `bt-sidebar--static` (React `mode="static"`)

#### 접기 · 고정 헤더 (#950)

```html
<div class="bt-app-shell">
  <a class="bt-skip-link" href="#main">본문으로 건너뛰기</a>
  <aside class="bt-sidebar" data-bt-sidebar data-storage-key="nav-collapsed">
    <div class="bt-sidebar__brand">
      <img class="bt-sidebar__brand-full" src="/logo.svg" alt="Bigtablet" height="24">
      <img class="bt-sidebar__brand-mark" src="/mark.svg" alt="Bigtablet" height="24">  <!-- 접혔을 때 -->
    </div>
    …
  </aside>
  <div class="bt-app-shell__body">
    <header class="bt-app-shell__header">…</header>   <!-- 본문 열 위에 붙는다 -->
    <main class="bt-app-shell__main" id="main" tabindex="-1">…</main>
  </div>
</div>
```

- `data-bt-sidebar` 를 주면 오른쪽 가장자리에 접기 토글이 생긴다. 접으면 64px 레일에 아이콘만 남고 라벨 · 구역 제목은 스크린리더에 남는다. 600px 아래 하단 바에서는 토글이 숨고 라벨이 보인다
- 접을 사이드바의 항목에는 `__item-icon` 을 꼭 넣는다 - 접힌 레일은 아이콘만 보인다. React `SidebarItem` 은 아이콘이 없으면 라벨 첫 글자를 대신 보이지만, Vanilla 는 마크업을 서버가 그리므로 그 대신을 두지 않는다
- 고정 헤더를 쓰면 `__body` 로 헤더와 `__main` 을 감싼다. 번들이 헤더 높이를 `--bt-top-inset` 에 적어 Tab · 앵커 이동 때 포커스가 헤더 밑에 숨지 않는다 (WCAG 2.4.11)

| 옵션 (data-*) | React 대응 | 기본값 | 설명 |
|---------------|-----------|--------|------|
| `collapsible` (`data-collapsible`) | `collapsible` | `true` | 접기 토글을 단다 |
| `defaultCollapsed` (`data-collapsed` · `bt-sidebar--collapsed`) | `defaultCollapsed` | `false` | 처음 접힘 |
| `width` · `collapsedWidth` (`data-width` · `data-collapsed-width`) | 같은 이름 | 240 · 64 | 너비(px) |
| `toggleLabel` (`data-toggle-label`) | `toggleLabel` | 로케일 `sidebar.toggle` | 토글 이름 |
| `navLabel` (`data-nav-label`) | `navLabel` | 로케일 `sidebar.label` | `.bt-sidebar__nav` 이름 - 마크업에 `aria-label` · `aria-labelledby` 가 있으면 그대로 |
| `storageKey` (`data-storage-key`) | - | - | 접힘을 `localStorage` 에 기억 (쪽을 옮겨도 유지) |
| `onCollapsedChange` | `onCollapsedChange` | - | `(collapsed)` |

```javascript
const nav = Bigtablet.Sidebar('#nav', { onCollapsedChange: (c) => {} });
nav.collapse(); nav.expand(); nav.toggle(); nav.isCollapsed(); nav.destroy();
```

---

### 건너뛰기 링크 · 기본 포커스 링

```html
<body>
  <!-- 첫 Tab 에 왼쪽 위로 뜬다. 레이아웃 칸을 차지하지 않아 grid · flex 첫 자식이어도 된다 -->
  <a class="bt-skip-link" href="#main">본문으로 건너뛰기</a>
  <nav>…</nav>
  <!-- tabindex="-1" 이라 건너뛰기로 포커스를 받는다. 링은 그리지 않는다 -->
  <main id="main" tabindex="-1">…</main>
</body>
```

- 번들은 DS 컴포넌트가 아닌 요소(`a[href]` · `[tabindex]` · `summary`)의 키보드 포커스에도 `--bt-focus-ring` 을 그린다.
  앱이 그린 메뉴 링크 · 로고 · 스크롤 상자에 `:focus-visible` 규칙을 따로 둘 필요가 없다. 방향키로 옮기는 `tabindex="-1"`
  항목(메뉴 · 탭 · 리스트박스)도 포함한다
- 이 규칙은 `:where()` 라 특이도가 0 이다 - 앱이나 컴포넌트가 포커스 모양을 정하면 그쪽이 언제나 이긴다
- 건너뛰기 대상 `<main tabindex="-1">` 에는 링도 브라우저 기본 테두리도 그리지 않는다
- React `AppShell` 은 사이드바나 헤더가 있으면 같은 링크를 스스로 그린다 (`skipLinkLabel`)

---

### 문장 단위 줄바꿈

React `Sentences` · Toast · Alert `message` 와 같은 규칙으로 두 문장 이상인 문단을 문장 사이에서 먼저 끊습니다. 꾸미는 말과 꾸밈받는 말("이 아래의 컴포넌트에서"), 영문 뒤 띄어 쓴 조사("Touch ID 로"), 문장 뒤 괄호 조각("(오류 코드 E1)")도 한 덩어리로 둡니다. 규칙은 React 와 같은 소스(`src/text`)를 번들에 실어 앱에 따로 옮겨 둘 필요가 없습니다.

```html
<!-- 서버 템플릿 - 페이지 로드 때 나눈다 -->
<p data-bt-sentences th:text="${message}"></p>

<!-- 안쪽 요소는 그대로 두고 바로 아래 글자만 나눈다. 요소에 이어 붙은 문장은 묶지 않아 요소와 조사가 떨어지지 않는다 -->
<p data-bt-sentences>설정을 바꿨습니다. <strong>저장</strong> 을 누르세요.</p>

<script>
  // JS 로 넣을 때 - 글자로만 넣는다 (HTML 은 해석하지 않는다)
  Bigtablet.Sentences.set(el, "저장했어요. 다른 기기에도 곧 반영돼요.");
  // 이미 있는 글자를 나눌 때 (init() 이 하는 일) - 다시 불러도 한 번만
  Bigtablet.Sentences.apply(el);
</script>
```

- 마크업은 React 와 같습니다 - 문장은 `.sentences_item`, 어절 묶음은 `.sentences_phrase` (둘 다 `inline-block`)
- 한 문장이면 마크업 없이 글자 그대로입니다
- `apply` 는 한 요소에 한 번만 나눕니다. 나눈 뒤 글자를 JS 로 바꿀 때는 `init()` 을 다시 부르지 말고 `Bigtablet.Sentences.set(el, text)` 를 씁니다
- 한국어 어절 안에서 끊기지 않게 문단에 `word-break: keep-all` 을 함께 둡니다 (Toast · Alert 메시지는 이미 적용)

---

## 다크 모드

따로 정의할 것이 없다. 번들에 라이트 · 다크 테마 값이 함께 들어 있어서 아래 둘 중 하나면 전환된다.

```html
<!-- 1) 강제 - 서버가 사용자 설정을 알면 렌더할 때 넣는다 -->
<html data-theme="dark">

<!-- 2) 자동 - data-theme 를 두지 않으면 OS 설정(prefers-color-scheme)을 따른다 -->
<html>
```

사용자가 고른 테마를 브라우저에 저장해 두는 경우, 첫 화면이 라이트로 번쩍였다가 바뀌지 않게 `<head>` 안 CSS 링크보다 **앞**에 저장값을 먼저 적용하는 스크립트를 둔다 - [THEMING.md SSR / FOUC](./THEMING.md#ssr--fouc) 의 스니펫을 그대로 쓴다.

> 다크 테마의 색 자체를 바꾸고 싶을 때만 아래 [테마 커스터마이징](#css-custom-properties)처럼 `[data-theme="dark"]` 에 값을 덮어쓴다. 켜는 데는 필요 없다.

## CSS Custom Properties

모든 디자인 토큰을 CSS Custom Properties로 제공합니다. 테마 커스터마이징에 활용하세요.

```css
:root {
  /* Colors */
  --bt-color-primary: #121212;
  --bt-color-primary-hover: #333333;
  --bt-color-primary-container: rgba(0, 0, 0, 0.05);  /* .bt-button--tonal 채움색 */
  --bt-color-background: #ffffff;
  --bt-color-background-secondary: #fafafa;
  --bt-color-text-primary: #121212;
  --bt-color-text-secondary: #666666;
  --bt-color-text-tertiary: #6f6f6f;
  --bt-color-border: #e5e5e5;
  --bt-color-success: #047857;
  --bt-color-error: #b91c1c;
  --bt-color-warning: #b45309;
  --bt-color-info: #1d4ed8;
  --bt-color-accent: #121212;             /* 강조색 - 다크에서 자동 반전 */
  --bt-color-accent-on-surface: #ffffff;  /* 강조색 위 글자·아이콘 */

  /* Spacing */
  --bt-spacing-xs: 0.25rem;   /* 4px */
  --bt-spacing-sm: 0.5rem;    /* 8px */
  --bt-spacing-md: 0.75rem;   /* 12px */
  --bt-spacing-lg: 1rem;      /* 16px */
  --bt-spacing-xl: 1.25rem;   /* 20px */
  --bt-spacing-2xl: 1.5rem;   /* 24px */

  /* Typography */
  --bt-font-family: "Pretendard", sans-serif;
  --bt-font-size-sm: 0.875rem;
  --bt-font-size-base: 0.9375rem;
  --bt-font-size-md: 1rem;
  --bt-font-size-lg: 1.125rem;

  /* Radius (React `radius` prop 스케일과 동일) */
  --bt-radius-none: 0px;
  --bt-radius-xs: 4px;
  --bt-radius-sm: 6px;
  --bt-radius-md: 8px;
  --bt-radius-lg: 12px;
  --bt-radius-xl: 16px;
  --bt-radius-full: 9999px;

  /* Elevation (구 --bt-shadow-* 는 존재하지 않음) */
  --bt-elevation-1: var(--bt-elevation-level1);
  --bt-elevation-2: var(--bt-elevation-level2);
  --bt-elevation-3: var(--bt-elevation-level3);
  --bt-elevation-4: var(--bt-elevation-level4);
  --bt-elevation-5: var(--bt-elevation-level5);

  /* Transitions */
  --bt-transition-fast: 0.1s ease-in-out;
  --bt-transition-base: 0.2s ease-in-out;
}
```

**테마 커스터마이징 예시:**

```css
/* 커스텀 테마 - 색 · elevation 별칭은 [data-theme] 에도 함께 준다.
   라이브러리가 그 구역에서 테마 값으로 다시 풀기 때문에 :root 에만 주면
   data-theme 를 단 요소 안에서 기본값으로 돌아간다 */
:root,
[data-theme] {
  --bt-color-accent: #2563eb;            /* filled 버튼 · 토글 on · 포커스 등 강조색 */
  --bt-color-accent-on-surface: #ffffff; /* 강조색 위 글자·아이콘 */
}

/* 간격 · 모서리 · 글꼴처럼 테마와 무관한 값은 :root 만으로 충분하다 */
:root {
  --bt-radius-md: 12px;
}

/* 다크 테마 색을 바꿀 때만 - 다크 모드를 켜는 데는 필요 없다 (위 "다크 모드" 참고) */
[data-theme="dark"] {
  --bt-color-background: #1a1a1a;
  --bt-color-background-secondary: #2a2a2a;
  --bt-color-text-primary: #ffffff;
  --bt-color-text-secondary: #a0a0a0;
  --bt-color-border: #404040;
}
```

---

## JavaScript API

### 자동 초기화

`data-bt-*` 속성이 있는 요소는 페이지 로드 시 자동으로 초기화됩니다.

```html
<div data-bt-dropdown>...</div>   <!-- Dropdown 자동 초기화 -->
<div data-bt-modal>...</div>      <!-- Modal 자동 초기화 -->
<button data-bt-switch>...</button> <!-- Switch 자동 초기화 -->
<nav data-bt-pagination>...</nav> <!-- Pagination 자동 초기화 -->
<div data-bt-date-picker>...</div> <!-- DatePicker 자동 초기화 -->
<button data-bt-copy="값">...</button> <!-- CopyButton 자동 초기화 -->
<aside data-bt-sidebar>...</aside> <!-- Sidebar 접기 자동 초기화 -->
<p data-bt-sentences>...</p>      <!-- 문장 단위 줄바꿈 -->
<div class="bt-app-shell">...</div> <!-- AppShell - .bt-app-shell__header 가 있으면 자동 -->
```

같은 요소에 손으로 다시 만들면(`Bigtablet.Pagination(el, { onPageChange })`) 자동 초기화 인스턴스를 걷고 교체한다.
손으로 먼저 만들었으면 자동 초기화가 건너뛴다 - 콜백 없는 인스턴스로 덮지 않는다 (#976).

### 수동 초기화

```javascript
// 페이지 로드 후 수동 초기화
document.addEventListener('DOMContentLoaded', function() {
  // Dropdown
  const dropdown = Bigtablet.Dropdown('#my-dropdown', options);

  // Modal
  const modal = Bigtablet.Modal('#my-modal', options);

  // Switch
  const sw = Bigtablet.Switch('#my-switch', options);

  // Pagination
  const pagination = Bigtablet.Pagination('#my-pagination', options);

  // Alert (즉시 표시)
  Bigtablet.Alert({ title: '알림', message: '메시지' });

  // Toast (즉시 표시)
  Bigtablet.Toast('저장했습니다', 'success');
});

// 전체 재초기화
Bigtablet.init();
```

### 콜백 이름 (React 와 동일)

값 변경 콜백은 React 컴포넌트와 같은 이름을 사용합니다. 구 `onChange` 는 **더 이상 호출되지
않습니다** (v3.8.0 제거 - [마이그레이션 가이드](./MIGRATION.md#v380-vanilla-패키지-정리) 참고).

| 컴포넌트 | 콜백 |
|---|---|
| `Bigtablet.Dropdown` | `onValueChange(value, option)` |
| `Bigtablet.Switch` | `onCheckedChange(checked)` |
| `Bigtablet.Pagination` | `onPageChange(page)` (`href` 링크 모드에서는 호출 안 함) |

### 유틸리티

```javascript
// DOM 선택자
Bigtablet.$('#element');      // querySelector
Bigtablet.$$('.elements');    // querySelectorAll (Array 반환)

// ID 생성
Bigtablet.generateId('prefix');  // 'prefix_abc123'

// 이벤트 리스너 (cleanup 함수 반환)
const cleanup = Bigtablet.on(element, 'click', handler);
cleanup();  // 리스너 제거
```

### 로케일

컴포넌트가 스스로 그리는 문구(이전 · 다음 페이지, 닫기, 달력 넘김, 시 · 분 …)는 로케일 카탈로그에서 온다.
React `LocaleProvider` 와 같은 키 · 같은 문구다 (ko · en).

```html
<html lang="en">  <!-- en* 이면 영어, 그 밖은 한국어 -->
```

```javascript
// 번들 바로 뒤 스크립트에서 - 자동 초기화보다 먼저 불러야 이미 그린 컴포넌트에도 걸린다
Bigtablet.setLocale('en');                          // <html lang> 대신 고정. null 이면 다시 lang 을 따른다
Bigtablet.setMessages({ 'pagination.prev': 'Prev' }); // 일부 문구만 덮어쓰기 (null 이면 모두 지운다)
Bigtablet.getLocale();                              // "ko" | "en"
```

- 컴포넌트 옵션(`prevLabel` · `closeLabel` …)으로 준 문구가 카탈로그보다 언제나 이긴다
- 키 목록은 React `src/ui/system/locale-provider/messages.ts` 와 같다. Vanilla 에만 있는 문구는 `vanilla.*` 키다

---

## Thymeleaf 예시

```html
<!DOCTYPE html>
<html xmlns:th="http://www.thymeleaf.org">
<head>
  <link rel="stylesheet" href="/css/bigtablet.min.css">
</head>
<body>
  <form th:action="@{/submit}" method="post">
    <!-- TextField -->
    <div class="bt-text-field">
      <label class="bt-text-field__label" for="name">이름</label>
      <div class="bt-text-field__wrap">
        <input type="text"
               id="name"
               th:field="*{name}"
               class="bt-text-field__input bt-text-field__input--outline bt-text-field__input--md"
               th:classappend="${#fields.hasErrors('name')} ? 'bt-text-field__input--error' : ''">
      </div>
      <span class="bt-text-field__helper bt-text-field__helper--error"
            th:if="${#fields.hasErrors('name')}"
            th:errors="*{name}"></span>
    </div>

    <!-- Select -->
    <div class="bt-text-field">
      <label class="bt-text-field__label" for="category">카테고리</label>
      <select id="category" th:field="*{category}" class="bt-date-picker__select">
        <option value="">선택하세요</option>
        <option th:each="cat : ${categories}"
                th:value="${cat.id}"
                th:text="${cat.name}"></option>
      </select>
    </div>

    <!-- Button -->
    <button type="submit" class="bt-button bt-button--md bt-button--filled">
      제출
    </button>
  </form>

  <script src="/js/bigtablet.min.js"></script>
</body>
</html>
```

---

## 브라우저 지원

- Chrome · Edge 105+
- Safari 15.4+
- Firefox 121+

이 하한은 compact 하단 바만큼 본문 아래 여백을 두는 처리(`:has`) 기준입니다. 이보다 오래된 브라우저에서도 화면은 나오지만 그 여백이 빠집니다.

나머지 두 기능은 하한보다 늦게 들어와, 위 버전 이상이어도 브라우저에 따라 빠질 수 있습니다.

- 퇴출 모션 동안 포커스를 막는 처리(`inert`) - Safari 15.5+. 없는 브라우저(Safari 15.4)에서는 Modal · Alert 가 닫히는 모션(약 0.3초) 동안 닫힌 대화상자 안 버튼에 Tab 으로 포커스가 갈 수 있습니다
- 진입 모션(`@starting-style`) - Chrome · Edge 117+, Safari 17.5+, Firefox 129+. 없으면 모션 없이 바로 나타납니다

---

## 라이센스

[Bigtablet Inc. Open Source License](../LICENSE)
