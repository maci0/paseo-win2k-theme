<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/logo-dark.svg">
    <img src="docs/logo-light.svg" alt="Windows 2000 theme for Paseo" width="410">
  </picture>
</h1>

A [Paseo](https://paseo.sh) theme plugin built on [win2kcss](https://github.com/maci0/win2kcss) (`0.15.0`) that adds **Windows 2000** (light) and **Windows 2000 Dark** (dark): framed raised windows, gradient title bars, 3D bevels, and the Windows Standard and `win2kcss` dark color schemes.

![Paseo workspace in the Windows 2000 theme, with a menu open](assets/screenshot-chat.png)

![Paseo command center as a Windows 2000 dialog](assets/screenshot-dialog.png)

## Install

```bash
paseo plugin add maci0/win2k-theme
```

Then pick **Windows 2000** or **Windows 2000 Dark** under Settings → Appearance → Theme. Requires Paseo 0.22.0 or later.

## What it changes

On desktop and web:

- The sidebar and workspace are raised windows on the desktop (`#3a6ea5` light, `#101418` dark).
- Title bars use the active caption gradient (`#0a246a` → `#a6caf0` light, `#1c4f7c` → `#3c729a` dark), and switch to the inactive gradient when the sidebar has focus. Settings, New workspace, compact viewports, dialogs, Command Center, and the workspace switcher get caption bars too.
- Push buttons, caption buttons, window controls, composer primary actions, tabs, menus, hover cards, popovers and dialogs get two-tone 3D bevels. Dropdown triggers become sunken combo boxes with a 16px raised drop-down arrow button; toolbar buttons raise a 1px bevel on hover.
- Settings sections and the Schedules list render as etched Windows 2000 groupboxes with etched row dividers and raised shortcut keycaps.
- Explorer, Diff, and Pull Request toolbars use etched toolbar bars and sunken header panes (`win2k-toolbar` / `win2k-mmc-head`), the sidebar footer uses an etched status strip (`win2k-statusbar`), floating zoom bars use raised tool palettes (`win2k-palette`), markdown tables sit in sunken list-view wells with raised column headers (`win2k-table`), markdown `<details>` blocks and separators use etched Win2K dividers (`win2k-details` / `win2k-separator`), file and split drop targets use Win2K drop frames (`win2k-drop` / `win2k-over`), and the fatal crash boundary renders as a Windows 2000 blue screen (`win2k-stop`).
- Toggle switches sit in a sunken track with a raised thumb; segmented controls sit in a sunken strip with a latched dithered selection; progress bars draw whole 8px highlight blocks inside a sunken well (plus walking blocks for indeterminate bars); range sliders use sunken grooves with raised 3D thumbs (`win2k-trackbar`); checkboxes sit in sunken boxes.
- Text fields, search containers, the composer, code blocks and your prompts are sunken wells.
- Selected sidebar rows, settings items, command center rows, menu items and text selection use Highlight with white text; tooltips and alerts use InfoBk (`#ffffe1` light, `#3b3a24` dark) with a 1px frame.
- 16px scrollbars with arrow buttons on the dithered track (replacing the rounded overlay pill), the arrow, hand, I-beam and resize cursors, square corners, and Tahoma where installed.

The iOS and Android apps get the colors only.

## Colors

Light values come from the `HKCU\Control Panel\Colors` defaults in [win2kcss](https://github.com/maci0/win2kcss); dark values come from `win2kcss` `dark.css` (all text >= 4.5:1 contrast).

| Paseo color       | Windows 2000 | Windows 2000 Dark | `win2kcss` token             |
| ----------------- | ------------ | ----------------- | ---------------------------- |
| `background`      | `#d4d0c8`    | `#33383e`         | `--sys-face`                 |
| `foreground`      | `#000000`    | `#ffffff`         | `--sys-text`                 |
| `raised`          | `#ffffff`    | `#1b1e22`         | `--sys-window`               |
| `control`         | `#ffffff`    | `#1b1e22`         | `--sys-window`               |
| `border`          | `#808080`    | `#707478`         | `--sys-shadow` / `--sys-hilight` |
| `accent`          | `#0a246a`    | `#1c4f7c`         | `--sys-sel`                  |
| `mutedForeground`      | `#404040`    | `#a4a6a8`         | `--sys-dk-shadow` / `--sys-gray-text` |
| `foregroundExtraMuted` | `#595959`    | `#a4a6a8`         | accessible `--sys-gray-text` |
| `ring`                 | `#808080`    | `#707478`         | `--sys-gray-text` / `--sys-hilight` |
| `sidebar`              | `#ffffff`    | `#1b1e22`         | `--sys-window`               |
| `sidebarHover`         | `#d4d0c8`    | `#33383e`         | `--sys-face`                 |
| `sidebarSelected`      | `#a6caf0`    | `#143757`         | `--sys-title-grad` / deep navy (web: `--sys-sel`) |
| `surface3`             | `#ffffff`    | `#24282d`         | `--sys-window` / `--sys-app-workspace` (web: `--sys-face`) |
| `surface4`             | `#808080`    | `#50585f`         | `--sys-shadow` / `--sys-ititle` |

In light mode, `sidebarSelected` uses GradientActiveCaption (`#a6caf0`) so black text stays readable in the native apps, and in dark mode it uses `#143757` so muted metadata stays >= 4.5:1 on native; on web and desktop the chrome overrides it to `--sys-sel` (`#0a246a` light, `#1c4f7c` dark) with white text. `surface3` uses distinct native bubble fills (`#ffffff` / `#24282d`) while web overrides `--colors-surface3` to `--sys-face`.

## How it works

`addTheme` registers both palettes above. On web and desktop, [client/web.ts](client/web.ts) mounts the extracted [win2kcss](https://github.com/maci0/win2kcss) token, cursor, scrollbar, and dark-scheme stylesheet ([client/win2kcss.ts](client/win2kcss.ts)) alongside the Paseo chrome bridge ([client/chrome.ts](client/chrome.ts)), setting `data-theme="win2k"` on `document.body` and toggling `win2k-dark` on both `document.documentElement` and `document.body` for the dark theme. The stylesheet, body/selection observers, and focus listener stay completely detached under other themes (only lightweight `:root` and `<head>` observers stay attached to detect theme switches), so switching themes applies or removes everything without a reload and costs nothing when inactive.

Neither [client/win2kcss.ts](client/win2kcss.ts) nor [client/chrome.ts](client/chrome.ts) uses `:has()`, `@container`, `[class*=]`, universal descendant (` *`) rules, or multi-argument `:is()`/`:where()` in rightmost compounds. Instead, [client/web.ts](client/web.ts) stamps lightweight structural attributes (`data-w2k-*`) once on mount in a single read-then-write animation frame pass (window frames, headers, toolbars, settings groupboxes, shortcut keycaps, text-field frames, segmented controls, compact headers, bordered push/combo controls, dialog panels, and Highlight-colored rows in Settings and Command Center), and tracks active/inactive title-bar focus via an O(1) `focusin` fast path.

`win2kcss` supplies the system color tokens, dark scheme, DrawEdge bevel layers, whole-device-pixel zoom scaling, cursors, selection highlight, and 16px scrollbars. [client/chrome.ts](client/chrome.ts) maps Paseo 0.22's React Native Web markup onto those tokens, including `@media (forced-colors: active)` High Contrast fallbacks.

## Limits

- The chrome hooks into Paseo's `data-testid` names and ARIA roles. Built and tested against the Paseo 0.22.4 web UI in Chromium; a Paseo update that renames those can drop parts of it until this plugin follows.
- Interface text sets `--paseo-ui-font` to the `win2kcss` font stack (Tahoma first, then Microsoft Sans Serif, `win2k fallback` with Tahoma line metrics over DejaVu Sans Condensed / Noto Sans / Liberation Sans, and sans-serif), overriding the interface font setting even when Tahoma is not installed.
- Light-mode secondary text uses ButtonDkShadow (`#404040`), not GrayText (`#808080`): GrayText on ButtonFace is 2.6:1, too faint to read.
- Generic dialogs and overlays without their own header title show "Paseo" in the caption bar.

## Development

```bash
bun install
# optional: only when re-syncing from a built ../win2kcss checkout
# bun run sync:win2kcss
bun run lint
bun run typecheck
bun test
paseo plugin install "$PWD"
paseo plugin reload win2k-theme
```

`bun run sync:win2kcss` extracts only the tokens, cursors, selection, scrollbars, and dark scheme from `../win2kcss` (or `WIN2KCSS_DIR`) into [client/win2kcss.ts](client/win2kcss.ts) so Paseo's plugin bundler can compile the plugin with no extra build step and without shipping unused `.win2k-*` rules.

`bun test` drives the client entry in [happy-dom](https://github.com/capricorn86/happy-dom) and checks the registered palettes, stylesheet and `data-theme` / `win2k-dark` lifecycle, push-button, dialog, and selected-row marking, and cleanup.

Changes are logged in [docs/provenance.md](docs/provenance.md).
