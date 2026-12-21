# @rosematcha/design — Drop-In Agent Design Guide

Complete reference for building **minimal but cute, fun, tactile, high-density** web apps that feel handcrafted on pass 1. Read this before writing UI code.

---

## 1. Quick Starter (Copy-Paste)

### Bundler Imports (Vite / Astro / Next / SolidStart)
```ts
import '@rosematcha/design/tokens.css';
import '@rosematcha/design/fonts/personal.css'; // or fonts/professional.css
import '@rosematcha/design/base.css';
import '@rosematcha/design/shell.css';
// Import only the component CSS you use (button.css, form.css, table.css, etc.)
```
For standalone HTML without a bundler, copy `dist/` to `./assets/` and link `./assets/tokens.css`, `./assets/fonts/personal.css`, `./assets/base.css`, `./assets/shell.css`.

### Safe Per-App Atmosphere Override (Dark Mode Default)
- **Dark mode is our default and standard.** Do **not** build a light mode or add a light/dark theme toggle unless the user explicitly asks for one.
- Give every app its own subject-tuned dark surface—leaning toward **warm pink-tinted, rose-charcoal, plum, berry, or cocoa** dark backgrounds rather than cold blue-gray or plain gray:
```css
:root:not([data-light]):not([data-contrast]) {
  --paper: #23161d;   /* subject-tuned dark canvas (e.g. rose-plum #23161d, warm berry #261720, rose-charcoal #221a1d, cocoa #241712) */
  --ink: #fdf2f6;     /* crisp warm-tinted ink */
  --accent: var(--series-1);
}
```
(`data-light` tokens remain available in `tokens.css` only when an app explicitly requests light mode.)

---

## 2. Core Design Philosophy

- **Shared handwriting, distinct atmospheres.** Keep typography, Arc icons, crisp `4px–6px` corners, and interaction quality consistent, while giving each app its own surface. **Never** add a radial corner glow.
- **Density = useful information per unit of space.** Keep related values close. Never waste half a desktop screen on static reference lists. Minimize subtitles and helper text.
- **Show state once.** If a row or map already shows selection/completion, don't repeat it in extra pill lists or toast banners.
- **Playful interactions, straightforward information.** Personality lives in touch, icons, color, and motion—numbers stay numbers (never replace `"$12 / 1 = $12"` with cute copy like `"all yours"`).
- **Avoid status tags/pills by default.** Tags feel cheap and get overused. Use `.rm-status` (Arc icon + semantic text color) instead.
- **No all-caps labels, no pill-default buttons, no colored side rules, and NEVER use `·` (middle dot) as a UI separator** (middle dots are an AI tell—use clean spacing, columns, or stacked hierarchy instead). Keep corners crisp (`--radius-sm: 4px`, `--radius: 5px`, `--radius-lg: 6px`).
- **Smooth hover transitions:** Hover highlights, glows, and lifts must fade smoothly **both in and out** (`transition: ... var(--duration) ease-out`), never snap abruptly.
- **Stable stepping controls:** Prev/Next or pagination buttons inside modals/inspectors must stay pinned at a fixed position regardless of content height so repeated clicks never shift the button under the user's cursor.
- **Design every state intentionally.** Zero, one, many, complete, hover, focus, disabled, and error states all keep zero layout shift.

---

## 3. Tokens Reference (`./tokens.css`)

### Two Tiers: Personal vs. Professional
| Dimension | Personal (default) | Professional (`data-project="professional"`) |
|---|---|---|
| Fonts | `Bricolage Grotesque` + `Outfit` (`./fonts/personal.css`) | `Space Grotesk` + `Public Sans` (`./fonts/professional.css`) |
| Numeral motion | `nudge(el, 'up' \| 'down')` (`-4px` `scale(1.035)`, `0°` tilt) | `createOdometer(el, slots)` (mechanical digit roll) |
| Icons | Subject-specific Arc SVG motifs encouraged | Crisp monochrome Arc SVG icons |

