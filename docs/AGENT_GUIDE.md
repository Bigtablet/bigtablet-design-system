# Bigtablet Design System - Agent Guide

> Prompt-ready reference for AI coding agents building UIs with `@bigtablet/design-system@^5`. Load this file as context before generating any component code.

**Version:** 5.x - for the exact props of your installed version, see "Checking what a version gives you" below
**React:** 19+ required
**Bundle:** Pure React (`@bigtablet/design-system`) or Vanilla JS (`@bigtablet/design-system/vanilla`)

---

## Philosophy

- **Token-first.** Never hardcode colors, spacing, radius, or shadows. Always reference tokens.
- **Dark mode is mandatory.** Every UI must work in both themes. Tokens auto-flip via `[data-theme="dark"]` or `prefers-color-scheme`.
- **Components compose.** Build pages from `Container > Section > Stack/Grid > primitives`. Don't reach for raw `<div>` styling.
- **Accessibility is non-negotiable.** Buttons need labels, modals trap focus, interactive elements have `:focus-visible` rings.

---

## Public surface — what you may rely on

| Surface | Stable? | Notes |
| --- | --- | --- |
| Exported components and their props | **Yes** | TypeScript types are the contract. A prop can be removed or renamed in a minor — only after a `@deprecated` period or when passing it already broke a rule — with a [MIGRATION.md](https://github.com/Bigtablet/bigtablet-design-system/blob/main/docs/MIGRATION.md) section giving the replacement |
| SCSS tokens (`@bigtablet/design-system/scss/token`) | **Yes** | Added in minors. A removal can also ship in a minor, with a MIGRATION.md section |
| CSS variables (`--bt-*`) from `style.css` | **Yes** | The Vanilla bundle defines a subset — see the Spacing section |
| Vanilla `bt-*` classes (`/vanilla`) | **Yes** | That bundle's whole API is its classes |
| **React DOM structure and `component_part` classes** | **No** | `.modal_panel`, `.textarea_container`, `.text_field_input` … internal. They move in patches |

### Do not style DS internals from your app

Reaching into a React component's DOM — overriding `.textarea_container`, shaving a
radius, wrapping the component to add a focus ring — breaks silently. There is no type
error when a class is renamed; only the screen changes. Three of these were live in one
consumer app at once (Bigtablet/bigtablet-design-system#544).

**If you have to reach inside, the component is missing a prop.** File an issue with the
markup you had to write. `Textarea`'s `toolbar` slot exists because a formatting bar
needed the border, radius, and `:focus-within` that only the internal container had.

### Checking what a version gives you

```bash
# props your installed version actually has
grep -A30 "interface TextareaProps" node_modules/@bigtablet/design-system/dist/index.d.ts

# what changed, and which lines need a visual check
#   entries starting with "(렌더 변경)" alter rendering with no API change
# CHANGELOG is not in the npm package - read it on GitHub:
# https://github.com/Bigtablet/bigtablet-design-system/blob/main/CHANGELOG.md  (or the releases page)
```

---

## Install & Bootstrap

```bash
pnpm add @bigtablet/design-system react@^19 react-dom@^19 lucide-react
```

```tsx
// app entry - providers wrap the tree once
import {
  ThemeProvider,
  AlertProvider,
  ToastProvider,
} from "@bigtablet/design-system";
// no CSS import - components bring their own CSS and the shared theme variables (4.0.1+)

export default function RootLayout({ children }) {
  return (
    <ThemeProvider defaultMode="system">
      <AlertProvider>
        <ToastProvider>{children}</ToastProvider>
      </AlertProvider>
    </ThemeProvider>
  );
}
```

Providers needed:
- `ThemeProvider` - required for runtime dark mode toggle via `useTheme()`. If you only need OS-preference-based dark mode, you can omit it (CSS handles it).
- `AlertProvider` - required for `useAlert()` confirmation dialogs.
- `ToastProvider` - required for `useToast()` snackbar notifications. Toasts sit bottom-right by default; pass `placement="top-right"` when a fixed bottom UI (cookie banner, chat button) would cover them.

---

## Design Tokens

Always reference tokens - never inline a hex value.

Two surfaces, and they are **not** interchangeable:
- **SCSS tokens** (`@use "@bigtablet/design-system/scss/token" as token;` → `token.$spacing_16`) - the full set. Use these in your SCSS.
- **CSS custom properties** - read them with `var()` in consumer CSS. `--bt-radius-*` / `--bt-spacing-*` / `--bt-font-family` are emitted by both bundles and can be overridden on `:root`; font-size / line-height CSS vars exist only in the Vanilla bundle. Full contract incl. runtime behaviour: [THEMING.md](https://github.com/Bigtablet/bigtablet-design-system/blob/main/docs/THEMING.md#레이아웃런타임-계약-변수).

<!-- css-var-claim: 아래 한 줄이 React entry 의 변수 계열 전부를 주장한다. scripts/check-css-vars.sh 가 이 줄만 검사하므로 예시 변수명을 이 줄에 두지 말 것 - 예시가 계열을 채워 검사가 무력화된다. -->
The React entry's `style.css` emits only `--bt-color-*`, `--bt-elevation-*`, `--bt-focus-*`, `--bt-sidebar-*`, `--bt-bottom-nav-*`, `--bt-bottom-inset*`, `--bt-scrollbar-width`, `--bt-z-*`, `--bt-radius-*`, `--bt-spacing-*`, `--bt-font-family`.

### Color tokens

| Token | Light | Dark | When to use |
|-------|-------|------|-------------|
| `--bt-color-bg-solid` | #FFFFFF | #0A0A0A | Page/card background |
| `--bt-color-bg-solid-dim` | #F4F4F4 | #141414 | Elevated surface (panels, dimmed sections) |
| `--bt-color-text-heading` | #121212 | white 95% | Primary headings, body emphasis |
| `--bt-color-text-body` | #444444 | #B3B3B3 | Body text, descriptions |
| `--bt-color-text-caption` | #6F6F6F | #808080 | Captions, helper text, placeholders |
| `--bt-color-border-default` | #E5E5E5 | #333333 | Card borders, dividers |
| `--bt-color-border-hover` | #B3B3B3 | #777777 | Hover state borders |
| `--bt-color-border-input` | #777777 | #777777 | Input field borders (3:1+, WCAG 1.4.11) |
| `--bt-color-border-input-hover` | #333333 | #B3B3B3 | Input field hover borders |
| `--bt-color-brand-primary` | #121212 | #121212 (same) | Brand surfaces that stay dark in both themes (Button filled does NOT use this - it uses `accent-default`) |
| `--bt-color-brand-on-primary` | white | white (same) | Text on `brand-primary` |
| `--bt-color-accent-default` | #121212 | #FFFFFF | Indicators that flip in dark (checked checkboxes, active progress) |
| `--bt-color-accent-on-surface` | white | #121212 | Text/icon on top of `accent-default` |
| `--bt-color-status-success` | green | green (same) | Success states |
| `--bt-color-status-warning` | amber | amber (same) | Warning states |
| `--bt-color-status-error` | red | red (same) | Error states, destructive actions |
| `--bt-color-status-info` | blue | blue (same) | Informational states |
| `--bt-color-state-hover-on-light` | alpha black 5% | alpha white 8% | Hover overlay on light/elevated surface |
| `--bt-color-state-focus-on-light` | alpha black 8% | alpha white 12% | Focus overlay |
| `--bt-color-state-pressed-on-light` | alpha black 12% | alpha white 12% | Pressed overlay |

**Key distinction:** `brand-primary` stays dark in both themes. `accent-default` FLIPS to white in dark mode - Button filled and indicators use it so they keep contrast against the page bg. Pick the right one for the context.

### Spacing

SCSS: `$spacing_0` … `$spacing_128`. Scale: 0, 1, 2, 3, 4, 6, 8, 10, 12, 16, 20, 24, 32, 40, 48, 64, 96, 128.

`$spacing_64` / `_96` / `_128` are layout rhythm - screen-level block padding (`Section`), not padding inside a component. `$spacing_10` exists because dense controls (pagination, nav-bar, tooltip) share a `6px 10px` pair.

Every step has a CSS var (`--bt-spacing-0` … `--bt-spacing-128`) in both bundles, and `$spacing_*` compiles to `var(--bt-spacing-N, Npx)` so app overrides on `:root` flow into DS components. Because the SCSS value is a `var()` string, do Sass math inside `calc()` (`calc(2 * #{token.$spacing_48})`), or use the raw `$spacing_base_*` number for fixed sizes. Don't use spacing for control heights or tap targets - those are fixed UX values.

### Radius

SCSS: `$radius_none` (0), `$radius_xs` (4px), `$radius_sm` (6px), `$radius_md` (8px), `$radius_lg` (12px), `$radius_xl` (16px), `$radius_full` (9999px).

Every step has a CSS var (`--bt-radius-none` … `--bt-radius-full`) in both bundles; `$radius_*` compiles to `var(--bt-radius-*, <px>)`. Raw numbers: `$radius_base_*`.

### Elevation

`--bt-elevation-level1` through `-level5`. Light = subtle dark drops. Dark = stronger blacks with larger spread for visibility on the near-black canvas.

### Motion

```scss
$transition_fast    // 0.1s ease-in-out - color/border micro-changes
$transition_base    // 0.2s ease-in-out - bg/transform normal interactions
$transition_slow    // 0.3s ease-in-out - panel expansion
```

Easing pair for entrance/exit:
- `$easing_enter` - `cubic-bezier(0.16, 1, 0.3, 1)` (out-expo)
- `$easing_exit` - `cubic-bezier(0.4, 0, 1, 1)` (ease-in)

Composite shorthands `$transition_enter_*` / `$transition_exit_*` already include easing - do NOT add another easing or CSS parse fails.

### Inline style usage

**Prefer a `style.scss` rule with SCSS tokens.** It is the only place where every token - colour *and* spacing - is available by name:

```scss
// ✓ Best - both colour and spacing come from tokens
.my-panel {
  background: token.$color_bg_solid_dim;
  padding: token.$spacing_16;
}
```

Reach for an inline style only when the value is genuinely dynamic (computed at runtime). Then:

```tsx
// ✓ OK - --bt-color-* IS emitted by the React entry's style.css
<div style={{ background: "var(--bt-color-bg-solid-dim)" }} />

// ✓ Same, typed - cssVars mirrors colors / elevation / a11y focus rings / radius / spacing as var() strings
<div style={{ background: cssVars.colors.bg.solidDim, padding: cssVars.spacing["16"] }} />

// ✗ Avoid - colors.* / elevation.* are fixed light values and stay light in dark mode
<div style={{ background: colors.bg.solidDim }} />

// ✗ Never - hardcoded hex breaks dark mode
<div style={{ background: "#F2F5F8" }} />

// ✗ Avoid - bare number ignores app overrides of --bt-spacing-16
<div style={{ padding: 16 }} />
```

---

## Dark Mode Rules

1. **Trigger:** `[data-theme="dark"]` attribute on `<html>` (via `ThemeProvider`) OR system `prefers-color-scheme: dark`. Both work automatically.

2. **Use adaptive tokens for theme-aware UI.** Most tokens auto-flip. Hardcoded hex breaks dark mode.

3. **Indicator color rule:**
   - If element must be **black in light AND dark** → `brand-primary`
   - If element should be **black in light, white in dark** (e.g., checkbox checked bg) → `accent-default`
   - Pair `accent-default` with `accent-on-surface` for the foreground (auto-inverts)

4. **Panel elevation in dark mode:**
   - Page bg: `bg-solid` (#0A0A0A)
   - Elevated panel (dropdown, menu, modal): use the conditional pattern below

   ```scss
   .my-panel {
     background: var(--bt-color-bg-solid);  // white in light

     [data-theme="dark"] & {
       background: var(--bt-color-bg-solid-dim);  // #141414 (lighter than canvas)
     }
     @media (prefers-color-scheme: dark) {
       :root:not([data-theme]) & {
         background: var(--bt-color-bg-solid-dim);
       }
     }
   }
   ```

5. **Hardcoded whites/darks are allowed for intentional fixed surfaces:**
   - Hero `overlay="dark"` (always dark gradient)
   - Tooltip body (`accent-strong` token already handles theme)
   - Destructive red modal buttons

   Everything else: tokens.

6. **`color-scheme: dark`** is already set on `[data-theme="dark"]` root - browser native UI (scrollbars, form controls) adapts automatically.

---

## Component Catalog

Organized by category. **Always** import from the package root (`@bigtablet/design-system`). The only other React entry is `@bigtablet/design-system/text` (`BalancedText` and the other line-breaking exports). Non-React pages use the Vanilla entries `@bigtablet/design-system/vanilla` (`/vanilla/bigtablet.min.js`, `/vanilla/style.min.css`) - see [Vanilla JS Bundle](#vanilla-js-bundle). Never deep paths into `dist/`.

### Forms

| Component | Purpose | Key props |
|-----------|---------|-----------|
| `Button` | Primary action button. | `variant` (filled/outline/tonal/text), `size` (sm/md/lg/xl), `danger`, `radius`, `leadingIcon`, `trailingIcon`, `fullWidth`, `isLoading` |
| `IconButton` | Icon-only button. | `variant` (text/filled/tonal/outline), `size` (sm/md/lg), `icon`, `aria-label` (required) |
| `CopyButton` | Copy-to-clipboard button: shows "copied" for 2s and announces via hidden `role="status"`. Hook: `useClipboard()` → `{ copy, status, error, reset }`; `copyText()` one-shot. Falls back to `execCommand` (in-app browsers, http). | `text` (string or fn), `label`/`copiedLabel`/`failedLabel`, `iconOnly` (label = accessible name), `aria-label` (name apart from the visible label - give each of many buttons its own), `size`, `variant`, `resetAfter`, `onCopy`, `onError`. |
| `TextField` | Single-line text input with label. | `label`, `placeholder`, `supportingText`, `invalid`, `size`, `leadingIcon`/`trailingIcon` (decorative only - `aria-hidden`), `leadingAction`/`trailingAction` (focusable content), `showPasswordToggle` + `passwordToggleLabels` (app-injected i18n), `clearable`, `onValueChange`, `imeStrategy` (delayed/immediate - use `immediate` for live search w/ Korean IME) |
| `Textarea` | Multi-line text input. | `label`, `placeholder`, `supportingText`, `invalid`, `size`, `rows`, `minRows`/`maxRows` (auto-grow), `maxLength` + `showCounter`, `resize` (none/vertical/both), `onValueChange`, `imeStrategy`. Same tokens/visuals as TextField. |
| `Checkbox` | Boolean selection. | `checked`, `indeterminate`, `disabled`, `invalid`, `label`, `size` (sm/md/lg, default md) |
| `Radio` | Single choice. | `value`, `checked`, `name`, `size`, `label`. Standalone, or auto-wired inside `RadioGroup`. |
| `RadioGroup` | Groups `Radio`s via Context. | `value`/`defaultValue`/`onValueChange`, `name` (auto), `label`, `supportingText`, `invalid`, `size`, `orientation` (vertical/horizontal), `disabled`. Children = `Radio value=...`. |
| `SegmentedControl` | One value from 2-5 short options on one line (currency, locale, period). Not for panel switching (use `Tabs`). | `items` (`{ value, label?, icon?, "aria-label"?, disabled? }[]`), `value`/`defaultValue`/`onValueChange` (generic `T extends string`), `size` (sm/md/lg), `fullWidth`, `disabled`, `required`, `name`. Needs `aria-label` or a `Field`. |
| `FilterBar` | List-page filter form: field grid with submit or instant-apply mode. Holds no filter state. | `children` (fields), `submitMode` (`submit` default or `instant` without search button), `onSubmit` (submit mode), `onReset` (shows reset), `canSubmit`, `canReset`, `isLoading`, `disabled`, `submitLabel`/`resetLabel`, `fieldMinWidth` (default 200). Renders `<form role="search">` - give it `aria-label`. Fits `DataView` `toolbar.filters`. |
| `Switch` | On/off switch (`role="switch"`). Named `Toggle` before 5.0.0. | `aria-label` (required), `checked`/`onCheckedChange`, `size` (sm/md/lg, default md), `disabled` |
| `Dropdown` | Value-selection menu. | `options` (each `{ value, label, supportingText?, leadingIcon?, disabled?, showDivider? }`), `value`, `onValueChange`, `label`, `placeholder`, `size`. Block-level - fills parent. |
| `Combobox` | Async search-and-pick input. | `onSearch` (returns `Promise<ComboboxOption[]>`), `value`/`defaultValue`/`onValueChange` (`null` clears - Backspace on an empty query), `defaultOptions`, `debounceMs` (default 250), `placeholder`, `emptyMessage`, `idleMessage`, `renderOption`, `size`, `fullWidth`, `disabled`. |
| `TagInput` | Free-text tags (Enter to add). | `value`/`defaultValue`/`onValueChange` (`string[]`), `placeholder`, `maxTags`, `allowDuplicates`, `size`, `fullWidth`, `disabled`, `aria-label`. |
| `DatePicker` | Year/month/day select. | `value`/`defaultValue`, `onValueChange`, `variant` (dropdown default / calendar - day field + month popover), `placeholder` (calendar), `min`/`max` (`"YYYY-MM-DD"` or `"today"` - also bound the year list), `isDateDisabled` (block single days), `label`, `fullWidth`, `size` (sm/md/lg - same field height as Dropdown/TextField), `clearable` (× button + Delete, emits `""`; DateRangePicker clears both). `TimePicker` · `DateRangePicker` take the same `size`. (Removed in 5.0.0: mode - use MonthPicker, minDate, selectableRange, startYear/endYear) |
| `MonthPicker` | Year/month select (`"YYYY-MM"`) - settlement month, card expiry. | `value`/`defaultValue`, `onValueChange`, `min`/`max` (`"YYYY-MM"` or `"today"`), rest as DatePicker (label, clearable, size). Replaces `DatePicker mode="year-month"` |
| `DateCalendar` | Standalone month calendar (single date). Also the DatePicker calendar popover. | Values are `"YYYY-MM-DD"` strings (month `"YYYY-MM"`) - no time zone. `value`/`defaultValue`/`onValueChange`, `month`/`defaultMonth`/`onMonthChange`, `min`/`max`, `isDateDisabled`, `today`, `weekStartsOn`, `renderDay` (decoration, aria-hidden) + `describeDay` (adds meaning to the accessible name). |
| `FileInput` | File upload. | `variant` (button/preview), `multiple`, `accept`, `onFiles`, `previewSize` (for preview variant), `showFileName` (button variant, default true - picked file names + remove), `disabled` |
| `OtpInput` | Single-digit code boxes. | `length`, `value`/`defaultValue`, `onValueChange`, `autoFocus`, `invalid` |

**Controlled vs uncontrolled differs by component.** `Combobox` · `DatePicker` · `MonthPicker` · `DateRangePicker` · `TimePicker` · `OtpInput` are controlled when the `value` prop is *present* (`value={undefined}` = controlled and empty) - omit the prop to start from `defaultValue`. `TextField` · `Textarea` · `Dropdown` · `TagInput` are controlled only when `value !== undefined`.

### Display

| Component | Purpose | Key props |
|-----------|---------|-----------|
| `Card` | Generic container (header/body/footer composition). | `heading`, `variant` (default/accent/glass/outline - glass=frosted blur over colored bg, outline=solid surface+border), `interactive` (hover-lift for clickable cards), `footer` + `footerAlign` (start/between/end), `bordered`, `shadow` (none/sm/md/lg), `padding` (none/sm/md/lg) |
| `MediaCard` | Image + content card. | `image` (`{ src, alt }`, required), `imagePosition`, `aspectRatio`, `heading`, `eyebrow`, `meta`, `children` (body), `clickable`, `shadow`, `bordered` |
| `Hero` | Page-top hero section. | `title`, `subtitle`, `eyebrow`, `backgroundImage`, `overlay` (`true`/`dark`/`light`), `height` (sm/md/lg/full), `align`, `textColor` (auto/inverse/default), `primaryAction`, `secondaryAction` |
| `Avatar` | User profile circle. | `name` (initials fallback), `src`, `size` (xs/sm/md/lg/xl), `shape` (circle/square) |
| `Badge` | Number/status pill. | `shape` (dot/count/label), `tone` (accent/neutral/info/success/warning/error), `appearance` (solid/soft - soft = tint bg + dark text, both WCAG AA), `count` |
| `Chip` | Tag/category pill. | `type` (basic/input/filter/static), `tone` (neutral/accent/info/success/warning/error - static only), `size` (sm/md/lg, default lg = 32px), `selected`, `removable`, `leadingIcon` |
| `ListItem` | Single row in a list. | `label`, `overline`, `supportingText`, `metadata` (all accept string **or ReactNode** - inline `<strong>`/`<a>`/`Badge`), `leadingElement`, `trailingElement`, `alignment` (auto: up to two text lines → middle, three or more → top; pass `top` when long supporting text wraps), `onClick`, `selected` |
| `Table` | Data table. | `columns`, `data`, `keyExtractor`, `size` (sm/md/lg), `isLoading`, `stickyHeader`, `onRowClick`, `emptyMessage`, `layout` (auto/fixed - fixed keeps column positions across pages), `minWidth`, `cards` (stack rows as cards on compact). Column `truncate` for one-line ellipsis. Clickable rows get keyboard support automatically. |
| `Divider` | Horizontal rule. | `weight` (standard/heavy). Horizontal only - there is no vertical variant. |
| `Icon` | Lucide icon wrapper. | `icon` (lucide-react component), `size`, `strokeWidth`, `aria-label` |
| `Accordion` | Expandable disclosure. | `items` array with `key`/`title`/`content`, `multiple`, `defaultOpenKeys` or `openKeys` + `onValueChange`, `headingAs` (default `h3`). Hover bg works in any open state. |

### Feedback

| Component | Purpose | Key props |
|-----------|---------|-----------|
| `Alert` (via `useAlert`) | Confirm/alert dialog. | `showAlert({ title, message, tone, showCancel, destructive, confirmDisabled, onConfirm, onCancel })` → handle `{ update(patch) }` (e.g. lock confirm until a reason is typed). `confirmDisabled` uses `aria-disabled` and blocks click/Enter. |
| `useConfirm` | Promise-based confirm on the same `AlertProvider`. | `const ok = await confirm({ title, message, tone, destructive, confirmLabel, cancelLabel, onConfirm })` → `true` on confirm, `false` on cancel/Escape/overlay (exactly once). A new confirm replaces an open one (old → `false`). Async `onConfirm` keeps it open with a spinner and blocks double submit; reject keeps it open for retry. |
| `Toast` (via `useToast`) | Transient notification. | `toast.success("...")` / `.error(...)` / `.warning(...)` / `.info(...)` / `.message(...)`. Second arg = duration ms. |
| `InlineAlert` | Persistent in-page notice (expiring plan, maintenance, dev env, save result). Not transient (`Toast`) or confirm (`AlertProvider`). | `tone` (neutral/info/success/warning/error), `title`, `children`, `icon` (`null` hides), `action`, `onDismiss` (shows close button; parent removes it), `dismissLabel`. No live region by default - pass `role="status"`/`role="alert"` only when it appears later. |
| `Spinner` | Inline loading indicator. | `size` (px), `aria-label`. Vercel-style 12-bar fade. |
| `TopLoading` | Top-of-page progress bar. | `progress` (0-100, or undefined for indeterminate), `height`, `color`, `isLoading`, `aria-label` |
| `LinearProgress` | Step progress with dots. | `totalSteps`, `currentStep`, `aria-label`. Renders N+1 checkpoints. |
| `Skeleton` | Loading placeholder. | `variant` (text/line/title/avatar/rect), `width`, `height`, `radius` |
| `EmptyState` | "Nothing here" block. | `icon`, `title`, `description`, `action`, `size` (sm/md/lg), `headingAs`. Vertically centers when parent is flex column. |
| `ErrorState` | Error block (boundary / load failure). | `title` (default "문제가 발생했습니다"), `description`, `icon` (default warning, `null` to hide), `action` (retry button), `size` (lg = full-area fallback (default) / md = card / sm = inline compact), `headingAs`. Uses `status-error` token, `role="alert"`. |

### Navigation

| Component | Purpose | Key props |
|-----------|---------|-----------|
| `Tabs` | Compound tab pattern. | Wrap `Tab` items in `TabList`; render content via `TabPanel`. `defaultValue` (uncontrolled), `value`/`onValueChange` (controlled). `variant` (line only - `fills` was removed in 5.0.0; use SegmentedControl to pick a value). |
| `Sidebar` | Admin left nav. | `header`, `headerCollapsed` (collapse crossfade), `footer`, `collapsed`, `collapsible`, `collapsedWidth`, `mode` (auto/static - auto transforms to bottom bar <600px), `navLabel` (nav landmark name, default "사이드 메뉴"). Children = `SidebarSection` + `SidebarItem`. |
| `BottomNav` | Mobile bottom nav bar. | 2-5 `BottomNavItem` (`icon`, `label`, `active`, `badge`, `as`/`href`). `position: fixed; bottom: 0` + iOS safe-area. Use `BottomNavSpacer` at page end to avoid content overlap. mobile-first flat nav. |
| `NavBar` | Top nav. | `brand`, `actions`, `variant` (default/transparent/accent), `layout` (contained/fluid), `navLabel` (nav landmark name, default "상단 메뉴"). Children = `NavLink`. Sliding active indicator built in. |
| `Breadcrumb` | Page path nav. | `items` array (`label`, `href`, `current`). |
| `Menu` | Action menu (context/kebab). | `trigger` element, `items` (key/label/icon/onSelect/destructive/disabled), `align` (start/end). Trigger components MUST forward props (`<button {...props}>`). |
| `Pagination` | Page number nav. | `page`, `totalPages`, `onPageChange` (required). Cursor pointer baked in. |

### Overlay

| Component | Purpose | Key props |
|-----------|---------|-----------|
| `Modal` | Dialog, top-anchored (panel top fixed at 15% of the viewport, grows downward). | `open`, `onClose`, `title`, `description`, `footer`, `footerAlign` (end/between/start), `showCloseIcon` (default true), `width`, `closeOnOverlay`. X close icon top-right by default. |
| `ModalSteps` / `ModalStep` | Swap steps inside one Modal (form → verify → done) with an eased height and a sideways slide. | `active`, `direction` (forward/back) · `name`. Hidden steps stay mounted; focus moves to the new step. |
| `Tooltip` | Hover info. | `content`, `placement` (top/bottom/left/right), `delay`, `disabled`. Children = single trigger element. Long text wraps with `text-align: center`, max-width 240px. |
| `Popover` | Click-triggered non-modal panel for arbitrary interactive content (form/explanation/actions). | `trigger` element, `content` (ReactNode), `placement` (top/bottom/left/right, default bottom), `open`/`defaultOpen`/`onOpenChange` (controlled/uncontrolled), `aria-label`/`aria-labelledby`. `role="dialog"`. Focus moves into panel on open; `Esc` closes + returns focus to trigger. Use `Menu` for action lists, `Tooltip` for hover info. Trigger MUST forward props (`<button {...props}>`). |

### Layout

| Component | Purpose | Key props |
|-----------|---------|-----------|
| `Container` | Centered max-width wrapper. | `size` (sm/md/lg/xl/full, default xl), `center` (default true) |
| `Section` | Page section with vertical rhythm. | `spacing` (xs/sm/md/lg/xl), `bg` (default/dim/accent/inverted/transparent) |
| `Stack` | 1D flex layout. | `direction` (horizontal/vertical), `gap`, `align`, `justify`, `wrap` |
| `Grid` | CSS Grid layout. | `cols` (number or "auto"), `gap`, `minColWidth` (when `cols="auto"`) |

### Foundation

- `ThemeProvider` - wraps app for runtime theme control. `defaultMode` (light/dark/system).
- `useTheme()` - returns `{ mode, resolved, setMode }` (`resolved` = the applied `"light" | "dark"`).

### Text

- `<Sentences text="..." />` - wraps each sentence in an `inline-block` span so lines break between sentences (same rule Toast/Alert/`supportingText` use). Use it for app-drawn paragraphs instead of your own splitter. In tests, find split text with `getByText(sentenceText("full text"))`. The same rules (sentence split, keeping `~의` modifiers and determiners with the next word) are also exported from `@bigtablet/design-system/text`, including React-free `splitSentences` and `phraseRanges`.
- `<BalancedText as="h1">...</BalancedText>` (`@bigtablet/design-system/text`) - for headings, hero copy, lead text and short paragraphs: measures the real width and picks breaks at sentence ends and commas within the same line count. Children may mix text and inline elements (`<code>`, `<strong>`, links). It measures its own width: the default `span` is laid out as a block, so it works inside a heading slot. Other `as` elements keep their own display (`li`, `td`); give an inline one such as `a` `display: block`. Not for long body text (cost grows with the square of the word count).
- `<BalancedTextScript />` (`@bigtablet/design-system/text`) - SSR apps only: put it once at the end of `<body>` (after the `BalancedText`s) so server HTML shows the same lines before hydration. Pass your CSP `nonce`. CSR apps do not need it.

---

## Animation

**Overlay entrance/exit is CSS** (`@starting-style` + a transition to `[data-state="closed"]`). There is no JS animation library.

### Built-in motion (just use the components)
- Modal, Alert: overlay fade + panel scale-translate
- Drawer: overlay fade + panel slide along the placement axis
- Dropdown, Menu, Combobox: pop-in on open, removed immediately on close
- Tooltip, Popover: pop-in and fade-out, direction follows the resolved placement
- Toast: slide-in from the right, slide-out before removal
- Accordion: grid-template-rows 0fr → 1fr (CSS, height-auto-safe)
- Sidebar logo: crossfade between collapsed/expanded layers
- NavBar/Tabs active: sliding indicator

### Custom motion utility
For your own overlay, use the SCSS mixin. It uses the same curve as the components (a `linear()` approximation of a tension 280 / friction 28 spring):

```scss
@use "@bigtablet/design-system/scss/token" as token;

.my_popover {
  @include token.presence(translateY(-4px)); // argument = closed-state transform
}
```

```tsx
// Enter only: mounting is enough.
{open && <div className="my_popover">...</div>}

// Enter + exit: keep it mounted with data-state="closed" until el.getAnimations() settle, then unmount.
```

For a loading ring or icon you draw yourself, use `token.spin` instead of writing `@keyframes`. It is the same rotation as the Button spinner. Under reduced motion it slows down to half speed instead of stopping, because a ring that stops just looks like a circle:

```scss
.my_spinner {
  @include token.spin; // default token.$duration_loading_spinner
  // @include token.spin(0.8s); - a time value only (s/ms): it is doubled in Sass, so var() fails to compile
}
```

Hover lift (what `useSpringHover` used to do) is plain CSS: `transform` on `:hover` / `:focus-visible` with `token.$duration_presence token.$easing_presence`. See [MIGRATION.md](https://github.com/Bigtablet/bigtablet-design-system/blob/main/docs/MIGRATION.md).

**Reduced motion:** every component respects `prefers-reduced-motion: reduce`. `token.presence` turns its transition off there.

---

## Common Patterns

### Form

```tsx
<Stack gap={16}>
  <TextField label="Email" placeholder="you@example.com" supportingText="We'll never share." />
  <Dropdown
    label="Role"
    options={[
      { value: "admin", label: "Admin" },
      { value: "editor", label: "Editor" },
    ]}
    value={role}
    onValueChange={setRole}
  />
  <Stack direction="horizontal" gap={8} justify="end">
    <Button variant="outline">Cancel</Button>
    <Button variant="filled">Save</Button>
  </Stack>
</Stack>
```

### Confirmation with destructive action

```tsx
const { showAlert } = useAlert();

<Button
  variant="outline"
  danger
  onClick={() =>
    showAlert({
      title: "Delete project?",
      message: "This cannot be undone.",
      showCancel: true,
      destructive: true,
      confirmLabel: "Delete",
      onConfirm: handleDelete,
    })
  }
>
  Delete
</Button>
```

### Toast feedback

```tsx
const toast = useToast();

toast.success("Saved");
toast.error("Network error", 6000); // custom 6s duration
```

### Dashboard layout

```tsx
<div style={{ display: "flex", minHeight: "100vh", background: "var(--bt-color-bg-solid-dim)" }}>
  <Sidebar
    header={<img src="/logo.png" alt="Brand" height={28} />}
    headerCollapsed={<img src="/favicon.png" alt="" width={28} height={28} />}
    footer={<UserProfile />}
  >
    <SidebarSection label="메인">
      <SidebarItem icon={<Home size={20} />} active>Home</SidebarItem>
      <SidebarItem icon={<Receipt size={20} />}>Orders</SidebarItem>
    </SidebarSection>
  </Sidebar>

  <div style={{ flex: 1, padding: 32, overflowY: "auto" }}>
    <Container size="xl">
      <Stack gap={24}>
        <h1 style={{ color: "var(--bt-color-text-heading)" }}>Dashboard</h1>
        <Grid cols={2} gap={16}>
          <StatCard />
          <StatCard />
        </Grid>
      </Stack>
    </Container>
  </div>
</div>
```

### Marketing landing

```tsx
<Hero
  title="Run smarter stores"
  subtitle="Orders, inventory, staff - one platform."
  backgroundImage="https://..."
  overlay="dark"
  height="lg"
  align="center"
  primaryAction={{ label: "Start free", onClick: ... }}
  secondaryAction={{ label: "See demo", onClick: ... }}
/>

<Section spacing="lg" bg="default">
  <Container size="xl">
    <Stack gap={32}>
      <Stack gap={8} align="center">
        <Chip type="static" tone="accent" label="Features" />
        <h2 style={{ color: "var(--bt-color-text-heading)" }}>Why Bigtablet?</h2>
      </Stack>
      <Grid cols="auto" minColWidth="280px" gap={24}>
        {features.map(f => <MediaCard key={f.id} {...f} />)}
      </Grid>
    </Stack>
  </Container>
</Section>
```

---

## Anti-Patterns

| ❌ Don't | ✅ Do |
|---------|-------|
| `style={{ color: "#888" }}` | `style={{ color: "var(--bt-color-text-caption)" }}` |
| `background: "#fff"` for elevated panels | Conditional `bg-solid` light / `bg-solid-dim` dark |
| `background: brand-primary` for an active toggle/indicator | `accent-default` (auto flips for dark mode visibility) |
| `color: "#fff"` over a token-flipping bg | `accent-on-surface` (flips opposite to `accent-default`) |
| Raw `<button>` for form actions | `<Button>` component |
| Custom modal with CSS keyframes | `<Modal>` (spring built in) |
| Build dropdown from scratch | `<Dropdown>` |
| `transition: all 0.2s ease` | Specific properties + motion tokens |
| `animation: ... infinite` outside loading indicators | `token.presence` mixin for entrance/exit |
| Skip `aria-label` on icon-only triggers | `<IconButton icon={...} aria-label="..." />` |
| Hardcode logo color white inside a Sidebar | Sidebar uses light bg by default - use `text-heading` for text |
| Use Tag component | Removed in v3.0 - use `<Chip type="static" tone="..." />` |
| Use Select component | Removed in v3.0 - use `<Dropdown>` |

---

## Docs Site Reference

The docs site (`site/`, published at https://bigtablet.github.io/bigtablet-design-system/) has:
- **Components** - one page per component: examples, when to use, props table, and an "adjust" toggle on the first example
- **Tokens** - colors, spacing, typography, breakpoints and the other domains
- **AI Agents** - setup files for Claude Code, Codex and Cursor

Agent-readable docs ship in the package at `node_modules/@bigtablet/design-system/dist/llms/` (same source as the site, same version as the install):
- `index.md` - rules before writing UI + the component list; `components/*.md` - one file per component
- `tokens.md` - every token name and value (use only these), `recipes.md` - admin list / form / landing screens, `avoid.md` - removed props and deprecated names with replacements
- `text.md` - the `/text` subpath, `vanilla.md` - the Vanilla bundle, `full.md` - everything except Vanilla in one file

The docs site serves the same set from `main` as `llms.txt` (index) and `llms-full.txt` (one file).

Run locally: `pnpm site` (port 6007).

---

## Vanilla JS Bundle

For non-React contexts (Thymeleaf, JSP, PHP, Django):

```html
<link rel="stylesheet" href="https://unpkg.com/@bigtablet/design-system@5/dist/vanilla/bigtablet.min.css">
<script src="https://unpkg.com/@bigtablet/design-system@5/dist/vanilla/bigtablet.min.js"></script>

<button class="bt-button bt-button--md bt-button--filled">Filled</button>
```

Class naming: `.bt-{component}` + `--{modifier}` + `.is-{state}` (BEM-like).

Components available: Button, TextField, Checkbox, Radio, Switch, Dropdown, Modal, Alert, Toast, InlineAlert (CSS only), Badge (CSS only), Table (CSS only), CopyButton, Card, Spinner, Skeleton (CSS only), Pagination, DatePicker, FileInput, AppShell, Sidebar, sentence line-breaking (`data-bt-sentences`).

Class names and JS option names mirror the React API exactly - there are no deprecated aliases. See [MIGRATION.md](https://github.com/Bigtablet/bigtablet-design-system/blob/main/docs/MIGRATION.md#v380-vanilla-패키지-정리) for the v3.8.0 old → new map.

JS API (auto-init on DOMContentLoaded, or manual):
```js
const dropdown = Bigtablet.Dropdown("#my-dropdown", { options, onValueChange });
// React 와 동일한 이름의 multiple / searchable 도 지원 (data-multiple / data-searchable 로도 가능)
Bigtablet.Dropdown("#multi", { multiple: true, searchable: true, selectedSummary: (n) => `${n}개 선택` });
const modal = Bigtablet.Modal("#my-modal", { onOpen, onClose, onExited }); // 단계: [data-bt-modal-step] + modal.showStep(name)
Bigtablet.Alert({ title, message, showCancel: true, onConfirm });
Bigtablet.CopyButton("#copy", { text: () => input.value, onCopy }); // 또는 <button data-bt-copy="값">
const toast = Bigtablet.Toast("저장했습니다", "success", { id, duration: 3000, action: { label, onClick } }); // → { dismiss }. 같은 id 는 갱신
```

Dark mode: same `[data-theme="dark"]` attribute works. CSS custom properties expose all tokens with `--bt-` prefix.

---

## Constraints for Code Generation

When asked to generate UI:

1. **Always** wrap your output in the appropriate provider chain if the app entry isn't shown.
2. **Always** import components from the `@bigtablet/design-system` root (line-breaking exports such as `BalancedText` from `@bigtablet/design-system/text`). Never deep paths into `dist/`.
3. **Always** use tokens (`var(--bt-color-*)`) for any inline style or custom SCSS.
4. **Always** check both light and dark modes in your mental model. If a color choice fails in either theme, swap to a flipping token.
5. **Never** generate a custom Button/Modal/Dropdown/Tooltip when the DS provides one.
6. **Never** use `useLayoutEffect` for non-DOM-measurement work (Next.js SSR warning). Default to `useEffect`.
7. **For interactive content**, ensure: `aria-label`/`aria-labelledby`, keyboard support (Enter/Space for buttons, Arrow keys for menus), and `:focus-visible` styling.
8. **For images**, set `alt` (empty `""` if purely decorative).
9. **Korean / English text**: both supported. Use `@include token.wrap_keep_all;` (`word-break: keep-all` + `overflow-wrap: anywhere`) if you set custom long-text styles in Korean contexts.
10. **For your own `<input>` / `<textarea>` / `<select>`**, add `@include token.input_no_zoom;` to the rule that sets its font size (and to any size variant that sets it again). iOS Safari zooms the page when a field under 16px gets focus; the mixin raises it to 16px on compact widths only. DS fields already do this.

---

## Migration from v2.x

- `Select` → `Dropdown` (`SelectOption` → `DropdownOption`)
- `Tag` → `<Chip type="static" tone="..." />`
- `Chip` import path changed (`general/chip` → `display/chip`) - root import unaffected
- `Dropdown` always fills its parent width (the `fullWidth` prop was removed in 4.1.0)
- `Icon` API: `<Icon name="search" />` → `<Icon icon={Search} />` (pass lucide-react component)
- Vanilla: no component rule reads `--bt-color-primary` any more (`.bt-button--primary` became `.bt-button--filled` in 3.8.0 and uses `--bt-color-accent`). Use `--bt-color-accent` for filled buttons and indicators.

---

## Quick Decision Tree

**Need a button?** → `<Button>` (variant: filled for primary, outline for secondary, text for tertiary, danger for destructive)

**Need a text input?** → `<TextField>`. For value selection from a list → `<Dropdown>`.

**Need a dialog?** → `<Modal>` for arbitrary content. `useAlert()` for simple confirm/alert.

**Need a notification?** → `useToast()`. For inline alerts within page → `<InlineAlert>`.

**Need to show loading?** → `<Spinner>` inline, `<TopLoading>` for page-level, `<Skeleton>` for content placeholders, `<LinearProgress>` for step-based progress.

**Need a layout?** → `Container > Section > Stack/Grid`. Don't manually do flexbox/grid CSS unless inside a Stack/Grid child.

**Need a tooltip?** → `<Tooltip content="..." placement="top"><TriggerElement /></Tooltip>`.

**Need a click-triggered panel with interactive content (filter form, profile card, inline actions)?** → `<Popover trigger={<Button>…</Button>} content={…} aria-label="…" />`. For a plain action list use `<Menu>`; for hover-only info use `<Tooltip>`; for a blocking center dialog use `<Modal>`.

**Need a sidebar nav?** → `<Sidebar>` with `<SidebarSection>` + `<SidebarItem>`. Include `headerCollapsed` for collapse animation.

**Need a data table?** → `<Table>`. Pass `onRowClick` for interactive rows (keyboard support included). Can't use `<Table>` (virtual scroll, card grid)? Give your own header cells `@include token.table_header_text;` (`sm` / `md` / `lg`) so they match `Table`: caption color, one step smaller than the rows.

**Building a form?** → Stack vertical with gap=16. Group buttons in a horizontal Stack with `justify="end"` at the bottom.

**Building a marketing page?** → Hero + Section(s) with Container + Grid for feature cards.

**Building an admin dashboard?** → Sidebar layout + main content in `<Container size="xl">`. Stats in `<Grid cols={4}>`. Tables, charts, lists below.

---

## Final Reminders

- Full props per component are in the generated docs (`dist/llms` in the package, or the [docs site](https://bigtablet.github.io/bigtablet-design-system/)); usage notes and contracts are in [Components](https://github.com/Bigtablet/bigtablet-design-system/blob/main/docs/COMPONENTS.md).
- The docs site examples are the source of truth for visual behavior - `pnpm site` and explore.
- When in doubt, **use tokens, use components, use providers**. Don't reinvent.
- Dark mode bugs are the most common failure mode - test both themes mentally before shipping code.
