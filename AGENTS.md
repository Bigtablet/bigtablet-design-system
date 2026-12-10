# AGENTS.md

이 저장소에서 코드를 쓰는 AI 에이전트(Claude Code · Codex · Cursor 등)가 따르는 규약의 원본이다.
`CLAUDE.md` 는 이 파일을 `@AGENTS.md` 로 불러오기만 한다 - 내용은 여기에만 쓴다.

> DS 를 **쓰는 쪽**(소비 앱)의 가이드는 [docs/AGENT_GUIDE.md](./docs/AGENT_GUIDE.md) 다. 이 파일은 DS 를 **만드는 쪽** 규약.

## Project Overview

- **Package**: `@bigtablet/design-system` (버전은 `package.json` 참조)
- **Type**: React 19 component library with TypeScript + Vanilla JS
- **Package Manager**: pnpm@10.34.6 (enforced)
- **Exports** (`package.json` `exports`):
  - React / Next.js (`.`) - 컴포넌트 소스가 `"use client"` 로 시작하고 모듈 빌드(`scripts/build-modules.mjs`)가 파일 맨 앞에 그대로 유지해 Next App Router 와 호환 (별도 `/next` entry 없음)
  - Vanilla JS (`./vanilla`) - for Thymeleaf, JSP, PHP, etc.
  - 줄바꿈 (`./text`) - BalancedText · Sentences 등, 런타임 의존성 없음
  - SCSS 토큰 (`./scss/token`), CSS (`./style.css`), Tailwind v4 토큰 브리지 (`./tailwind.css`)

## Quick Commands

```bash
pnpm install       # Install dependencies
pnpm site          # 문서 사이트 dev 서버 (port 6007, site/)
pnpm build         # Build library (tsup + copy SCSS + Vanilla + tailwind.css + dist/llms)
pnpm dev           # Watch mode development
pnpm test:browser  # a11y(문서 예제 axe) + 레이아웃 테스트, 실제 Chromium
```

## Architecture

```
src/
├── index.ts             # 진입점 (React/Next.js 공용 - 컴포넌트 소스의 "use client" 를 빌드가 유지)
├── styles/              # 도메인별 디자인 토큰 (각 폴더 _index.scss + index.ts)
│   ├── token.scss       # SCSS barrel (@forward all domains) - 소비자 @use 진입점
│   ├── tokens.json      # 토큰 원본 - pnpm tokens 가 각 폴더 _tokens.scss · index.ts 와 _theme-tokens.scss 를 생성
│   ├── theme.scss       # :root / [data-theme="dark"] / @media CSS 변수 (style.css 에 포함)
│   ├── colors/  spacing/  typography/  radius/  elevation/  motion/
│   ├── breakpoints/  opacity/  border-width/  z-index/  skeleton/  a11y/  icon/
│   └── layout/          # SCSS only (no TS)
├── ui/                  # 8 카테고리 폴더 하위에 컴포넌트 폴더
│   ├── display/  feedback/  forms/  general/
│   └── layout/  navigation/  overlay/  system/
├── utils/               # cn + 훅 (use-presence, use-focus-trap, use-reduced-motion, use-listbox-popup, use-safe-layout-effect …)
├── text/                # 한국어 줄바꿈 (`./text` export) - src/utils · src/ui 를 import 하지 않는다 (biome noRestrictedImports)
├── test/                # setup.ts (Vitest)
├── types/               # scss.d.ts
└── vanilla/             # Vanilla JS 패키지 (HTML/CSS/JS)
    ├── bigtablet.scss   # 진입점 - scss/_*.scss 컴포넌트 partial 을 순서대로 @use
    ├── bigtablet.js     # 진입점 - js/*.js (Dropdown, Modal, Alert, Toast …) 를 모아 export
    ├── js/  scss/       # 컴포넌트별 소스 - 빌드가 min.js · min.css 하나씩으로 묶는다
    └── examples/        # HTML 사용 예시
```

## Key Conventions

### Component Files
- All components use `"use client"` directive
- Props interfaces extend HTML element attributes **wrapped in `SafeHTMLProps`** (`src/utils/safe-html.ts`) - `extends SafeHTMLProps<React.HTMLAttributes<HTMLDivElement>>`. 원본 `React.*HTMLAttributes` 를 직접 확장하면 `dangerouslySetInnerHTML` 이 루트로 새고(가이드 W-1-4-6), `src/utils/safe-html.type-test.tsx` 가 `tsc` 에서 실패시킨다. `as` 컴포넌트는 `PolymorphicProps` 가 이미 뺀다
- Standard structure - **폴더 이름은 kebab-case** 로 짓고, 테스트 파일은 그 폴더명을 그대로 쓴다:
  ```
  src/ui/{category}/{component-name}/
  ├── index.tsx                       # Component implementation
  ├── style.scss                      # Global SCSS styles
  └── {component-name}.test.tsx       # Unit tests
  ```
  예: `src/ui/display/data-view/` → `data-view.test.tsx` · `data-view.browser.test.tsx`.
  컴포넌트 이름(`DataView`)이 아니라 **폴더 이름**을 쓴다 - 한 폴더 안의 세 파일이 같은 이름을
  공유하면 목록에서 짝이 바로 보이고, 폴더를 옮길 때 파일명을 따로 고칠 일이 없다.