### Surfaces, Borders & Elevation
- `--paper` (page canvas), `--layer` (elevated cards/tables/dialogs), `--header` (distinct top bar & sticky save bar), `--wash` (selected row tint)
- `--ink` (primary text), `--muted` (secondary text, ≥ 4.5:1), `--edge` (control borders, ≥ 3:1 in both modes), `--line` (hairline dividers)
- `--shadow-float` (`0 12px 28px #0006`), `--z-sticky: 5`, `--z-dropdown: 20`, `--z-dock: 30`

### Typography & Spacing Scale
- Font sizes: `--text-xs: 13px`, `--text-sm: 14px`, `--text-base: 16px`, `--text-lg: 20px`, `--text-xl: 26px`, `--text-2xl: clamp(28px, 4vw, 36px)`
- Helper classes in `base.css`: `.rm-h1`, `.rm-h2`, `.rm-h3`, `.rm-meta`, `.rm-card`
- Spacing: `--space-1: 4px`, `--space-2: 8px`, `--space-3: 12px`, `--space-4: 16px`, `--space-5: 24px`, `--space-6: 36px`
- Widths & Gutters: `--max-w: 1040px`, `--max-w-narrow: 680px`, **`--pad: clamp(16px, 4vw, 24px)`**
  - **CRITICAL:** Always use `--pad` inside `max-width` containers. **Never** put `--gut` inside a `max-width` box (`--gut` expands on 1440–1600 px screens and crushes content). Reserve `--gut` strictly for `100%`-wide full-bleed bands.
- Unified phone breakpoint: **`@media (max-width: 650px)`** across all components.

### Semantic Status Tokens (`>= 4.5:1` in Dark & Light)
- `--status-ok` (`#9ad9a4` / `#1f6b38`) → `.rm-status.rm-status-ok` + `icon('check')`
- `--status-warn` (`#f5c969` / `#8c5a00`) → `.rm-status.rm-status-warn` + `icon('warning')`
- `--status-error` (`#ff8f85` / `#bf2c2c`) → `.rm-status.rm-status-error` + `icon('error')`
- `--status-offline` (`#a5b0ba` / `#535e66`) → `.rm-status.rm-status-offline` + `icon('offline')`

### Rosematcha 8-Color Categorical Series (`--series-1`..`--series-8`)
Use for multi-series charts, segmented bars, and category accents (never default everything to pink + yellow):
`--series-1` Rose (`#ff9fb4`/`#b83256`), `--series-2` Apricot (`#ffb884`/`#b35212`), `--series-3` Butter (`#f5dc78`/`#8a6800`), `--series-4` Matcha (`#9ad9a4`/`#216e3a`), `--series-5` Teal (`#74cfc6`/`#0e6c6e`), `--series-6` Sky (`#8ab8f0`/`#1d5ba6`), `--series-7` Lavender (`#c4a4f5`/`#663ea8`), `--series-8` Berry (`#e889b5`/`#96296b`).

---

## 4. Component Markup Contracts

### App Shell & Navigation (`./shell.css`)
Choose navigation structure to fit the app—**do NOT default to a left sidebar rail by reflex**. Single top-bar nav, flat sections with inline filters, or `.rm-paired` splits are often cleaner. When an app genuinely has deep, stable subcategories per section, **top bar (primary sections) + subordinate `.rm-rail` (scoped subcategories, collapsing to a horizontal sub-strip at `≤ 650px`)** is available:
```html
<header class="rm-header">
  <div class="rm-header-in">
    <div class="rm-brand">
      <h1 class="rm-h1">Paper trail</h1>
    </div>
    <nav class="rm-nav" aria-label="Sections">
      <a href="#pens" aria-current="page">Pens</a>
      <a href="#paper">Paper</a>
      <a href="#ink">Ink</a>
    </nav>
    <div class="rm-search">
      <!-- Tiered search markup below -->
    </div>
  </div>
</header>
<div class="rm-shell">
  <nav class="rm-rail" aria-label="Subcategories">
    <button type="button" aria-current="true">All</button>
    <button type="button">Gel</button>
    <button type="button">Fountain</button>
  </nav>
  <main><!-- Page content --></main>
</div>
```
- Use `.rm-shell` **only when a `.rm-rail` is present**; for single-column pages without a rail, use `.rm-wrap` (`1040px`) or `.rm-wrap-narrow` (`680px`).
- Use `.rm-paired` for side-by-side editor + live preview (stacks at `≤ 650px`).
- When `.rm-inspector[data-open="true"]` is open, add `.rm-has-dock` to the list container so the bottom dock never covers the final rows.

