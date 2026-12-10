# Theming

Bigtablet Design System의 라이트/다크 테마 시스템 가이드입니다.

---

## 목차

- [ThemeProvider](#themeprovider)
- [data-theme 동작 방식](#data-theme-동작-방식)
- [SSR / FOUC](#ssr--fouc)
- [소비 표면별 사용법](#소비-표면별-사용법)
  - [React](#react)
  - [인라인 스타일 - `cssVars`](#인라인-스타일---cssvars)
  - [토큰 단일 소스](#토큰-단일-소스)
  - [SCSS 소비자](#scss-소비자)
  - [CSS 변수 직접 사용](#css-변수-직접-사용)
  - [Tailwind CSS (v4)](#tailwind-css-v4)
  - [레이아웃·런타임 계약 변수](#레이아웃런타임-계약-변수)
  - [접근성 토큰 — 하드코딩하지 마세요](#접근성-토큰--하드코딩하지-마세요)
  - [하드코딩 대신 쓸 토큰](#하드코딩-대신-쓸-토큰)
- [컴포넌트 마운트 수명](#컴포넌트-마운트-수명)
- [오버레이 스크롤 잠금과 `--bt-scrollbar-width`](#오버레이-스크롤-잠금과---bt-scrollbar-width)
- [자동완성(autofill) 입력칸](#자동완성autofill-입력칸)
- [status 색: 배경용과 텍스트용을 구분합니다](#status-색-배경용과-텍스트용을-구분합니다)
- [문서 사이트](#문서-사이트)

---

## ThemeProvider

앱을 `ThemeProvider` 로 감싸면 `data-theme` attribute 기반으로 light/dark/system 테마를 전환할 수 있습니다.

**Props**

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `defaultMode` | `'light' \| 'dark' \| 'system'` | `'system'` | 초기 테마. 서버와 동일한 값으로 첫 렌더를 시작하기 위한 기준값입니다 |
| `storageKey` | `string \| null` | `'bt-theme'` | 선택한 모드를 저장할 localStorage 키. `null` 이면 저장하지 않고 매 새로고침마다 `defaultMode` 로 초기화됩니다 |
| `targetSelector` | `string` | `-` | `data-theme` 를 적용할 대상 element 의 CSS selector. 미지정 시 `document.documentElement` 에 적용 |

**`useTheme()` 반환값**

| 필드 | Type | Description |
|------|------|-------------|
| `mode` | `'light' \| 'dark' \| 'system'` | 현재 선택된 모드 (`system` 포함, 사용자가 고른 값 그대로) |
| `resolved` | `'light' \| 'dark'` | 실제로 적용된 테마. `mode`가 `system`이면 `prefers-color-scheme` 으로 해석된 값 |
| `setMode` | `(mode: ThemeMode) => void` | 모드 변경. `storageKey` 가 설정되어 있으면 localStorage 에도 함께 저장됩니다 |

**Usage**

```tsx
import { ThemeProvider, useTheme } from "@bigtablet/design-system";

function App() {
  return (
    <ThemeProvider defaultMode="system">
      <YourApp />
    </ThemeProvider>
  );
}

function ThemeToggle() {
  const { mode, resolved, setMode } = useTheme();
  return (
    <button onClick={() => setMode(resolved === "dark" ? "light" : "dark")}>
      현재: {mode} (적용: {resolved})
    </button>
  );
}
```

`useTheme()` 은 `ThemeProvider` 내부에서만 호출할 수 있습니다. Provider 없이 호출하면 사용법을 안내하는 에러를 던집니다.

---

## data-theme 동작 방식

- `mode`가 `light` 또는 `dark`면 root element(기본 `document.documentElement`, `targetSelector` 로 변경 가능)에 `data-theme="light"` 또는 `data-theme="dark"` attribute 를 설정합니다.
- `mode`가 `system`이면 attribute 를 제거합니다. 이 경우 CSS 의 `@media (prefers-color-scheme: dark)` 규칙에 위임되어 OS 설정을 그대로 따릅니다.
- `src/styles/theme.scss` 에는 두 경로가 동일한 `dark-theme` mixin 을 공유합니다.
  - 명시 토글: `[data-theme="dark"] { @include dark-theme; }`
  - OS 자동(`ThemeProvider` 없음 또는 `mode="system"`): `@media (prefers-color-scheme: dark) { :root:not([data-theme]) { @include dark-theme; } }`
  - 즉 `ThemeProvider` 를 아예 쓰지 않아도 OS 다크 모드 설정만으로 자동 전환되고, `ThemeProvider` 를 쓰면 사용자가 OS 설정과 무관하게 강제로 light/dark 를 고정할 수 있습니다.

---

## SSR / FOUC

- 첫 렌더는 `defaultMode` 값으로 deterministic 하게 시작합니다. 서버와 클라이언트가 동일한 값으로 렌더링되므로 hydration mismatch 가 발생하지 않습니다.
- mount 후 `useEffect` 에서 1회 저장된 localStorage 값과 OS `prefers-color-scheme` 설정을 동기화합니다. 즉 사용자가 이전에 dark 를 선택해 뒀다면, 첫 페인트는 `defaultMode`(예: light)로 그려졌다가 mount 직후 dark 로 전환됩니다.
- 이 전환 사이에 짧은 테마 깜빡임(FOUC, Flash of Unstyled Content)이 보일 수 있습니다. 완전히 없애려면 hydration 이전에 inline `<script>` 로 `data-theme` 를 직접 세팅하는 것을 권장합니다 (`next-themes` 와 동일한 패턴). 이 스크립트는 `storageKey`/`defaultMode` 를 실제 앱 설정과 동일하게 맞춰야 합니다.

Next.js App Router 예시 (`app/layout.tsx`):

```tsx
import { ThemeProvider } from "@bigtablet/design-system";

const NO_FLASH_SCRIPT = `
(function () {
  try {
    var stored = localStorage.getItem("bt-theme");
    var mode = stored === "light" || stored === "dark" || stored === "system" ? stored : "system";
    if (mode === "system") {
      document.documentElement.removeAttribute("data-theme");
    } else {
      document.documentElement.setAttribute("data-theme", mode);
    }
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // 인라인 스크립트가 hydration 이전에 <html> 의 data-theme 를 바꾸므로 서버 HTML 과 클라이언트
  // DOM 이 달라진다. 아래 suppressHydrationWarning 으로 이 최상위 노드의 불일치 경고를 무시한다
  // (next-themes 와 동일한 처리, 자식에는 전파되지 않음).
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        {/* next/script 의 beforeInteractive 는 인라인 스크립트(src 없는 스크립트)를 보장하지 않으므로
            hydration 이전 실행을 위해 head 에 일반 <script> 로 주입한다 */}
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: 정적 no-flash 스니펫(사용자 입력 아님) */}
        <script dangerouslySetInnerHTML={{ __html: NO_FLASH_SCRIPT }} />
      </head>
      <body>
        <ThemeProvider defaultMode="system">{children}</ThemeProvider>
      </body>
    </html>
  );
}
```

일반 HTML(Vanilla)에서도 동일한 원리로 `<head>` 안, CSS 를 로드하기 전에 같은 스크립트를 인라인으로 넣으면 됩니다.

```html
<head>
  <script>
    (function () {
      try {
        var stored = localStorage.getItem("bt-theme");
        var mode = stored === "light" || stored === "dark" || stored === "system" ? stored : "system";
        if (mode === "system") {
          document.documentElement.removeAttribute("data-theme");
        } else {
          document.documentElement.setAttribute("data-theme", mode);
        }
      } catch (e) {}
    })();
  </script>
  <link rel="stylesheet" href="bigtablet.min.css" />
</head>
```

`storageKey`/`targetSelector`/`defaultMode` 를 기본값에서 바꿨다면 스크립트의 `"bt-theme"`, `document.documentElement`, 그리고 저장값이 없을 때의 fallback(위 예시의 `"system"`)도 각각 그 값에 맞춰야 합니다. 예: `defaultMode="light"` 면 fallback 도 `"light"`.

---

## 소비 표면별 사용법

### React

컴포넌트를 import 하면 그 컴포넌트의 CSS 와 공통 CSS(`theme.scss` 의 `:root` / `[data-theme="dark"]` / `@media (prefers-color-scheme)` 변수 정의, autofill, 링크)가 함께 실립니다. 따로 CSS 를 import 하지 않아도 되고, 쓰지 않는 컴포넌트의 CSS 는 사용처 번들에서 빠집니다(4.0.1 부터).

```tsx
import { ThemeProvider, Button } from "@bigtablet/design-system";
```

- **Next.js (webpack 빌드)** - `next.config` 의 `experimental.optimizePackageImports` 에 `"@bigtablet/design-system"` 을 넣어야 안 쓰는 컴포넌트가 빠집니다. 넣지 않으면 동작은 같고 CSS 전체가 실립니다. Turbopack(Next 16 기본)은 설정이 필요 없습니다
- **`style.css`(`dist/index.css`)** - 전체 CSS 한 파일입니다. 컴포넌트 JS 없이 CSS 변수나 DS 클래스만 쓰는 페이지에 씁니다. 컴포넌트와 같이 import 해도 화면은 같지만 CSS 가 두 번 실립니다
- 토큰 객체(`colors` 등)만 import 하면 CSS 는 실리지 않습니다. `cssVars` 는 테마 변수를 가리키므로 공통 CSS 를 함께 싣습니다

### 인라인 스타일 - `cssVars`

`colors` · `elevation` · `a11y.focusRing*` · `skeleton.color` 는 **light 테마 고정값**입니다. 인라인 스타일에 넣으면 dark 테마에서도 light 색이 그대로 남습니다. 테마를 따라가야 하면 같은 키로 `cssVars` 를 씁니다 - 값 대신 `var(--bt-*)` 문자열이라 브라우저가 현재 테마의 값을 고릅니다.

```tsx
import { colors, cssVars } from "@bigtablet/design-system";

// ❌ dark 에서도 #6F6F6F
<span style={{ color: colors.text.caption }} />

// ✅ light #6F6F6F · dark #808080
<span style={{ color: cssVars.colors.text.caption, boxShadow: cssVars.elevation.level2 }} />
```

| export | 내용 |
|---|---|
| `cssVars.colors.{그룹}.{키}` | `colors` 와 같은 키 → `var(--bt-color-{그룹}-{키 kebab})`. status 는 `error` · `errorOnDefault` · `errorContainer` · `errorOnContainer` · `errorOnSurface` 계열 전부 |
| `cssVars.elevation.level1` ~ `level5` | `var(--bt-elevation-level1)` ~ `var(--bt-elevation-level5)` |
| `cssVars.a11y.focusRing` / `focusRingError` / `focusRingSuccess` | `var(--bt-focus-ring*)` |

DS 컴포넌트나 `cssVars` 를 import 했거나 `style.css` 가 로드돼 있어야 변수가 정의됩니다. 실제 숫자가 필요한 계산(캔버스·차트 라이브러리 등)에는 `colors` 같은 고정값을 쓰거나 `getComputedStyle` 로 현재 값을 읽으세요.

### 토큰 단일 소스

토큰 값의 원본은 **`src/styles/tokens.json`**(DTCG 형식) 하나입니다. `pnpm tokens`(`scripts/build-tokens.mjs`, Node 표준 기능만 씀)가 여기서 세 가지를 만듭니다.

| 생성 파일 | 내용 |
|---|---|
| `src/styles/<폴더>/_tokens.scss` | SCSS 변수 · typography 역할 mixin. 손으로 쓴 mixin 은 같은 폴더 `_index.scss` 에 남고 이 파일을 `@forward` 합니다 |
| `src/styles/<폴더>/index.ts` | TS export(`baseColors` · `colors` · `spacing` · `typography` …) |
| `src/styles/_theme-tokens.scss` | `--bt-*` 변수의 light/dark 값 - `theme.scss` 가 include 합니다 |

- 값을 바꿀 때는 `tokens.json` 을 고치고 `pnpm tokens` 를 돌린 뒤 생성 파일까지 커밋합니다. 생성 파일을 직접 고치면 `src/styles/tokens.test.ts`(CI 단위 테스트)와 `pnpm check:tokens` 가 실패합니다
- 각 토큰의 출력 이름은 `$extensions["com.bigtablet"]` 이 정합니다 - `scss`("폴더/변수", `@` 로 시작하면 mixin), `ts`(export 경로), `css`(CSS 변수), `cssMode`(`var` 테마를 따라감 · `fallback` 기본값을 품은 `var()` · `define` CSS 변수만 정의). 이름을 경로에서 추론하지 않는 이유는 `tokens.json` 경로가 Figma 변수 이름으로도 쓰여서입니다(bigtablet-figma-plugins)
- dark 값은 `$extensions["com.bigtablet.theme"].dark` 에 둡니다. 없으면 light 와 같다는 뜻입니다
- 주석은 `$description` 에 둡니다 - 생성 SCSS 의 주석과 TS 의 JSDoc 이 됩니다

### SCSS 소비자

SCSS 변수/믹스인(spacing, radius, typography, motion 등)이 필요하면 토큰 배럴을 `@use` 합니다.

```scss
@use "@bigtablet/design-system/scss/token" as token;

.my-component {
  padding: token.$spacing_16;
  border-radius: token.$radius_md;
}
```

주의할 점: `scss/token` 진입점은 `theme.scss` 를 포함하지 않습니다. `theme.scss` 의 `:root` / `[data-theme]` 규칙이 소비자의 `*.module.scss` 로 새어나가면 CSS Modules 의 pure-selector 검사를 깨뜨리기 때문에 의도적으로 분리되어 있습니다. 따라서 SCSS 변수만 `@use` 해서는 `--bt-color-*` 같은 실제 CSS 변수 값이 따라오지 않고, 이 값은 위 React 섹션처럼 자기 CSS 를 가진 DS 컴포넌트나 `cssVars` 를 import 할 때 함께 실리는 공통 CSS, 또는 `style.css` 로 제공됩니다. `ThemeProvider` 는 CSS 를 싣지 않으므로, 화면에 DS 컴포넌트 없이 `ThemeProvider` 와 SCSS 토큰만 쓴다면 `style.css` 를 로드합니다. SCSS 값과 CSS 변수 값을 함께 써야 한다면 `scss/token` 과 함께 둘 중 하나가 로드돼 있어야 합니다.

### CSS 변수 직접 사용

React/SCSS 빌드 파이프라인 없이 `--bt-color-*` CSS 변수만 직접 참조할 수도 있습니다. `style.css` 를 로드한 뒤 아래와 같은 변수들을 사용합니다 (전체 목록은 `src/styles/theme.scss` 참고).

```css
.my-widget {
  background: var(--bt-color-bg-solid);
  color: var(--bt-color-text-body);
  border: 1px solid var(--bt-color-border-default);
}
```

| 변수 | 용도 |
|------|------|
| `--bt-color-brand-primary` | 브랜드 컬러 (light/dark 동일) |
| `--bt-color-text-heading` / `--bt-color-text-body` / `--bt-color-text-caption` | 텍스트 (제목/본문/캡션) |
| `--bt-color-bg-solid` / `--bt-color-bg-solid-dim` | 배경 |
| `--bt-color-border-default` / `--bt-color-border-hover` | 테두리 |
| `--bt-color-border-input` / `--bt-color-border-input-hover` | 입력칸 테두리 - 칸을 알아보는 경계라 배경 대비 3:1 이상 (카드 · 구분선은 `border-default`) |
| `--bt-color-status-error` / `-success` / `-warning` / `-info` | 상태 컬러 |
| `--bt-focus-ring` | 포커스 링 box-shadow |
| `--bt-elevation-level1` ~ `-level5` | elevation shadow |

> 참고: Vanilla JS 패키지(`@bigtablet/design-system/vanilla`)도 같은 테마 변수를 싣고 다크 모드가 그대로 동작합니다 - `<html data-theme="dark">` 또는 OS 다크(`prefers-color-scheme`). Vanilla 는 여기에 짧은 별칭(`--bt-color-primary`, `--bt-color-background` 등)을 더 두는데, 별칭도 테마를 따라 바뀝니다. 켜는 법은 [VANILLA.md 다크 모드](./VANILLA.md#다크-모드).

### Tailwind CSS (v4)

```css
/* app/globals.css - 레이어 순서가 먼저 정해지도록 tailwindcss 보다 앞에 둡니다 */
@import "@bigtablet/design-system/tailwind.css";
@import "tailwindcss";
```

```tsx
import "@bigtablet/design-system/style.css"; // --bt-* 값을 정의합니다
<p className="text-bt-text-heading shadow-bt-level2 dark:bg-bt-bg-solid" />
```

`tailwind.css` 는 `--bt-color-*` 를 `--color-bt-*` 로, `--bt-elevation-*` · `--bt-focus-ring*` 을 `--shadow-bt-*` 로, `--bt-radius-*` 를 `--radius-bt-*`(`rounded-bt-md`)로, `--bt-spacing-*` 를 `--spacing-bt-*`(`p-bt-16`)로, `--bt-font-family` 를 `--font-bt`(`font-bt`)로 잇습니다. 값은 `var()` 그대로라 다크 모드와 직접 덮어쓴 값을 따라갑니다. `dark:` 는 ThemeProvider 와 같은 조건(`data-theme="dark"`, `data-theme` 가 없으면 OS 다크)에 맞춰집니다.

> `dark:` 는 **조상 중 어디든** 다크 조건이 있으면 걸립니다. 그래서 `targetSelector` 등으로 다크 영역 안(또는 `data-theme` 없이 OS 다크인 페이지 안)에 `data-theme="light"` 영역을 중첩하면, DS 컴포넌트와 `--bt-*` 값은 라이트로 돌아오지만 그 안의 `dark:` 유틸리티는 여전히 적용됩니다. 중첩한 라이트 영역 안에서는 `dark:` 대신 `--bt-*` 를 쓰는 유틸리티(`bg-bt-*` · `text-bt-*`)만으로 색을 맞춥니다.

컴포넌트 CSS 는 `bigtablet` cascade layer(`theme, base, reset, bigtablet, components, utilities`) 안에 있어서, 유틸리티와 레이어 밖의 직접 작성한 CSS 가 특이도 싸움 없이 이깁니다: `<Button className="bg-bt-text-brand" />`.

> 직접 작성한 요소 선택자 리셋(`* { padding: 0 }`, `button { background: none }`)과 전역 포커스 스타일(`:focus-visible { outline: 2px solid ... }`)은 `@layer reset { ... }` 안에 두어야 합니다. 레이어 밖에 두면 모든 DS 컴포넌트를 이기고, 전역 `:focus-visible` outline 이 DS 포커스 링 위에 겹쳐 그려집니다(이중 링).

### 레이아웃·런타임 계약 변수

위 표는 **테마 토큰**(색·elevation·focus)입니다. 그 외에 컴포넌트가 **레이아웃 계산용으로 내보내는 변수**가 따로 있습니다. 값이 런타임에 바뀌거나 컴포넌트 존재 여부에 따라 달라지므로, SCSS 토큰이 아니라 CSS 변수로만 제공됩니다.

| 변수 | 정의 주체 | 기본값 | 언제 바뀌나 |
|------|----------|--------|------------|
| `--bt-scrollbar-width` | `theme.scss` + 오버레이 잠금 JS | `0px` | Modal·Drawer·Alert 가 열려 body 스크롤이 잠긴 동안 실측 폭. 닫히면 원복 |
| `--bt-bottom-nav-height` | `BottomNav` 스타일시트 | `56px` | 고정 |
| `--bt-bottom-nav-safe-area` | 〃 | `env(safe-area-inset-bottom, 0px)` | 기기·방향 |
| `--bt-bottom-nav-total-height` | 〃 | 위 둘의 합 | 〃 |
| `--bt-bottom-nav-inset` | 〃 | `0px` | **DS 몫** — BottomNav 가 DOM 에 있을 때만 total-height. 앱은 쓰지 않습니다 |
| `--bt-bottom-inset-app` | **앱** | `0px` | **앱 몫** — 앱이 소유한 하단 크롬(플로팅 바·고정 액션 바) 높이 |
| `--bt-bottom-inset` | `theme.scss` (`body`) | `--bt-bottom-nav-inset` + `--bt-sidebar-inset` + `--bt-bottom-inset-app` 의 합 | 읽기 전용으로 쓰세요 — 앱이 쓰는 변수는 `--bt-bottom-inset-app` 입니다 |
| `--bt-z-*` | `theme.scss` | 고정 (아래 표) | 쌓임 순서. `content`·`chrome`·`app-chrome`·`notification`·`loading`·`popup` |
| `--bt-sidebar-height` | `Sidebar` 스타일시트 | `56px` | **뷰포트 폭 <600px 에서만 정의** (아래 주의) |
| `--bt-sidebar-safe-area` | 〃 | `env(safe-area-inset-bottom, 0px)` | 〃 |
| `--bt-sidebar-total-height` | 〃 | 위 둘의 합 | 〃 |

#### 존재 여부와 값을 혼동하지 마세요

`--bt-bottom-nav-*` 세 변수는 BottomNav 스타일시트(`src/ui/navigation/bottom-nav/style.scss`)의 `:root` 에 선언돼 있습니다. 4.0.1 부터 CSS 가 컴포넌트별로 나뉘어, 앱 어딘가에서 `BottomNav` 를 import 했거나 `style.css` 를 로드했다면 정의됩니다. 그러면 **BottomNav 를 렌더하지 않는 화면에서도 항상 정의돼 있습니다.** 하단 고정 요소에서 그대로 더하면 BottomNav 가 없는 페이지에서도 그만큼 밀립니다.

실제로 하단이 가려진 높이는 `--bt-bottom-inset` 입니다 — 기본 `0px` 이고, **BottomNav 가 DOM 에 있거나, Sidebar 가 600px 미만에서 하단 바로 바뀌었거나(`--bt-sidebar-inset`), 앱이 `--bt-bottom-inset-app` 을 설정했을 때** 값이 생깁니다 (여럿이면 합).

```css
/* ✅ BottomNav 유무에 따라 알아서 맞는다 */
.my_floating_bar { bottom: calc(16px + var(--bt-bottom-inset)); }

/* ❌ BottomNav 없는 페이지에서도 56px 밀린다 */
.my_floating_bar { bottom: calc(16px + var(--bt-bottom-nav-total-height)); }
```

#### 앱이 소유한 하단 크롬은 `--bt-bottom-inset-app` 에 씁니다

플로팅 액션 바, 고정 하단 CTA 처럼 **앱이 소유한** 하단 크롬도 하단을 가립니다. 그 높이는 `--bt-bottom-inset-app` 에 쓰세요.

```scss
// ✅ 앱 몫에 쓴다 - DS 몫과 합쳐져 --bt-bottom-inset 이 된다
body:has(.floating_bar) { --bt-bottom-inset-app: 96px; }

// ❌ --bt-bottom-inset 을 직접 쓰지 마세요
body:has(.floating_bar) { --bt-bottom-inset: 96px; }
```

직접 쓰면 안 되는 이유가 두 개입니다.

1. **특이도가 같습니다.** `:has()` 의 특이도는 인자를 따르므로 DS 의 `body:has(.bottom_nav)` 와 앱의 `body:has(.floating_bar)` 가 둘 다 `(0,1,1)` 입니다. 그러면 CSS **로드 순서**가 승자를 정합니다
2. **합성이 안 됩니다.** 둘이 동시에 떠 있으면 필요한 값은 둘 중 하나가 아니라 합인데, 한쪽이 다른 쪽을 덮습니다

`--bt-bottom-inset` 은 두 몫의 **합**입니다. 앱 하단 바가 BottomNav 위에 쌓이는 배치를 기본으로 봤습니다.

**기본(합) 동작 기준 결과** — 앱 하단 바가 96px 일 때:

| BottomNav | 앱 하단 바 96px | `--bt-bottom-inset` |
|---|---|---|
| 있음 | 없음 | `56px` |
| 있음 | 있음 | `152px` |
| 없음 | 있음 | `96px` |
| 없음 | 없음 | `0px` |

**겹치는 배치**라면 — 앱 하단 바가 BottomNav 위에 쌓이지 않고 그 자리를 덮는다면 — 앱 몫에 `max()` 를 직접 쓰세요.

```scss
body:has(.floating_bar) {
  --bt-bottom-inset-app: max(0px, 96px - var(--bt-bottom-nav-inset, 0px));
}
```

이때 `있음 / 있음` 행은 `152px` 대신 `96px` 가 됩니다 (`56px + max(0, 96 - 56) = 56 + 40`). 나머지 행은 위 표와 같습니다.

> z-index 는 이 계약과 별개입니다. DS 내부 순서는 `.modal`(100) < `.toast_container`(200) 로 맞아 있지만, 앱 레이어가 자기 스케일에서 더 높은 값을 쓰면 DS 요소를 덮습니다. 그 경우는 앱이 z-index 를 직접 조정해야 합니다.

#### 쌓임 순서 (z-index)

어떤 컴포넌트가 어느 레이어에 있는지 알아내려고 배포 CSS 를 grep 할 필요가 없습니다. 역할 이름으로 노출합니다 — SCSS 는 `token.$z_chrome`, CSS 변수는 `var(--bt-z-chrome)` 로 같은 값입니다.

| 역할 | 값 | 담는 것 |
|---|---|---|
| `content` | `10` | sticky 표 헤더, Sidebar 접기 버튼, Hero 오버레이 |
| `chrome` | `100` | Modal · Drawer · Sidebar · BottomNav · Hero 본문 |
| `app-chrome` | `150` | **앱이 소유한 크롬용 대역** — DS 크롬 위, 알림 아래 |
| `notification` | `200` | Toast · NavBar |
| `loading` | `500` | TopLoading |
| `popup` | `1000` | Tooltip · Popover · Menu · Dropdown 목록 · Alert |

레벨 이름 토큰(`$z_level0`~`$z_level5`)도 그대로 남아 있습니다. 값의 원천이고 하위 호환을 위해 유지하지만, **새로 쓰는 코드는 역할 이름을 쓰세요** — `$z_level2` 를 보고 "모달" 을 알 방법이 없습니다.

##### 앱 레이어를 DS 사이에 놓기

값을 베끼지 말고 역할 이름으로 계산하세요. DS 가 값을 조정해도 상대 순서가 유지됩니다.

```scss
// ✅ "토스트보다 아래, 모달보다 위"
.floating_bar { z-index: calc(var(--bt-z-notification) - 1); }

// ✅ 앱 크롬 대역을 그대로 써도 된다 (같은 자리)
.floating_bar { z-index: var(--bt-z-app-chrome); }

// ❌ 값을 베끼면 DS 가 스케일을 조정할 때 조용히 어긋난다
.floating_bar { z-index: 900; }
```

> `900` 처럼 자기 스케일에서 고른 값이 DS 토스트(200)를 덮어, 앱이 `body .toast_container { z-index: 10001 }` 로 DS 선택자를 특이도로 이겨야 하는 상태가 실제로 있었습니다. **앱이 DS 선택자를 이겨야 한다면 계약이 없다는 신호입니다.**

##### 두 번들이 같은 값을 씁니다

Vanilla 번들도 같은 `--bt-z-*` 를 쓰고, 기존 이름 `--bt-z-modal` · `--bt-z-toast` 는 각각 `--bt-z-chrome`(100) · `--bt-z-notification`(200) 의 별칭으로 남습니다. 이전에는 둘 다 `1000` 이라 Vanilla 에서 모달과 토스트의 순서를 정할 수 없었고 React 와도 어긋났습니다.

> **Vanilla 소비자 주의**: 모달이 `1000` → `100` 으로 내려갑니다. 페이지에 `101`~`999` 사이의 자기 레이어가 있으면 그 요소가 모달 위로 올라옵니다. 점검 절차와 되돌리는 방법은 [MIGRATION.md](./MIGRATION.md#vanilla-z-index-정렬) 에 있습니다.
>
> `NavBar` 가 `Toast` 와 같은 `notification`(200) 레이어인 것은 기존 값입니다. 의도가 불분명하지만 값을 바꾸면 동작 변경이라 현재 상태를 그대로 노출했습니다.

#### `--bt-sidebar-*` 는 컴포넌트가 아니라 뷰포트에 달려 있습니다

세 변수는 `@media (max-width: 599px)` 안의 `:root` 에서만 정의됩니다. **Sidebar 를 렌더하지 않는 페이지도, `mode="static"`(하단 bar 로 변신하지 않음) Sidebar 도, 폭이 600px 미만이면 값이 존재합니다.** 반대로 데스크탑 폭에서는 Sidebar 가 떠 있어도 정의되지 않습니다.

Sidebar 가 하단 바로 바뀌어 가린 높이는 `--bt-sidebar-inset` 으로 `--bt-bottom-inset` 에 합산됩니다. 옆으로 가린 폭에는 대응 변수가 없으므로, 데스크탑에서 미정의인 것에 대비해 폴백을 두세요.

```css
padding-bottom: var(--bt-sidebar-total-height, 0px);
```

#### 모서리·간격·글꼴 덮어쓰기

`--bt-radius-*` · `--bt-spacing-*` · `--bt-font-family` 는 테마와 무관한 값이지만 사용처가 바꿀 수 있습니다. 컴포넌트 CSS 는 `var(--bt-radius-md, 8px)` 처럼 기본값을 품고 있어 덮어쓰지 않으면 화면이 그대로입니다.

```css
:root {
  --bt-radius-md: 4px;              /* md 모서리를 쓰는 모든 컴포넌트 */
  --bt-spacing-16: 20px;            /* 16px 간격을 쓰는 모든 자리 */
  --bt-font-family: "Inter", sans-serif;
}
```

DS CSS 는 `bigtablet` 레이어 안이라 레이어 밖 `:root` 선언이 특이도와 무관하게 이깁니다. SCSS 에서는 `token.$radius_md` 가 같은 `var()` 문자열이고, 인라인 스타일은 `cssVars.radius.md` · `cssVars.spacing["16"]` · `cssVars.fontFamily`, Tailwind 는 `rounded-bt-md` · `p-bt-16` · `font-bt` 입니다.

- **값이 문자열이라 Sass 산술이 안 됩니다.** `token.$spacing_48 * 2` · `-token.$spacing_4` 대신 `calc(2 * #{token.$spacing_48})` · `calc(-1 * #{token.$spacing_4})` 를 쓰거나, 덮어쓰기를 따라가지 않아도 되는 계산이면 원값 `token.$spacing_base_48` 을 쓰세요.
- **열지 않은 값:** 컨트롤 높이(`controlHeight`)·터치 영역(`tap_target_*`)·아이콘 크기·글자 크기/줄 높이는 사용처마다 달라지면 안 되는 UX 값이라 고정입니다. 간격 토큰을 크기로 쓰던 몇 자리(Timeline 점, DateCalendar 요일 행, ImageCropper 줌 버튼, Table 체크박스 열, Toast 진행 막대, Dropdown 체크 슬롯)도 원값으로 고정했습니다.

#### 번들에 따라 변수 집합이 다릅니다

<!-- css-var-claim: 아래 한 줄이 React entry 의 변수 계열 전부를 주장합니다. scripts/check-css-vars.sh 가 이 줄만 검사하므로 예시 변수명을 이 줄에 두지 말 것 - 예시가 계열을 채워 검사가 무력화됩니다. -->
React 진입점의 `style.css` 는 `--bt-color-*` · `--bt-elevation-*` · `--bt-focus-*` · `--bt-sidebar-*` · `--bt-bottom-nav-*` · `--bt-bottom-inset*` · `--bt-scrollbar-width` · `--bt-z-*` · `--bt-radius-*` · `--bt-spacing-*` · `--bt-font-family` 만 내보냅니다. font-size · line-height 계열 CSS 변수는 **Vanilla 번들에만** 있습니다. React 쪽에서는 SCSS 믹스인(`token.body_medium` 등)을 쓰세요.

#### 문서와 실제가 갈리지 않게 하려면

이 목록은 손으로 관리하면 반드시 낡습니다. 빌드 산출물과 대조하는 절차:

```bash
pnpm build
scripts/check-css-vars.sh
```

문서에 적혔지만 어느 번들에도 없는 변수를 찾아냅니다. CI 의 build 뒤에 `pnpm check:css-vars` 로 돕니다.

### 접근성 토큰 — 하드코딩하지 마세요

포커스 표시와 최소 터치 영역에도 토큰이 있습니다. 존재를 몰라 하드코딩하면 다크 모드에서 포커스 링이 보이지 않는 등의 문제가 실제로 생깁니다.

| 토큰 (SCSS) | CSS 변수 | 값 |
|---|---|---|
| `token.$focus_ring` | `--bt-focus-ring` | 포커스 링 box-shadow (light/dark 각각 대비 확보) |
| `token.$focus_ring_error` | `--bt-focus-ring-error` | 에러 상태 포커스 링 |
| `token.$focus_ring_success` | `--bt-focus-ring-success` | 성공 상태 포커스 링 |
| `token.$tap_target_dense` | — | 32px (데스크탑 인라인 폼) |
| `token.$tap_target_compact` | — | 40px (데스크탑 기본) |
| `token.$tap_target_comfortable` | — | 48px (모바일/터치 기본) |
| `token.$tap_target_spacious` | — | 56px (강조 CTA) |
| `token.$control_height_sm` ~ `_xl` | — | 32 · 40 · 48 · 56px. 위 tap target 의 크기 단계 이름 - 컨트롤·아바타처럼 sm/md/lg 단계가 있는 요소는 이쪽을 씁니다 (TS `controlHeight`) |

```scss
// ✅
&:focus-visible { outline: none; box-shadow: token.$focus_ring; }

// ❌ 다크 테마에서 검정 배경 위 검정 아웃라인 - 보이지 않는다
&:focus-visible { outline: 2px solid #000; }
```

#### 시각적으로만 숨기기 — `visually_hidden`

라이브 리전, 아이콘 버튼의 텍스트 라벨, 스크린리더 전용 표 헤더처럼 **보이지 않되 보조기기에는 남아야** 하는 내용에 씁니다. `display: none` 과 `visibility: hidden` 은 접근성 트리에서도 빠지므로 쓸 수 없습니다.

```scss
.live_region { @include token.visually_hidden; }
.skip_link   { @include token.visually_hidden_focusable; } // 포커스되면 드러남
```

| 믹스인 | 용도 |
|---|---|
| `visually_hidden` | 항상 숨김 |
| `visually_hidden_focusable` | 평소 숨김, `:focus-visible` 에서 드러남 (스킵 링크) |
| `visually_hidden_reset` | 조건부로 숨긴 것을 되돌림 (브레이크포인트·상태에 따라 다시 보여야 할 때) |

> **조건부로 숨겼다면 되돌릴 때 `visually_hidden_reset` 을 쓰세요.** 손으로 되돌리면 속성을 빠뜨립니다 — DS 안에서 실제로 `clip-path` 를 되돌리지 않아 라벨이 계속 잘려 있던 자리가 있었습니다(Sidebar 의 모바일 BottomBar 모드). 짝을 믹스인으로 묶어야 한쪽에 속성이 추가될 때 같이 따라옵니다.

`clip: rect()` 는 deprecated 지만 구형 폴백으로 함께 나갑니다 — `clip-path` 단독은 일부 조합에서 요소가 잘리지 않습니다.

Vanilla 번들은 같은 믹스인으로 만든 `.bt-sr-only` · `.bt-sr-only-focusable` 유틸리티 클래스를 제공합니다.

### 하드코딩 대신 쓸 토큰

소비 앱 SCSS 를 실측한 결과, 토큰이 이미 있는데도 값을 직접 쓴 곳이 많았습니다. 대부분 **토큰의 존재를 몰라서**입니다.

| 하드코딩 | 실측 건수 | 대신 쓸 것 |
|---|---|---|
| `1px` 경계선 | 190 | `@include token.hairline;` (아래) |
| `font-size: 13px` | 29 | `@include token.label_medium;` (또는 `_medium` / `_bold` 변형) |
| hex 색상 | 55 | `token.$color_*` — 목업 일러스트를 제외하면 대부분 위반 |
| `2px` / `6px` 간격 | 61 / 28 | `token.$spacing_2` / `token.$spacing_6` |

#### `hairline` — 1px 경계선

`border: token.$border_width_standard solid token.$color_border_default` 는 `border: 1px solid #E5E5E5` 보다 길어서 실제로 쓰이지 않았습니다. 짧게 쓸 수 있어야 토큰이 채택됩니다.

```scss
.card   { @include token.hairline; }                            // 사방
.header { @include token.hairline(bottom); }                    // 한 면
.active { @include token.hairline(left, token.$color_border_hover); }
```

두 번째 인자로 색을 바꿀 수 있고, 기본값은 `$color_border_default` 입니다. 두께가 2px 이어야 하는 자리(포커스·선택 인디케이터)는 `token.$border_width_indicator` 를 직접 쓰세요.

#### 타이포는 크기가 아니라 역할로

`font-size` 를 직접 쓰지 말고 semantic mixin 을 쓰면 굵기·행간·자간이 함께 따라옵니다.

| 크기 | mixin |
|---|---|
| 28px | `heading_large` · `heading_large_bold` |
| 24px | `heading_medium` · `heading_medium_bold` |
| 20px | `heading_small` · `heading_small_bold` |
| 18px | `title_large` · `title_large_bold` |
| 16px | `body_large` · `title_medium_bold` |
| 15px | `body_medium` |
| 14px | `body_small` · `label_large` |
| **13px** | **`label_medium`** · `label_medium_medium` · `label_medium_bold` |
| 12px | `label_small` |

`@include token.code` 는 13px 고정폭 조합입니다.

#### 한글 줄바꿈 — `wrap_keep_all`

`word-break: break-word` 는 한글을 **어절 중간에서** 끊습니다 (`안녕하세` / `요`). 게다가 표준값이 아니라 `word-break: normal` + `overflow-wrap: anywhere` 와 같게 동작하는 레거시 값이어서, 쓰는 사람이 의도한 `word-break` 를 사실상 지정하지 못합니다.

```scss
.notice { @include token.wrap_keep_all; }
```

`overflow-wrap: anywhere` + `word-break: keep-all` 을 함께 냅니다 — 어절은 지키고, 끊을 수 없는 긴 영문·URL 만 강제로 끊습니다. **텍스트를 줄바꿈하는 모든 자리에서 이것을 쓰세요.** DS 내부의 `Button` · `Toast` · `Tooltip` 도 같은 믹스인을 씁니다.

> `break-word` 가 아니라 `anywhere` 인 이유: 눈에 보이는 줄바꿈 지점은 둘이 같지만 min-content 폭이 다릅니다 — `break-word` 는 최장 단어(실측 122px), `anywhere` 는 한 글자(13px). flex item 의 기본값 `min-width: auto` 는 min-content 아래로 줄지 못하므로 `break-word` 를 쓰면 긴 URL 이 좁은 컨테이너를 넘칩니다(실측 120px 컨테이너에서 98px 초과). `anywhere` 는 `min-width: 0` 을 따로 주지 않아도 넘치지 않습니다.

#### hover 가능 기기에서만 — `hoverable`

터치 기기는 탭한 뒤에도 `:hover` 가 남습니다. 그래서 탭한 항목이 원래 활성 항목과 함께 강조된 채로 남습니다. `&:hover` 를 그대로 쓰지 말고 감싸세요.

```scss
.item {
  @include token.hoverable {
    &:hover { background: token.$color_state_hover_on_light; }
  }
}
```

`@media (hover: hover)` 를 냅니다. 이 조건은 **기본 포인팅 장치**만 봅니다 - 터치 전용 기기(폰·태블릿)에서는 hover 가 빠지지만, 터치스크린 노트북처럼 입력이 섞인 기기에서는 탭한 뒤 강조가 남을 수 있습니다. 앱마다 직접 쓰면 조건이 흩어지니 이 믹스인으로 모으세요.

#### 식별자 판독 — `legible_identifiers`

Pretendard 기본 글자꼴에서 `l` · `I` · `1` 이 거의 같은 모양이고 `0` 과 `O` 도 헷갈립니다. 사용자가 한 글자씩 옮겨 적는 값(아이디·인증코드·시리얼·사업자번호)에는 켜세요.

```scss
.serial { @include token.legible_identifiers; }
```

`TextField` 는 `identifier` prop 으로 같은 처리를 합니다 — 앱이 `.text_field_input` 을 직접 뚫을 필요가 없습니다.

> ⚠️ `legible_identifiers` · `tabular_nums` 는 **둘 다 `font-variant-numeric` 를 건드립니다.** 같은 선택자에 함께 쓰면 뒤에 온 것만 적용됩니다. `legible_identifiers` 에는 `slashed-zero` 가 이미 들어 있으니(그래서 `slashed_zero` 믹스인은 5.0.0 에서 지웠습니다) 따로 더하지 않습니다. 자릿수 정렬까지 필요하면 `font-variant-numeric: tabular-nums slashed-zero` 를 직접 쓰고 `font-feature-settings` 만 따로 주세요.

#### 글자 줄 안의 컨트롤 — `control_in_line`

표 셀처럼 글자 한 줄이 높이를 정하는 자리에 그 줄보다 큰 컨트롤을 두면, 그 행만 커집니다(작은 `Button` 32px · 셀 줄 20px → 행 44 → 57px). 버튼 없는 행 · 스켈레톤과 높이가 어긋나므로, 차이만큼 위아래 여백을 당겨 배치 높이는 줄이 정하게 합니다. 누름 영역은 그대로입니다.

```scss
// ✅ 컨트롤이 `responsive_height` 에 넘기는 값과 같은 토큰 - compact(< 600) 에서 한 단계 커지는 것까지 따라간다
.dispose_button { @include token.control_in_line(token.$control_height_sm); }          // -6px, compact -10px
.row_action     { @include token.control_in_line(token.$tap_target_dense, token.$line_height_24); }

// ❌ 손으로 계산 - 컨트롤 · 줄 높이가 바뀌어도 따라오지 않고, compact 에서 커진 버튼은 다시 행을 키운다
.dispose_button { margin-block: -6px; }
```

당긴 만큼 컨트롤이 부모의 세로 패딩 안으로 들어가므로, 차이의 절반이 그 패딩 이하일 때만 씁니다. compact(< 600)에서는 버튼이 한 단계 커져 당기는 양도 늘어납니다(32px → 40px). `$line_height` 는 그 자리의 실제 줄 높이를 줍니다 - `Table` sm 셀은 `label_medium` 이라 18px 입니다.

| `Table` 크기 | 셀 패딩 · 줄 | 작은 버튼 데스크톱 | 작은 버튼 compact |
|---|---|---|---|
| sm | 8px · 18px | 7px - 들어감 | 11px - **3px 넘침** |
| md | 12px · 20px | 6px - 들어감 | 10px - 들어감 |
| lg | 16px · 24px | 4px - 들어감 | 8px - 들어감 |

compact 에서 sm 표에 버튼을 두면 버튼이 이웃 행 쪽으로 3px 겹칩니다(행 높이는 그대로). 그 폭에서 쓰는 sm 표라면 md 로 올리거나 버튼 대신 `IconButton` · 링크를 씁니다.

#### 스켈레톤

`Skeleton` 의 높이도 토큰입니다 — `token.$skeleton_height_xs`(4px) · `_sm`(8) · `_md`(12) · `_lg`(16) · `_xl`(20). 반경은 `$skeleton_radius_sm/md/lg`.

글자 한 줄을 기다리는 자리는 막대 높이가 아니라 **줄 높이**를 차지해야 도착할 때 아래가 밀리지 않습니다. 감싸개에 `min-height: 1lh` 를 손으로 주지 말고 `@include token.skeleton_line` 을 씁니다(React `variant="line"`, Vanilla `.bt-skeleton--line` 과 같은 믹스인) - 줄 높이 · 기준선은 부모의 타이포를 따릅니다.

> 스케일이 20px 에서 끝나므로 그보다 큰 블록(카드·썸네일 자리)은 스켈레톤 높이 토큰이 아니라 해당 요소의 실제 크기를 쓰세요.

---

## 컴포넌트 마운트 수명

애니메이션이 있는 컴포넌트는 **닫히는 모션이 끝날 때까지 DOM 에 남습니다.** 그래야 페이드아웃이 보입니다. 이 사실이 앱 코드에 영향을 주는 지점이 있습니다.

해당 컴포넌트: `Modal` · `Drawer` · `Popover` · `Tooltip` · `Alert` · `Toast`. `Menu` · `Dropdown` · `Combobox` 는 닫히면 바로 언마운트됩니다(진입 모션만 있습니다).

**children 을 열림 상태와 같은 값으로 감싸지 마세요.** 감싸면 본문만 먼저 사라지고 껍데기가 페이드아웃되어, 닫힘이 두 단계로 보입니다.

```tsx
// ❌ item 이 null 되는 순간 본문만 사라진다
<Modal open={!!item} onClose={close} title="상세">
  {item && <Body item={item} />}
</Modal>

// ✅ 언마운트가 끝난 뒤 비운다
<Modal open={open} onClose={() => setOpen(false)} onExited={() => setItem(null)} title="상세">
  {item && <Body item={item} />}
</Modal>
```

`onExited` 는 현재 `Modal` 과 `Drawer` 만 제공합니다. 다른 컴포넌트에서는 열림 상태와 데이터를 분리해 두고, 데이터는 다음 열림 때 덮어쓰는 편이 안전합니다.

---

## 오버레이 스크롤 잠금과 `--bt-scrollbar-width`

**앱이 할 일: 화면 오른쪽에 고정한 요소(FAB · 툴바)가 있으면 `right` 에 `var(--bt-scrollbar-width, 0px)` 를 더합니다.** 그 밖에는 할 일이 없습니다.

```css
/* 오른쪽 고정 요소 - 잠금 중 사라진 스크롤바 폭만큼 안쪽으로 둡니다 */
.my-fab { right: calc(16px + var(--bt-scrollbar-width, 0px)); }

/* 잠금 상태를 선택자로 쓰고 싶을 때 */
html[data-bt-scroll-locked] .my-floating-toolbar { display: none; }
```

Modal · Drawer · Alert 가 열리면 배경 스크롤을 잠급니다. 잠그는 동안 오른쪽 스크롤바를 치우므로(남기면 그 자리를 딤이 덮지 못해 밝은 띠가 됩니다) 페이지 폭이 스크롤바만큼 넓어집니다. 그 폭이 `:root` 의 `--bt-scrollbar-width` 이고, 잠금 밖에서는 `0px` 이라 `var()` 가 항상 유효합니다.

DS 오버레이와 Toast 는 이 변수로 이미 제자리를 지킵니다 - 열기 전후로 패널 위치가 같습니다. 앱이 직접 고정한 요소만 위처럼 더하면 됩니다.

| 상황 | 잠금이 하는 일 |
| --- | --- |
| 스크롤바(또는 예약된 스크롤바 자리)가 있습니다 | 스크롤바 자리를 풀고, 그 폭만큼 `body` 에 `padding-right` 를 줍니다 |
| 앱이 `html { overflow-y: scroll }` 로 스크롤바를 고정했습니다 | 스크롤바가 남으므로 padding 보정을 되돌립니다 |
| 스크롤바가 화면 폭을 차지하지 않습니다 (macOS 오버레이 스크롤바 · 내부 컨테이너 스크롤) | 아무것도 하지 않습니다 |

React(`style.css`)와 Vanilla(`/vanilla` CSS · JS) 양쪽에 같은 처리가 들어 있습니다. 오버레이를 겹쳐 열면 첫 잠금만 스타일을 바꾸고 마지막 해제만 원래대로 돌립니다.

<details>
<summary>구현 메모 - 왜 이렇게 잠그는가</summary>

**잠금은 `html` 의 `overflow: hidden` 이 맡습니다.** `body` 의 overflow 는 `html` 이 `visible` 일 때만 뷰포트로 전파되므로, 앱이 `html { overflow-y: auto }` 나 흔한 리셋 `html { overflow-x: hidden }`(다른 축을 `auto` 로 만듭니다)을 쓰면 body 만 잠가서는 문서가 그대로 스크롤됩니다 (실측 - 잠금 중 휠로 300 → 300, 해제 뒤 같은 휠로 300 → 800. `scrollTo` 는 `overflow: hidden` 에서도 먹으므로 잠금 확인에 쓸 수 없습니다). `body` 는 잠그는 동안 `overflow: visible` 로 둡니다. `html` 이 `hidden` 이 되면 `body` 의 overflow 가 `body` 상자에 걸리는데, 그때 `body` 가 `hidden` 이면 `body` 가 새 스크롤 상자가 되어 sticky 헤더 · 사이드바가 스크롤된 만큼 위로 밀려납니다(#1043). 앱이 `body` 를 스크롤 상자로 쓰는 경우(`html` · `body` 둘 다 `visible` 이 아님)에만 `body` 도 `hidden` 으로 잠급니다. 잠금 전 인라인 `overflow` 는 축까지 그대로 되살립니다.

**스크롤바 자리를 색으로 흉내내지 않습니다 (3.21.0 에서 바뀜).** 3.17~3.20 은 잠금 동안 스크롤바 자리를 남기고, 딤이 닿지 않는 그 띠를 루트 배경색에 딤을 합성해 칠했습니다. 문서 배경이 단색일 때만 맞는 방법이라, 띠 옆에 흰 표 · 카드가 닿으면(`#F4F4F4` → 122 대 `#FFFFFF` → 128) 경계에 세로선이 남았습니다 (#635). `width: 100vw` 로 넘겨도 스크롤바 자리에는 페인트가 잘립니다 (#580). 그래서 지금은 띠 자체를 만들지 않습니다.

**고정 요소가 움직이는 이유.** 스크롤바 자리를 풀면 `position: fixed` 의 기준 상자(initial containing block)가 그만큼 넓어져, 가운데 정렬한 요소가 그 절반만큼 움직입니다 (#574). DS 오버레이는 자기 컨테이너에 `padding-right: var(--bt-scrollbar-width)` 를 줘서 상쇄합니다 (실측 371 → 371).

중첩 잠금 카운터는 번들마다 이름이 다릅니다 - React `body.dataset.openModals` / Vanilla `body.dataset.btOpenModals`.

</details>

## status 색: 배경용과 텍스트용을 구분합니다

`--bt-color-status-{error,success,warning,info}` 는 **양 테마에서 같은 값**입니다(red-700 계열).
배경과 테두리에는 그대로 쓰지만, **테마에 따라 바뀌는 표면 위의 텍스트로는 쓰지 않습니다** -
다크 표면에서 대비가 무너집니다. 실측(Chromium, `data-theme="dark"`):

| 토큰 | 다크 페이지(#0A0A0A) | 다크 패널(#141414) | `_on_surface` (페이지) |
| --- | --- | --- | --- |
| error | 3.06:1 | 2.85:1 | **7.16:1** |
| success | 3.61:1 | 3.36:1 | **11.36:1** |
| warning | 3.94:1 | 3.67:1 | **11.86:1** |
| info | 2.95:1 | 2.75:1 | **7.79:1** |

그래서 텍스트에는 `--bt-color-status-*-on-surface`(Vanilla `--bt-color-{error,success,warning,info}-text`)
를 씁니다 - 다크에서 400 계열로 바뀝니다. 라이트에서는 두 토큰의 값이 같아 **라이트 렌더는 바뀌지 않습니다.**

| 용도 | 토큰 |
| --- | --- |
| 배경 (filled 버튼, 배지 표면) | `--bt-color-status-error` |
| 테두리 (입력 error 상태) | `--bt-color-status-error` - 비텍스트는 3:1 기준이라 다크에서도 통과 |
| 텍스트 (helper, 제목, outline·text 버튼 라벨) | `--bt-color-status-error-on-surface` |

**warning 아이콘·진행 바는 `--bt-color-status-warning-graphic` 을 씁니다.** 라이트의 `status-warning`(amber-700)은
글자 대비 4.5:1 을 맞춘 값이라, 아이콘·바에 쓰면 갈색으로 보여 error 빨강과 잘 갈리지 않습니다. 그래픽은
3:1 이면 되므로(WCAG 1.4.11) 라이트 amber-600 `#D97706`(흰 배경 3.19:1), 다크 amber-400 `#FBBF24` 를 씁니다.
**글자에는 쓰지 않습니다** - 라이트에서 4.5:1 에 못 미칩니다. 지금은 Toast 의 warning 아이콘·진행 바가 씁니다.

**고정 표면 위의 텍스트는 예외입니다.** brand 표면 위 `--bt-color-brand-on-primary`, 스크림·glass 위
`--bt-color-text-on-dark-*`, status 표면 위 `-on-default`·`-on-container` 는 표면 자체가 테마와
무관하므로 대비가 일정합니다 - 이름이 그 짝을 밝힙니다.

> `pnpm check:dark-text` 가 이 규약을 지킵니다 - 표면 전용 색 토큰이 `color:` 로 쓰이면 실패합니다.
> 문서 예제 a11y 검사는 라이트 테마만 돌아 axe 가 이 결함을 못 잡기 때문에 정적으로 봅니다.

## 자동완성(autofill) 입력칸

크롬/사파리는 자동완성으로 채운 칸에 자체 배경(연한 라벤더)과 글자색을 `!important` 로 강제합니다.
그대로 두면 그 칸만 옆 칸과 다른 색이 되고, 다크 테마에서는 밝은 상자로 튑니다.

공통 CSS 가 이걸 대신 막습니다 (`src/styles/autofill.scss`). **소비자가 따로 할 일은 없습니다** -
컴포넌트를 하나라도 import 하면 공통 CSS 와 함께 실립니다 (`style.css` 를 import 하는 앱도 같습니다).

| 상태 | 배경 | 글자 |
|---|---|---|
| 기본 | `--bt-color-bg-solid` | `--bt-color-text-heading` |
| `variant="filled"` | `--bt-color-bg-solid-dim` (포커스 시 `bg-solid`) | 동일 |
| `disabled` | `--bt-color-bg-solid-dim` | `--bt-color-text-disabled` |

전부 테마 CSS 변수라 라이트/다크가 자동으로 따라옵니다. 규칙이 `input` / `textarea` / `select`
요소 셀렉터라 **DS 컴포넌트로 감싸지 않은 native 입력에도 적용됩니다**.

> UA 배경은 일반 `background-color` 로 이길 수 없어 큰 inset `box-shadow` 로 덮습니다. 그 그림자는
> 네모라서 TextField/Textarea 는 자동완성된 칸에서만 컨테이너에 `overflow: hidden` 을 걸어
> 컨테이너 반경으로 자릅니다(`:has()`). Vanilla(`@bigtablet/design-system/vanilla/style.min.css`)는 입력 요소가 배경과
> `border-radius` 를 직접 갖고 있어 클리핑이 필요 없고, 색 규칙만 동일하게 적용됩니다.

## 문서 사이트

문서 사이트(`site/`)도 `ThemeProvider` 를 쓰지 않고 `document.documentElement` 에 `data-theme` 를 직접 설정합니다. 상단 테마 전환(light/dark/system)은 `bt-docs-theme` 로 저장되고, `index.html` 의 인라인 스크립트가 첫 페인트 전에 적용해 새로고침할 때 색이 깜빡이지 않습니다.