### Styling (Global SCSS)
- **Global SCSS**: All styles use `style.scss` files (not CSS Modules)
- Import pattern: `import "./style.scss";`
- Class usage: `className="button"` or `` className={`button_variant_${variant}`} ``
- SCSS tokens: `@use "src/styles/token" as token;`
- Never use hardcoded values - always use tokens

### className Pattern
```tsx
const buttonClassName = [
    "button",
    `button_size_${size}`,
    `button_variant_${variant}`,
    isActive && "button_active",
    className ?? "",
]
    .filter(Boolean)
    .join(" ");

// cn() utility also supported:
const buttonClassName = cn(
    "button",
    `button_size_${size}`,
    `button_variant_${variant}`,
    isActive && "button_active",
    className,
);
```

### Design Tokens
Domain-based structure in `src/styles/` (each folder has `_index.scss` + `index.ts`). 값의 원본은 `tokens.json` 이고 `_tokens.scss` · `index.ts` · `_theme-tokens.scss` 는 `pnpm tokens` 생성 파일이다 - 직접 고치지 말 것:
- `colors/` - Brand, background, text, status colors
- `spacing/` - 숫자 스케일 `$spacing_0` ~ `$spacing_128` (0 · 1 · 2 · 3 · 4 · 6 · 8 · 10 · 12 · 16 · 20 · 24 · 32 · 40 · 48 · 64 · 96 · 128 px, 이름 = px 값)
- `typography/` - Font families, heading/body styles
- `radius/` - Border radius values
- `elevation/` - Elevation shadows (level1-5)
- `motion/` - Animation durations and easings
- `z-index/` - Layer priorities
- `breakpoints/` - Responsive breakpoints
- `a11y/` - Accessibility (focus rings, tap targets)
- `icon/` - Icon sizes (xs 14px - xl 32px, lucide-react `size` prop)

### 문서 사이트 (`site/`)
- 컴포넌트 페이지: `site/pages/{slug}.tsx` (DocPage 데이터) + 예제 `site/examples/{slug}/*.tsx`. 예제는 패키지 이름(`@bigtablet/design-system`)으로 import 한다 - 복사해 가는 코드다
- props 표는 `site/props.json` (`site/gen-props.ts` 생성, `pnpm check:props` 가 최신인지 본다). 에이전트 문서 `dist/llms` 는 같은 원본에서 `build:llms` 가 만든다
- 설명은 한국어. 컴포넌트/prop 이름, 코드, `variant` 값 같은 식별자는 원문 그대로 둔다
- `pnpm build:site` → `site-dist/`, `main` 푸시 시 GitHub Pages 로 배포 (`pages.yml`)

### Animation (Required for Interactive Components)

**모든 신규 인터랙티브 컴포넌트는 자연스러운 애니메이션을 기본 포함해야 한다.** 정적 스타일만 작성하지 말 것.

#### 1. Motion 토큰 사용 (절대 하드코딩 X)

```scss
@use "src/styles/token" as token;

// Duration only (easing 따로 조합할 때)
token.$duration_fast        // 0.1s
token.$duration_base        // 0.2s
token.$duration_slow        // 0.3s

// Composite shorthand (duration + ease-in-out 기본 easing 포함)
token.$transition_fast      // 0.1s ease-in-out - color/border 작은 변화
token.$transition_base      // 0.2s ease-in-out - bg/transform 일반 인터랙션
token.$transition_slow      // 0.3s ease-in-out - panel 펼침 등

// Enter/Exit pair (asymmetric - 진입은 부드럽고 퇴출은 빠르게)
token.$transition_enter_fast  // 0.15s easing_enter
token.$transition_enter_base  // 0.2s
token.$transition_exit_fast   // 0.12s easing_exit
token.$transition_exit_base   // 0.15s

// Easing
token.$easing_enter  // cubic-bezier(0.16, 1, 0.3, 1)  - out-expo (감속 진입)
token.$easing_exit   // cubic-bezier(0.4, 0, 1, 1)     - ease-in (가속 퇴출)
```

**⚠️ 중요**: composite 토큰(`$transition_*`)은 easing이 이미 포함되어 있음.
- ✅ `transition: bg token.$transition_base;` (composite 단독)
- ✅ `transition: bg token.$duration_base token.$easing_enter;` (duration + easing 조합)
- ❌ `transition: bg token.$transition_base token.$easing_enter;` (easing 두 번 → CSS 파싱 실패)

#### 2. 인터랙션별 표준 패턴