### Inline Tiered Search (`./search.css`, `./search`)
Always inline in `.rm-header` (not a Spotlight modal). Ranked by match quality (label prefix > word-start > substring > secondary > meta), grouped by category, with `ArrowUp`/`ArrowDown`/`Enter`/`Escape` and `setItems()` for dynamic updates.
```html
<div class="rm-search">
  <svg class="rm-search-icon" ...></svg>
  <input id="q" class="rm-search-input" type="search" placeholder="Search...">
  <button id="q-clear" class="rm-search-clear" type="button" aria-label="Clear search" hidden>...</button>
  <div id="q-drop" class="rm-search-drop" hidden></div>
</div>
```
```ts
import { createTieredSearch } from '@rosematcha/design/search';
const search = createTieredSearch({ input, dropdown, items, groupOrder: ['Pens', 'Paper', 'Ink'], onSelect });
```
The dropdown shows at most 8 rows per group; pass `limit` to change it.

### Buttons, Swap & Disabled Guard (`./button.css`, `./button`)
- Variants: `.rm-button` (primary), `.rm-button.rm-button-quiet` (outlined secondary with 1px `--edge`), `.rm-button.rm-button-danger` (destructive), `.rm-button.rm-button-quiet.rm-button-icon` (square icon button).
- Disabled buttons get `pointer-events: none`; always wrap `aria-disabled` click handlers with `guardDisabled(btn, fn)` so keyboard Enter/Space cannot fire.
- Swap confirmation (`bindSwapButton(btn, { doneLabel: 'Copied', failLabel: 'Copy failed' })`): call `.trigger()` only after success, or `.fail()` on error!
```html
<button class="rm-button" id="copy-btn" type="button">
  <span class="rm-swap">
    <span>Copy link</span>
    <span>Copied</span>
  </span>
  <span class="rm-sr" role="status"></span>
</button>
```

### Bounded Inline Forms, Sliders & Undo (`./form.css`, `./form`, `./slider.css`, `./slider`)
```html
<div class="rm-wrap-narrow">
  <form class="rm-form" novalidate>
    <div class="rm-form-grid">
      <div class="rm-form-field">
        <div class="rm-field-head">
          <label class="rm-field-label" for="name">Treat name</label>
          <span class="rm-meta">12/40</span>
        </div>
        <input class="rm-input" id="name" aria-invalid="false" aria-describedby="name-err">
        <div class="rm-error-slot" id="name-err" aria-live="polite"></div>
      </div>
      <div class="rm-form-field rm-form-wide">
        <label class="rm-field-label" for="batch-num">Batch size</label>
        <div class="rm-slider-pair">
          <div class="rm-slider" id="batch-slider"><input type="range" min="4" max="48" value="12" aria-label="Batch size"></div>
          <input class="rm-number" id="batch-num" type="number" min="4" max="48" value="12">
        </div>
        <div class="rm-error-slot" aria-live="polite"></div>
      </div>
    </div>
    <div class="rm-save-bar">
      <span class="rm-meta" aria-live="polite">No changes</span>
      <div class="rm-save-actions">
        <button class="rm-button rm-button-quiet" type="button" disabled>Revert</button>
        <button class="rm-button" type="submit" disabled>Save</button>
      </div>
    </div>
  </form>
</div>
```
```ts
import { bindSlider } from '@rosematcha/design/slider';
import { createUndoStack } from '@rosematcha/design/form';
bindSlider(sliderEl, { numberInput: batchNumEl, onChange: (v) => {} });
const undo = createUndoStack<string>();
undo.push({ label: 'Removed item', restore: () => { items.push(old); return old.id; } });
// On Undo click: const restoredId = undo.pop();
```
- Checkbox / Radio / Switch (`./checkbox.css`, `./radio.css`, `./switch.css`):
  - Checkbox: `<label class="rm-checkbox"><input type="checkbox"><svg ...></svg>Dairy</label>`
  - Radio: `<label class="rm-radio"><input type="radio" name="g">Option A</label>`
  - Switch: `<label class="rm-switch-label"><input class="rm-switch" type="checkbox">Available only</label>`
