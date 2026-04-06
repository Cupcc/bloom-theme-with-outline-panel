# Bloom Theme With Outline Panel Notes

## Project Files

- `themes/bloom*.css`
  Source target: `~/Library/Application Support/abnerworks.Typora/themes/`
- `appsrc/right-outline.js`
  Source target: `/Applications/Typora.app/Contents/Resources/TypeMark/appsrc/right-outline.js`
- `patches/index.html.patch`
  Patch target: `/Applications/Typora.app/Contents/Resources/TypeMark/index.html`

## File-Level Changes

### `index.html`

Original state:

- `index.html` loaded Typora's original `main.js` only.

Actual change:

- Added one extra deferred script tag after `main.js`:

```html
<script src="./appsrc/right-outline.js" aria-hidden="true" defer></script>
```

What did not change:

- No native Typora sidebar DOM was removed.
- No existing Typora outline DOM was moved.
- No Typora file-tree markup was repurposed.

### `right-outline.js`

Original state:

- This file did not exist.

Actual change:

- Added a standalone runtime module that creates and maintains an independent right panel.

The injected DOM is now:

```html
<aside id="codex-right-outline" hidden aria-label="Outline">
  <div class="codex-right-outline__title">Outline</div>
  <div class="codex-right-outline__scroll">
    <nav class="codex-right-outline__nav" aria-label="Outline"></nav>
  </div>
</aside>
```

The script is responsible for:

1. Detecting whether the current theme supports the feature by checking for `--codex-right-outline-width` and `--codex-right-outline-top`.
2. Requiring a minimum window width of `1280px`.
3. Appending the right panel to `document.body`.
4. Scanning `#write h1` through `#write h6`.
5. Assigning stable `data-codex-outline-id` values to headings.
6. Rendering outline buttons into `.codex-right-outline__nav`.
7. Scrolling the Typora `content` container to the clicked heading.
8. Tracking the active heading while the `content` container scrolls.
9. Rebuilding on document mutations, theme changes, and window resize.
10. Toggling `body.codex-right-outline-active` when the panel is visible.

### `bloom*.css`

Original state:

- The themes had no independent right outline variables.
- The themes had no `#codex-right-outline` block.
- The editor content area did not reserve space for a right floating panel.

Actual change:

- Added right-panel variables to `:root`:
  - `--codex-right-outline-width`
  - `--codex-right-outline-top`
  - `--codex-right-outline-gap`
  - `--codex-right-outline-header-space`
  - `--codex-right-outline-scroll-gap`
- Added `body.codex-right-outline-active content { padding-right: ... }` so the editor does not sit under the floating panel.
- Added the full `#codex-right-outline` style block:
  - container
  - title
  - inner scroll area
  - nav
  - item hover / active states
  - heading-level indentation
- Copied the block into all `bloom*.css` theme files instead of using a shared import.
- Dark themes later received a darker panel surface treatment so the right panel would not look brighter than the page.
- All `bloom-*.css` files also keep a native-safe `--bg-native: rgb(...)` value for Typora's window background sync path.

## Right Panel Implementation

This version does not reuse Typora's built-in left sidebar outline.

Instead, it creates a separate right-side outline that is fully decoupled from:

- `#typora-sidebar`
- `#outline-content`
- `#toc-dropmenu`
- Typora's native file-tree / outline tab switching logic

That separation is the main reason the final implementation is stable.

## Why This Is Stable

Previous attempts failed because they tried to reuse:

- `#outline-content`
- `#toc-dropmenu`
- Typora's internal outline/sidebar visibility logic

That approach interfered with the left file tree and caused overlapping UI states.

This version avoids that by:

- leaving `#typora-sidebar` untouched
- not moving Typora's native outline DOM
- rendering a separate outline panel with its own DOM and CSS

## Visual Behavior

- The right outline is a floating panel, not a split layout.
- The panel is enabled when the active theme defines the right-outline CSS variables.
- The panel shows only on wider windows.
- The theme adds right padding to `content` only when the outline is active.
- Dark themes use a separate right-outline panel surface treatment. The panel background stays darker than the light-theme version so it blends into the page instead of reading like a bright overlay.

## Right Panel Layout Bugs And Fixes

### 1. Title width and content width did not match

Symptom:

- When the outline became long enough to scroll, the nav area became visually narrower than the title area.
- When the outline was short, both areas looked aligned, so the mismatch only appeared after the scrollbar showed up.

Root cause:

- The scrollbar originally lived directly on the nav content area.
- Once the scrollbar appeared, only the lower content area lost usable width.
- The title area did not participate in that width change, so the two sections no longer looked aligned.

Final fix:

- Introduced a dedicated inner scroll wrapper: `.codex-right-outline__scroll`.
- Moved vertical scrolling from the nav itself to that wrapper.
- Added `scrollbar-gutter: stable` so scrollbar width is reserved predictably.
- Added `box-sizing: border-box` to the title, nav, and items so their paddings stay inside the same width model.

Why this works:

- The scrollable region now owns the scrollbar consistently.
- Width no longer changes only when the scrollbar appears.
- The title and content sections keep a stable visual alignment.