| 인터랙션 | duration | easing | 적용 속성 |
|---------|----------|--------|----------|
| Hover bg | `transition_fast` | linear | `background` |
| Focus ring | `transition_fast` | linear | `box-shadow` |
| Button press | `transition_fast` | `easing_exit` | `transform`, `bg` |
| Chevron 회전 | `transition_base` | `easing_enter` | `transform` |
| Panel 펼침/닫힘 | `transition_base` | `easing_enter` | `grid-template-rows`, `max-height` |
| Modal/Toast 진입 | `transition_enter_base` | `easing_enter` | `opacity`, `transform` |
| Modal/Toast 퇴출 | `transition_exit_fast` | `easing_exit` | `opacity`, `transform` |
| 오버레이·팝업 진입/퇴출 | `duration_presence` | `easing_presence` (`linear()` 스프링 근사) | `@include token.presence($from)` - `opacity`, `transform` |

#### 3. Height auto transition

`max-height` 트릭 대신 **`grid-template-rows: 0fr → 1fr`** 사용 (modern CSS, height 정확):

```scss
.panel {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows token.$transition_base token.$easing_enter;

  &_open { grid-template-rows: 1fr; }
}
.panel_wrap {
  overflow: hidden;  // 닫힌 상태에서 자식 자르기
  min-height: 0;     // grid item 기본 min-content 해제
}
```

(참고: padding이 있는 content를 panel 직접 자식으로 두면 닫힌 상태에서도 padding만큼 공간 남음 - 반드시 `panel > wrap > content` 구조로.)

#### 4. Reduced motion 필수 준수

WCAG 2.1 SC 2.3.3 - `prefers-reduced-motion: reduce` 사용자 위해 모든 컴포넌트 SCSS 끝에:

```scss
@media (prefers-reduced-motion: reduce) {
  .component_animated_part {
    transition: none;
    animation: none;
  }
}
```

#### 5. React 컴포넌트의 진입/퇴출 애니메이션

모션은 CSS(`token.presence` mixin - 진입은 `@starting-style`, 퇴출은 `[data-state="closed"]` 로의 transition)가 하고,
퇴출이 끝날 때까지 마운트를 붙잡는 건 `usePresence` hook(`src/utils/use-presence.ts`)이 한다. JS 애니메이션 라이브러리는 쓰지 않는다
(react-spring 은 트리 쉐이킹이 안 돼 4.0.1 에서 뺐다). Modal/Drawer/Alert/Toast/Tooltip/Popover 패턴.

```tsx
import { usePresence } from "../../utils";

const panelRef = React.useRef<HTMLDivElement>(null);
// open=false 가 되면 panelRef 의 transition 이 끝난 뒤 false 를 돌려주고 onExited 를 부른다.
const mounted = usePresence(open, [panelRef], onExited);
if (!mounted) return null;
return <div ref={panelRef} className="panel" data-state={open ? "open" : "closed"}>...</div>;
```

```scss
.panel { @include token.presence(scale(0.96)); } // 인자 = 닫힌 상태 transform. 전면 딤에는 주지 않는다
```

퇴출 모션이 필요 없는 팝업(Menu·Dropdown·Combobox)은 `data-state` 없이 `open &&` 로 렌더하면 진입만 돈다.

#### 6. 금지 사항

- ❌ 하드코딩 `transition: 0.2s ease;` (반드시 token 사용)
- ❌ `transition: all` (특정 속성만 명시 - performance)
- ❌ `animation: ... infinite` (loading spinner 외 금지)
- ❌ `height: auto` 직접 transition (안 됨 - grid trick 사용)
- ❌ 1초 이상 transition (지루함)

## Important Files

- `tsup.config.ts` - Build config (설정 넷: 전체 CSS(`dist/index.css`) + 타입(`index.d.ts` · `text.d.ts`) / 모듈 단위 ESM `dist/esm` (후처리 `scripts/build-modules.mjs`) / Vanilla IIFE 압축본(배포)·비압축본(examples 용, 배포 제외))
- `.github/workflows/release.yml` - 태그 기반 배포 (`v*` 태그 → npm publish + GitHub Release)
- `scripts/copy-scss.sh` - Copies SCSS to dist
- `scripts/build-vanilla.sh` - Builds Vanilla CSS/JS
- `.github/workflows/ci.yml` - CI/CD pipeline (test + coverage)

## Documentation

| Document | Description |
|----------|-------------|
| [README.md](./README.md) | 프로젝트 개요 및 빠른 시작 |
| [docs/COMPONENTS.md](./docs/COMPONENTS.md) | 컴포넌트 사용법 · 알아 둘 것 · 구현 계약 (props 표는 `site/props.json`) |
| [docs/MIGRATION.md](./docs/MIGRATION.md) | deprecated prop 마이그레이션 가이드 |
| [docs/THEMING.md](./docs/THEMING.md) | 라이트/다크 테마 시스템 가이드 |
| [docs/VANILLA.md](./docs/VANILLA.md) | HTML/CSS/JS 환경 가이드 |
| [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) | 프로젝트 구조 및 아키텍처 |
| [docs/CONTRIBUTING.md](./docs/CONTRIBUTING.md) | 기여 가이드라인 |
| [docs/TESTING.md](./docs/TESTING.md) | 테스트 작성 가이드 |