- Toolbar & Stepper (`./field.css`, `./field`): `.rm-toolbar` wraps compact `.rm-field` toolbar controls (`.rm-stepper` with `-`/`<output>`/`+`, `.rm-select`, `.rm-dates`). Do not confuse `.rm-field` (toolbar) with `.rm-form-field` (forms).

### Tables (`./table.css`, `./table`)
- Use `.rm-table.rm-table-simple` for standard single-`<tbody>` zebra tables (or one `<tbody>` per expandable row with `.rm-detail`).
- Add `.rm-table-sticky` on `.rm-table` inside `.rm-table-scroll` for sticky first-column horizontal scroll on narrow phones (note: if the table sits inside a CSS Grid parent, use `minmax(0, 1fr)` so `.rm-table-scroll` scrolls instead of stretching the grid track), OR transform into dense two-line rows when there are ≤ 4 metrics.
- Sortable headers: `<th><button type="button">Rating<svg ...></svg></button></th>` bound with `bindTableSort(table, { onSort: (columnIndex, dir) => { /* sort by 0-based columnIndex & re-render */ } })`. Mark best-in-column cells with `.rm-best` and selected rows with `.rm-row-selected`.

### Dialogs vs. Fixed Inspector vs. Inline Fold (`./dialog.css`, `./dialog`, `./fold.css`, `./fold`)
**Decision rule:**
- **Modal `<dialog class="rm-dialog">`** — inspecting a single item from a grid/search, or confirming an isolated edit. `openDialog(dialog)` automatically wires backdrop click, `[data-close]` buttons, Escape, and focus return!
- **Fixed bottom Inspector (`.rm-inspector` with `data-open="true"`)** — checking/acting on several list items in sequence (list stays visible and never shifts).
- **Inline Fold (`.rm-fold` + `bindFold`)** — secondary optional sections on a document/settings page.
```html
<dialog class="rm-dialog" id="detail" style="--rm-dialog-width: 720px">
  <button class="rm-dialog-close" type="button" data-close aria-label="Close"><!-- icon('close') --></button>
  <div class="rm-dialog-split">
    <div class="rm-dialog-well"><!-- Framed media / subject --></div>
    <div class="rm-dialog-body">
      <h2>Item title</h2>
      <dl class="rm-dialog-specs">
        <div><dt>Set</dt><dd>Brilliant Stars</dd></div>
        <div><dt>Code</dt><dd>BRS-22</dd></div>
      </dl>
    </div>
  </div>
  <div class="rm-dialog-footer">
    <button class="rm-button rm-button-quiet" type="button">Bookmark</button>
    <div><!-- Pinned index + Prev / Next (0px shift across items) --></div>
  </div>
</dialog>
```
- **Modal style rule:** Keep inspection modals **low-key, cute, and structured** (framed `.rm-dialog-well`, hairline `.rm-dialog-specs` 2×2 grid, pinned `.rm-dialog-footer` with 0px Prev/Next shift). Avoid flashy 3D tilt or holo shader gimmicks.
- **Fixed Inspector:** `<section class="rm-inspector" data-open="true" aria-label="Details">...</section>` (add `.rm-has-dock` to the list container while open; close on top-corner X, Escape, or outside click).
- **Fold (`./fold.css`, `./fold`):** `<div class="rm-fold"><button type="button" aria-expanded="false">Section<svg ...></svg></button><div class="rm-fold-body"><div>...</div></div></div>` bound with `bindFold(el)`.
- **Tabs (`./tabs.css`, `./tabs`):** `<div class="rm-tabs" role="tablist"><button role="tab" aria-selected="true"><span>Tab 1</span></button></div>` bound with `bindTabs(el)`.
- **Menu (`./menu.css`, `./menu`):** `<div class="rm-menu"><button type="button" aria-expanded="false">Filter</button><div class="rm-menu-panel" inert>...</div></div>` bound with `bindMenu(el)`.