### 2. The title and outline content overlapped while scrolling

Symptom:

- When the outline content scrolled upward, the text could visually collide with the `Outline` title region.

Earlier failed direction:

- A sticky title with a translucent cover reduced the overlap but created visible color layering and looked detached from the panel.

Final fix:

- Split the panel into two siblings:
  - `.codex-right-outline__title`
  - `.codex-right-outline__scroll`
- Kept the title outside the scrolling region.
- Let only the inner scroll wrapper move.

Why this works:

- Scrolling content never passes underneath the title block.
- The title remains visible without needing sticky overlays or special masks.
- The panel keeps one consistent surface instead of stacking multiple background treatments.

### 3. The scrollbar extended into the rounded corners

Symptom:

- At the top or bottom extremes, the scrollbar visually touched or escaped the rounded panel corners.

Root cause:

- The scrollable area originally sat too close to the panel edges.
- The rounded outer shell and the scrollbar track did not have enough internal breathing room.

Final fix:

- Kept the rounded shell on `#codex-right-outline`.
- Added `overflow: hidden` to the outer panel so anything beyond the panel radius is clipped.
- Kept scrolling inside `.codex-right-outline__scroll` instead of the outer shell.
- Reserved a bottom inset with `--codex-right-outline-scroll-gap`.
- Reserved the top area naturally through the dedicated title/header region and `--codex-right-outline-header-space` in the height calculation.

Why this works:

- The visible scrollbar stays inside an inner scrolling box.
- The rounded outer shell clips any overflow cleanly.
- The track no longer presses directly into the top or bottom rounded corners.

## Right Panel CSS Structure

The right-panel CSS does four separate jobs:

1. Space reservation for the editor:

```css
body.codex-right-outline-active content {
  padding-right: calc(var(--codex-right-outline-width) + var(--codex-right-outline-gap) + 24px);
}
```

2. Outer floating shell:

```css
#codex-right-outline {
  position: fixed;
  top: var(--codex-right-outline-top);
  right: 24px;
  width: var(--codex-right-outline-width);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
```

3. Inner scrolling split:

```css
#codex-right-outline .codex-right-outline__title { ... }

#codex-right-outline .codex-right-outline__scroll {
  overflow-y: auto;
  scrollbar-gutter: stable;
}

#codex-right-outline .codex-right-outline__nav { ... }
```

4. Outline item styling:

```css
#codex-right-outline .codex-right-outline__item { ... }
#codex-right-outline .codex-right-outline__item.is-active { ... }
#codex-right-outline .codex-right-outline__item--h1 { ... }
...
#codex-right-outline .codex-right-outline__item--h6 { ... }
```

## Right Panel JS Structure

The right-panel JavaScript has three main parts:

### Boot and gating

- `hasThemeSupport()`
- `shouldShow()`
- `start()`
- `boot()`

These functions decide whether the panel should exist at all.

### DOM creation and outline building

- `ensureRoot()`
- `getHeadings()`
- `buildOutline()`

These functions create the panel DOM, collect headings, and render the buttons.

### Interaction and synchronization

- `scrollToHeading()`
- `updateActiveHeading()`
- `scheduleBuild()`
- `bindScroll()`
- `bindResize()`
- `bindWriteObserver()`
- `bindThemeObserver()`

These functions keep the panel synchronized with Typora's editor content and UI state.

## What Changed Compared With The Original Typora Code

### Added

- A new runtime file: `appsrc/right-outline.js`
- A new deferred script include in `index.html`
- A new independent right outline DOM injected at runtime
- A new set of `--codex-right-outline-*` theme variables
- A new `body.codex-right-outline-active` layout state
- A new right floating panel style block in all `bloom*.css`
- A native-safe `--bg-native` color path in all `bloom*.css`

### Intentionally not changed

- Typora's `main.js` in the final version
- Typora's left sidebar DOM structure
- Typora's file-tree behavior
- Typora's native outline dropdown behavior
- Typora's original `#toc-dropmenu` rendering path

## Window Background Notes

- **Symptom:** After quitting Typora you could open a document and see the title bar in the normal theme shade, but closing and reopening the tab left the top chrome in a pale purple tint and sometimes caused a whole-window blue flash.
- **Actual root cause:** Typora persists the editor background into the native window state. With the Bloom themes, `body` was feeding Typora an `oklch(...)` color. Typora's native side did not normalize that correctly and ended up caching invalid values in `~/Library/Preferences/abnerworks.Typora.plist`, such as `backgroundColor = "rgba(0, 0, 350, 256)"` and `backgroundColor2 = [0.98, 0.01, 350, 1]`.
- **Final fix:** All `bloom-*.css` files keep the design colors in `oklch`, but also expose a native-safe `rgb(...)` companion:

```css
--bg-native: rgb(...);

body:not(.typora-export) {
  background-color: var(--bg-native) !important;
  --bg-color: var(--bg-native) !important;
}
```

- **Why this is minimal:** The visual theme still uses the original Bloom palette. Only Typora's native window background sync path sees the simplified `rgb(...)` value.