## Testing

- **Test Runner**: Vitest (multi-project: `unit` · `browser` · `visual`)
- **a11y Testing**: 문서 사이트 예제마다 axe-core (`site/examples.browser.test.tsx`, `browser` 프로젝트 - headless Chromium)
- **Coverage**: `unit` 프로젝트 기준 - 현재 수치는 [docs/TESTING.md](./docs/TESTING.md#커버리지) (릴리즈 때 CI 가 갱신)
- **Commands**:
  ```bash
  pnpm test              # Run unit tests
  pnpm test:watch        # Watch mode
  pnpm test:coverage     # Coverage report
  pnpm coverage:docs     # 커버리지를 재고 docs/TESTING.md 수치·표를 갱신 (릴리즈 PR 에서 CI 가 자동으로 돈다)
  pnpm tokens            # tokens.json → SCSS·TS·테마 변수 생성 (check:tokens 는 커밋본과 같은지만 본다)
  pnpm check:dark-text   # 표면 전용 색 토큰을 텍스트로 쓰는지 (다크 AA)
  pnpm check:deprecated  # 문서 사이트 예제가 @deprecated prop 을 쓰는지
  pnpm check:filenames   # 테스트 **파일명**이 폴더명과 같은지 (폴더명 자체는 검사 안 함)
  pnpm check:agent-guide # docs/AGENT_GUIDE.md 카탈로그의 prop 이 소스에 있는지
  pnpm exec biome check . # lint·format·import 정렬 - 0 건 유지 (security 그룹·noExplicitAny·noFloatingPromises 는 error)
  pnpm check:props       # site/props.json 이 소스 타입과 같은지
  pnpm check:package     # 배포물 exports - publint(경로 · 필드) + attw(. · ./text 타입). pnpm build 뒤에
  pnpm check:unused      # 안 쓰는 파일 · export · 의존성 (knip.json)
  pnpm test:browser      # 레이아웃 테스트 + 문서 예제 axe (*.browser.test.tsx - 배치·잘림·스크롤 잠금, 실제 Chromium)
  pnpm test:visual       # 시각 회귀 (*.visual.test.tsx) - CI 컨테이너 전용. 의도한 렌더 변경이면 pnpm visual:accept <run-id>
  ```

---

> **Vanilla JS 패키지 (`src/vanilla/`)** 상세 규약(클래스 레퍼런스·HTML 예시·JS API·CSS 변수)은 [src/vanilla/AGENTS.md](./src/vanilla/AGENTS.md) — 해당 디렉터리 작업 시 같이 읽는다 (Claude Code 는 `src/vanilla/CLAUDE.md` 가 불러와 자동 로드).

---

## Git Convention

### Commit Message
```
label: message
```
- 라벨을 앞에, 커밋 내용을 뒤에 작성
- 모두 소문자, 필요시 camelCase 사용
- 메시지는 영문으로 작성하고, 어디서 무엇을 어떻게 했는지 알 수 있도록 작성

### Commit Labels

| Label | Description |
|-------|-------------|
| feat | 추가 기능 개발 / 새로운 코드 추가 |
| fix | 기능/코드 수정 |
| bug | 버그/에러 수정 |
| merge | 브랜치 병합 |
| deploy | 프로젝트 배포 / 관련 문서 작업 |
| docs | 문서 추가/수정 |
| delete | 코드/파일/문서 삭제 |
| note | 주석 추가 / 제거 |
| style | 코드 스타일/구조 수정 |
| config | 기초 설정 파일 / 의존성 / 라이브러리 관련 버전이나 파일 수정 |
| refactor | 코드 리팩토링 |
| etc | 기타 위에 해당하지 않는 경우 |
| tada | 프로젝트 생성 |

### Branch Naming
```
label/domain
```
예시:
- `fix/auth` - 인증 도메인 코드 수정
- `feat/sidebar` - 사이드바 기능 추가
- `style/button` - 버튼 스타일 변경

### Merge Convention
- 병합 커밋 메시지: `merge: <브랜치> (#PR)` - 저장소 기본값이 PR 제목이라 `--subject` 를 꼭 넘긴다
  ```bash
  gh pr merge <N> --merge --delete-branch --subject "merge: <브랜치> (#<N>)" --match-head-commit <sha>
  ```
  `--match-head-commit` 은 PR head 가 내가 확인한 커밋이 아니면 GitHub 가 머지를 거부하게 한다.
- main 배포: `merge: release` (`--delete-branch` 없이 - head 가 `develop`)
- 항상 merge commit - squash · rebase 금지
- **일반 PR**(→ develop): CI 가 모두 통과하고 리뷰 봇 지적을 처리했으면 작성자(에이전트 포함)가 머지한다. 사람 approve 를 기다리지 않는다
- **릴리즈 PR**(develop → main): 사람 approve 를 기다리지 않는다. 사용자가 릴리즈를 지시했으면 CI 가 모두 통과한 뒤 작성자(에이전트 포함)가 머지한다. 지시 없이 에이전트가 릴리즈를 시작하지는 않는다 (2026-11-26 사용자 결정)

### Release & Changelog
**태그 기반 배포** - semantic-release / changeset 미사용. 절차를 명령 순서로 옮긴 것이 `.claude/skills/release/SKILL.md` (`/release`) 다 - 규칙의 원본은 이 섹션. 절차:

> **릴리즈는 develop → main PR 하나로 낸다. `release/X.Y.Z` 브랜치를 따로 파지 않는다.**
> 그게 가능하려면 **develop 에 없는 내용(diff)을 담은 커밋이 main 에 없어야** 한다 (릴리즈 PR 의 merge 커밋 자체는 내용이 없어 괜찮다) - 버전·CHANGELOG 를 main 쪽(release 브랜치)에서 고치면
> develop 이 그걸 모른 채 다음 릴리즈에서 같은 자리를 또 고쳐 충돌하고, 그 충돌을 풀려고 다시 release 브랜치에서
> main 을 먼저 병합하게 된다(3.22.0 ~ 3.25.0 이 그렇게 갈라져 develop 이 `3.21.0` 에 머물렀다 - #706 으로 동기화).

1. **버전·CHANGELOG 는 develop 에 `deploy: X.Y.Z` 커밋 하나로 바로 올린다** - 별도 브랜치·PR 없이. 이 커밋이 2번의 릴리즈 PR 에 그대로 실려 리뷰된다. 담을 것:
   - `package.json` `version` bump. 공개 API 기준은 `package.json` `exports`의 모든 표면 - React export(`src/index.ts`), Vanilla JS/CSS(`/vanilla`), SCSS 토큰·CSS 변수(`/scss/token`, `style.css`).
     - **등급은 "소비자가 고칠 곳을 도구가 짚어 주는가" 로 가른다.** 사내 패키지이고 소비 저장소가 모두 **정확한 버전으로 고정**해 둔다(`"5.1.0"` - `^` · `~` 없음, 2026-11-27 로컬 체크아웃 3곳 확인). 버전을 올려도 저절로 받는 앱이 없으니, 공개 SemVer 처럼 "호환이 깨지면 무조건 major" 로 가를 이유가 없다. 숫자는 **올릴 때 드는 수고의 크기**를 알리는 용도로 쓴다.

       | 등급 | 넣는 것 | 올리는 쪽이 할 일 |
       |------|------|------|
       | **patch** | 결함 수정 · 문서 · 내부 전용(미export) 변경**만** 있는 릴리즈 | 없음 |
       | **minor** | 새 export · prop · 토큰, 의도적 디자인 변경, **타입 체크나 빌드가 전부 짚는** 이름 변경 · 제거 (React prop · export 이름, SCSS 토큰 · 믹스인 - 없는 이름은 `tsc` · sass 가 실패한다) | `tsc --noEmit` · 빌드가 짚는 곳을 고친다 |
       | **major** | **도구가 못 짚는** 호환 파괴 (Vanilla 클래스 · `data-bt-*` · JS 옵션 이름, CSS 변수 `--bt-*` 이름 - 남겨 두면 에러 없이 기본값으로 떨어진다), peer 요구 상향(React · Next major), 화면마다 다시 짜야 하는 구조 개편 | MIGRATION 의 grep 을 돌려 손으로 찾는다 |

     - **이름을 바꾸거나 지우는 릴리즈는 등급과 무관하게** `docs/MIGRATION.md` 에 절을 둔다 - 예전 · 새 이름 표, 미리 세어 볼 grep, 사내 저장소 사용처 수. `site/llms-docs.ts` 의 `AVOID` 에도 넣는다. 별칭은 남기지 않는다 (5.0.0 · 5.2.0).
     - **타입 체크가 못 잡는 자리를 MIGRATION 에 따로 적는다** - 변수에 담아 넘긴 옵션 객체, `vi.mock` 으로 DS 를 가린 테스트의 prop 이름. minor 로 냈어도 이 둘은 손으로 봐야 한다 (5.0.0 `cancelText` 115줄 중 테스트 mock 이 그랬다).
     - **렌더 결과가 바뀌는 변경은** API 가 그대로여도 소비자 화면이 바뀌므로 CHANGELOG 항목 앞에 **`(렌더 변경)` 을 반드시 붙인다** - 등급과 무관하게. 결함 수정(지금 렌더가 틀렸다)은 patch 감, 의도적 디자인 변경(틀리지 않았는데 다르게 바꾼다)은 minor 감이다.
     - **한 주기에 모인 변경은 릴리즈 하나로 묶고, 그중 가장 높은 등급으로 낸다 - patch 를 따로 쪼개 내지 않는다.** 결함 수정과 minor 감이 같이 있으면 minor 하나다. 분리를 먼저 권하지 않는다 (3.23.0·3.25.0 - 사용자 결정)
     - 소비 저장소가 범위(`^` · `~`)로 받기 시작하면 이 표는 맞지 않는다 - 그때는 이름 변경 · 제거를 major 로 되돌린다.
   - `CHANGELOG.md` 맨 위에 새 버전 섹션 추가 (아래 양식, semver 내림차순 유지).
   - 커버리지 수치는 손대지 않는다 - 2번의 릴리즈 PR 이 열리면 CI(`.github/workflows/coverage-docs.yml`)가 `pnpm coverage:docs` 로 다시 재서 `docs: refresh coverage figures` 커밋을 develop 에 올린다. 그 커밋도 릴리즈 PR 에 그대로 실린다.
2. **릴리즈 PR** - head `develop` → base `main`, 제목 `merge: release` (head 가 `develop` 이라 "PR 제목 = 브랜치명" 의 예외 - Merge Convention 의 `main 배포` 규칙을 따른다).
   - 이번 릴리즈에 담긴 이슈 번호를 `## 작업 개요` 에 나열한다 (기록용). 이슈는 이미 각 PR 이 develop 에 머지될 때 닫혀 있다 - 아래 "이슈 닫기" 참고. 배포 후 Dependabot 알림처럼 main 반영이 필요한 것만 실제로 닫혔는지 확인한다.
   - 리뷰에서 고칠 게 나오면 develop 에 커밋하면 릴리즈 PR 에 자동으로 따라온다.
3. CI 가 모두 통과하고 **notiiv 사전 적용**(배포할 빌드를 `pnpm pack` 으로 notiiv 에 설치해 lint · 테스트 · 빌드, 명령은 스킬 4번)에서 DS 결함이 나오지 않으면 **merge commit 으로 머지** - approve 는 기다리지 않는다, 사용자가 릴리즈를 지시한 경우 에이전트가 머지한다 (squash·rebase 금지 - main 에 develop 에 없는 커밋이 생겨 다시 어긋난다).
   squash 는 저장소 설정에서 꺼 두었다(2026-10-01). **rebase merging 은 설정상 아직 켜져 있으니** 머지 버튼 드롭다운이 "Create a merge commit" 인지 확인한다 - rebase 로 머지하면 develop 커밋이 새 SHA 로 main 에 복제돼 `git log origin/develop..origin/main` 에 내용 있는 커밋으로 잡힌다.
4. main 에서 `git tag -a vX.Y.Z -m "vX.Y.Z"` → `git push origin vX.Y.Z`.
5. `release.yml`(GitHub Actions)이 `npm publish --provenance` + GitHub Release 자동 생성.

> **hotfix 로 main 에 직접 넣은 변경이 있으면** 배포 직후 head `main` → base `develop` PR(`merge: main`)로 되돌려 넣는다.
> 남겨 두면 위의 "develop 에 없는 내용을 담은 main 커밋" 이 다시 생긴다. 확인: `git log --oneline origin/develop..origin/main` 에 merge 커밋 외 내용이 없어야 한다.

> **미결 항목은 릴리즈를 시작하기 전에 꺼낸다.** 보류한 것·설계 판단이 필요한 것·리뷰가 남긴
> 후속 항목이 있으면 **릴리즈 PR 을 올리기 전에** 대화로 먼저 알리고, 이번 릴리즈에 넣을지
> 확인하거나 이슈로 등록해 둔다. 그 시점에는 "이번에 넣자 / 다음에" 를 고를 수 있다.
>
> **태그를 푸시한 뒤의 보고에는 검증 결과와 이번 릴리즈로 닫힌 이슈만 쓴다.** 남은 후속 항목·열린
> 이슈 번호·다음 작업 제안은 한 줄도 넣지 않는다. 배포가 끝난 뒤 꺼내면 소비자가 이미 받은
> 뒤라 고를 여지가 없고, 그 보고는 정보가 아니라 뒤늦은 통보가 된다.

**CHANGELOG.md 양식** - 릴리즈 노트와 동일한 주요 업데이트를 미러링:
```text
## [X.Y.Z](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/vX.Y.Z) - YYYY-MM-DD
- 핵심 변경 1
- 핵심 변경 2
```
- 주요 업데이트 불릿만 - 커밋 본문/Co-Authored-By/이슈 링크 덤프 금지.
- 렌더 결과가 바뀐 항목은 `- (렌더 변경) ...` 로 시작한다 - 결함 수정이든 의도적 변경이든, 소비자가 화면 확인이 필요한 줄을 한눈에 찾게.
- 롤백한 버전은 CHANGELOG·Release 양쪽에서 제외.

**GitHub Release 노트는 조직 공통 양식 필수** - 모든 릴리즈 노트는 한글 작성, title = 버전명만(예: `v3.3.0`). CHANGELOG의 해당 버전 주요 업데이트를 그대로 사용. `--generate-notes` 자동 PR 목록은 양식에 안 맞으니 아래로 교체 (제목 = `Design System of Bigtablet, Inc.`, `##` 제목과 `####` 사이 빈 줄 없음):
```text
## Design System of Bigtablet, Inc.
#### 주요 업데이트
- 핵심 변경 1
- 핵심 변경 2
```
> 태그/버전 규칙은 조직 [버저닝 원칙](https://app.notion.com/p/Version-Convention-25eef4b5605c805aa8a6fc929b5ec848?pvs=21)을 따른다.

---

## Agent Workflow

When a user requests feature development or modifications, follow this workflow:

### 1. Create Issue (if requested)

작업 유형에 맞는 Issue 템플릿을 선택합니다:
- **Task**: `[TASK]` (labels: Fix) - 작업 개요, TO DO, 전달할 추가 이슈
- **Feature Request**: `[FEATURE]` (labels: Feature) - 기능 개요, 세부 기능, 기능 플로우, TO DO
- **Bug Report**: `[BUG]` (labels: Bug) - 버그 개요, 버그 내용, 재현 경로, TO DO
- **Security Report**: `[SECURITY]` (labels: Bug, Hotfix) - 보안 이슈 개요, 관련 CVE, TO DO

### 2. Create Branch
이슈에 **연결된 브랜치**로 만든다 - 이슈의 Development 칸에 브랜치가 뜨고, 그 브랜치로 PR 을 열면 PR 이 그 자리에 뜬다.
```bash
gh issue develop <이슈번호> --base develop --name label/domain --checkout
# Example: gh issue develop 885 --base develop --name docs/issue-closing --checkout
```
`git checkout -b` 로 만든 브랜치는 이슈와 연결되지 않는다. 이미 만든 PR 을 이슈에 붙이는 API 는 없어 사이드바에서 손으로 연결해야 한다.

**이슈 닫기** - 연관 PR 이 develop 에 머지되면 그 이슈를 **바로** 닫는다. 릴리즈까지 기다리지 않는다.
```bash
gh issue close <이슈번호> --reason completed --comment "#<PR> 로 develop 에 머지 완료."
```
`Closes #N` 키워드로는 닫히지 않는다 - GitHub 은 PR 이 기본 브랜치(main)를 향할 때만 키워드를 해석해서, develop 대상 PR 에서는 링크도 생기지 않고 머지해도 아무 일이 없다. 그래서 예전에는 릴리즈 PR 본문에 `Closes` 를 모아 main 머지 때 닫았는데, 끝난 이슈가 릴리즈까지 열려 있어 무엇이 남았는지 헷갈렸다 (#885). Dependabot 알림처럼 main 반영 후에야 실제로 해결되는 건 닫을 때 그 사실을 코멘트에 적는다.

### 3. Implement Changes
- Follow Global SCSS convention (`style.scss`)
- Use design tokens (`src/styles/token`)

### 4. Commit
바꾼 경로만 스테이징한다 - 전체 스테이징(`-A` · `.` · `commit -a`)은 다른 세션의 미커밋 파일을 끌고 온다. 이를 막는 훅은 이 저장소가 아니라 작업자 PC 의 Claude Code 설정에 있어, 훅이 없는 환경에서는 규칙으로 지킨다(저장소의 훅은 `.husky` 의 `pnpm test` · commitlint 둘뿐이다).
```bash
git add src/ui/forms/switch/index.tsx src/ui/forms/switch/style.scss
git commit -m "label: commit message" -m "Co-Authored-By: <에이전트 이름> <noreply@...>"
```
- 제목은 100자 이하 (commitlint). `--no-verify` 금지 - commitlint 를 건너뛰면 CI 에서 걸려 force push 없이는 못 고친다
- push 는 커밋과 따로: `git fetch -q && git rebase -q origin/<branch>` 후 `git push`. force push 는 하지 않는다

### 5. Create PR (if requested)
- **Base branch**: `develop` (NOT main!)
- **PR title**: Same as branch name
- **PR body**: Write in Korean
- **Label**: 브랜치 접두사에 대응하는 라벨 1개 (아래 표)
- **Assignee**: PR 작성자 본인 (`@me`)

#### 브랜치 접두사 → PR 라벨 매핑

| 브랜치 접두사 | 라벨 |
|--------------|------|
| `feat` | `Feature` |
| `fix`, `style`, `refactor`, `config`, `delete`, `note`, `etc` | `Fix` |
| `bug` | `Bug` |
| `docs` | `Docs` |
| `deploy`, `develop`, `main` | `Deploy` |

접두사는 위 Commit Labels 표에 있는 것만 쓴다 - `ci/` 는 없다(워크플로 변경은 `config/`). `develop`·`main` 은
접두사가 아니라 릴리즈 PR(develop → main)·동기화 PR(main → develop)의 head 브랜치 이름이다.

> `.github/workflows/pr-labeler.yml` 이 PR open/reopen/edit 시 위 매핑을 **자동 적용**하고,
> 담당자가 비어 있으면 작성자를 자동 지정한다. 아래 `--label` / `--assignee @me` 는
> 워크플로가 안 돌거나(예: 워크플로 자체를 바꾸는 PR) 늦게 붙는 경우를 위한 이중 안전장치다.
> 이미 붙은 라벨은 워크플로가 제거하지 않으니 수동 지정과 충돌하지 않는다.
> 봇(dependabot 등) PR 은 assignee 가 될 수 없어 담당자 지정 대상에서 제외된다.

```bash
gh pr create --base develop --title "label/domain" \
  --label "Feature" --assignee @me --body "$(cat <<'EOF'
## 작업 개요

이슈 #000 - 무엇을 왜 했는지 한두 문단.

## 작업한 내용

- [x] 작업1
- [x] 작업2

## 검증

- 테스트/빌드/실측 결과

## 전달할 추가 이슈

- 이슈1

EOF
)"
```

#### PR 본문 섹션 규칙

**섹션 제목은 위 네 개를 그대로 쓴다.** 순서도 고정.

| 섹션 | 필수 | 내용 |
|------|------|------|
| `## 작업 개요` | 필수 | 이슈 번호 + 무엇을 왜. 한두 문단 |
| `## 작업한 내용` | 필수 | `- [x]` 체크박스 목록 |
| `## 검증` | 권장 | 테스트 수, 빌드, 실측치 |
| `## 전달할 추가 이슈` | 선택 | 후속/미결 항목 |

자주 하는 실수:

- ❌ `## 제목` 자리에 임의의 제목을 넣기 (`## Modal 이슈 6건 + 문서`). 제목은 PR title 이 이미 담당한다 - 본문 첫 섹션은 **`## 작업 개요`** 다
- ❌ 섹션 제목을 바꾸거나(`## 변경 사항`) 새로 만들기
- ❌ `## 작업한 내용` 을 산문으로 쓰기 - 체크박스 목록이다. 배경 설명은 `## 작업 개요` 로
- `## 작업 개요` 에 이슈 번호(`이슈 #000`)를 적는다. `Closes #000` 은 develop 대상 PR 에서 아무 효과가 없다 - 이슈는 머지 후 손으로 닫는다 (Agent Workflow 2번)

### Important Notes
- Always create PRs targeting `develop` branch
- Write PR body in Korean
- 라벨/담당자를 항상 확인 - 워크플로가 자동으로 붙이지만 누락 시 수동 보정
- Create issues first if needed and link them to PR
- 머지 조건은 위 Merge Convention (일반 PR · 릴리즈 PR 모두 CI 통과 후 작성자 머지 - 릴리즈는 사용자가 지시했을 때만 시작한다)

---

## 코드 리뷰 응대 규칙 (AI Assistant)

PR 에 리뷰 봇/리뷰어(`@coderabbitai`, Claude 리뷰, 사람 리뷰어)가 코멘트를 달면 AI 어시스턴트는 **항상** 다음을 수행한다:

1. **재확인** - 지적 사항을 현재 소스로 검증한다. `실재 / 무관 / 이미수정` 판정 후 움직인다. 봇 지적이라고 무조건 따르지 않는다.
2. **수정** - actionable 한 지적은 반영한다. 보류 시 그 이유를 답글에 명시한다.
3. **답글 (멘션 필수)** - 처리한 각 인라인 코멘트(`comment_id` 가 있는 것)마다:
   - 리뷰어를 **반드시 멘션** (`@coderabbitai` 등) - 봇이 학습·추적할 수 있도록.
   - 무엇을 바꿨는지(또는 왜 안 했는지) 한 줄 + 반영 커밋 해시.
   - `gh api repos/{owner}/{repo}/pulls/{pr}/comments/{comment_id}/replies -X POST -f body='...'` 사용.
4. **resolve** - 처리 완료한 thread 는 GraphQL `resolveReviewThread` mutation 으로 닫는다.
   변수 바인딩(`-f`) 사용 - 문자열 보간보다 안전 (injection 방지):
   ```bash
   gh api graphql -f query='mutation($threadId: ID!) { resolveReviewThread(input: {threadId: $threadId}) { thread { isResolved } } }' -f threadId="PRRT_..."
   ```
   `threadId` 는 REST 의 `comment_id` 가 아닌 GraphQL 노드 ID(`PRRT_` 접두사) - `pullRequest.reviewThreads` 쿼리의 thread `id` 필드로 얻는다 (`comment_id` → thread 매핑).
5. **skip 기준** - acknowledgment-only(감사/확인 답신) / status notice(`comment_id` 없는 봇 공지, 예: CodeRabbit 한도, 빌드 상태) 는 답글·resolve 불필요. 답글 루프 방지.

> CodeRabbit 은 `.coderabbit.yaml` 로 `develop` 대상 PR 도 자동 리뷰된다.