### Status, Empty, Skeleton, Warning & Error (`./base.css`, `./empty.css`, `./skeleton.css`, `./warning.css`)
- Status mark: `<span class="rm-status rm-status-ok"><!-- icon('check') -->Healthy</span>`
- Empty state with recovery: `<div class="rm-empty"><span class="rm-empty-msg"><!-- icon('search') -->No items match</span><button class="rm-button rm-button-quiet" type="button">Reset filters</button></div>`
- Inline warning / error: `<div class="rm-warning"><!-- icon('warning') --><span>...</span></div>` or `<div class="rm-error" role="alert"><!-- icon('error') --><span>Save failed. Your edits are preserved.</span></div>`
- Skeleton loading (`./skeleton.css`): `<div class="rm-skeleton" aria-busy="true"><i style="--w:42%"></i><i style="--w:24%"></i></div>`
- Undo bar: `<div class="rm-undo-bar" hidden><span>Removed item</span><button class="rm-button rm-button-quiet" type="button"><!-- icon('undo') -->Undo</button></div>`

### Motion & Live Drag (`./motion.css`, `./motion`)
- `lift(el)`: call **only** on newly entering filtered rows (never on initial render or re-sort).
- `nudge(el, 'up' | 'down')`: Personal numeral changes (must target an inline/inline-block element with fixed `tabular-nums` footprint).
- `createOdometer(el, slots)`: Professional numeral changes (non-negative integers; format currency `$` in an adjacent static span).
- Drag-reordering lists: use `icon('grip')`, update linked visualizers (like a segmented tape bar) **in real time during pointer drag**, support keyboard (`Space`/`Enter` grab, `ArrowUp`/`ArrowDown` move, `Escape` cancel, `focusout` drops cleanly), and keep Undo stacked.

### Charts (`./line-chart.css` + `./line-chart`, `./bar-chart.css` + `./bar-chart`)
Both charts automatically derive `maxValue` from visible data when omitted and cycle through `--series-1`..`--series-8`:
```html
<div class="rm-chart-plot" id="plot" style="height:240px"></div>
```
```ts
import { bindBarChart } from '@rosematcha/design/bar-chart'; // or bindLineChart
bindBarChart(plotEl, { labels: ['Mon', 'Tue', 'Wed'], series: [{ name: 'Sales', values: [120, 240, 190] }] });
```

---

## 5. Arc Icons (`./icons`, 53 Built-In Icons)

Import `icon(name, { active?, label?, className? })` from `@rosematcha/design/icons` or individual SVGs from `@rosematcha/design/icons/<name>.svg`.

**Built-in (53):** `check`, `bookmark`, `copy`, `favorite`, `add`, `close`, `next`, `expand`, `search`, `edit`, `retry`, `download`, `home`, `back`, `collapse`, `menu`, `more`, `external`, `sign-out`, `folder`, `tag`, `filter`, `sort`, `list`, `grid`, `calendar`, `location`, `archive`, `settings`, `user`, `lock`, `bell`, `show`, `moon`, `sun`, `info`, `warning`, `error`, `offline`, `help`, `clock`, `comment`, `remove`, `trash`, `upload`, `share`, `send`, `link`, `mail`, `star`, `play`, `grip`, `undo`.

**Custom Arc SVG Authoring Spec (for subject-specific icons):**
- `viewBox="0 0 24 24"`, `fill="none"`, `stroke="currentColor"`, `stroke-width="2.325"`, `stroke-linecap="round"`, `stroke-linejoin="round"`.
- Draw with gentle hand-drawn quadratic curves (`Q` / `C`) rather than rigid geometric primitives, single `<path pathLength="1">` where possible; fill with `currentColor` only for active/selected states.
- Standard sizes: `17px` inside buttons, `14px–15px` for sort/status/chevrons, `20px–24px` for brand marks.

---

## 6. First-Pass Verification Checklist

Before handoff, verify with Playwright at **342 (reduced motion), 390, 768, 1024, 1440, and 1600 px** after `document.fonts.ready`:
1. Zero horizontal page overflow (`scrollWidth <= clientWidth`).
2. Zero clipped button, tab, or label text (`scrollWidth <= clientWidth + 1`).
3. Wide-screen containers stay properly capped and centered at 1440 & 1600 px.
4. Complete one full task + Undo/dismissal + keyboard-only pass (focus never drops to `<body>`, disabled controls ignore Enter/Space).
5. Visually inspect screenshots at 390, 1024, and 1600 px (dark mode; check light mode only if explicitly requested).
