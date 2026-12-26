<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/logo-dark.svg">
    <img src="docs/logo-light.svg" alt="Windows 2000 theme for Paseo" width="410">
  </picture>
</h1>

A [Paseo](https://paseo.sh) theme plugin built on [win2kcss](https://github.com/maci0/win2kcss) (`0.10.0`) that adds **Windows 2000** (light) and **Windows 2000 Dark** (dark): framed raised windows, gradient title bars, 3D bevels, and the Windows Standard and `win2kcss` dark color schemes.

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
- Title bars use the active caption gradient (`#0a246a` → `#a6caf0` light, `#1c4f7c` → `#3c729a` dark), and switch to the inactive gradient when the sidebar has focus. Settings, New workspace, dialogs, Command Center, and the workspace switcher get caption bars too.
- Push buttons, caption buttons, window controls, tabs, menus, hover cards, popovers and dialogs get two-tone 3D bevels. Dropdown triggers become sunken combo boxes with a 16px raised drop-down arrow button; toolbar buttons raise a 1px bevel on hover.
- Toggle switches sit in a sunken track with a raised thumb; segmented controls sit in a sunken strip with a latched dithered selection; progress bars draw whole 8px highlight blocks inside a sunken well; checkboxes sit in sunken boxes.
- Text fields, search containers, the composer and your prompts are sunken wells.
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
| `mutedForeground` | `#404040`    | `#a4a6a8`         | `--sys-dk-shadow` / `--sys-gray-text` |
| `ring`            | `#808080`    | `#707478`         | `--sys-gray-text` / `--sys-hilight` |
| `sidebar`         | `#ffffff`    | `#1b1e22`         | `--sys-window`               |
| `sidebarHover`    | `#d4d0c8`    | `#33383e`         | `--sys-face`                 |
| `sidebarSelected` | `#a6caf0`    | `#1c4f7c`         | `--sys-title-grad` / `--sys-sel` |
| `surface3`        | `#d4d0c8`    | `#33383e`         | `--sys-face`                 |
| `surface4`        | `#808080`    | `#50585f`         | `--sys-shadow` / `--sys-ititle` |

In light mode, `sidebarSelected` uses GradientActiveCaption (`#a6caf0`) so black text stays readable in the native apps; on web and desktop the chrome overrides it to Hilight (`#0a246a`) with white text.

## How it works

`addTheme` registers both palettes above. On web and desktop, [client/web.ts](client/web.ts) loads the bundled [win2kcss](https://github.com/maci0/win2kcss) base and dark stylesheets ([client/win2kcss.ts](client/win2kcss.ts)) alongside the Paseo chrome bridge ([client/chrome.ts](client/chrome.ts)), setting `data-theme="win2k"` on `document.body` and toggling `win2k-dark` for the dark theme. The stylesheet and attributes are attached only while one of the two palettes matches on `:root`, and every bridge rule sits inside a CSS style query on those variables, so switching themes applies or removes everything without a reload and costs nothing under other themes.

`win2kcss` supplies the system color tokens, dark scheme, DrawEdge bevel layers, whole-device-pixel zoom scaling, cursors, selection highlight, and 16px scrollbars. [client/chrome.ts](client/chrome.ts) maps Paseo 0.22's React Native Web markup onto those tokens.

CSS cannot select on computed styles, so [client/web.ts](client/web.ts) watches the DOM while active and marks three things: bordered `<button>`, `[aria-haspopup="menu"]`, and `[aria-expanded]` controls (push buttons and combo boxes), the first opaque panel inside generic `role="dialog"` modals, and Highlight-colored rows inside Settings and Command Center.

## Limits

- The chrome hooks into Paseo's `data-testid` names and ARIA roles. Built and tested against the Paseo 0.22.4 web UI in Chromium; a Paseo update that renames those can drop parts of it until this plugin follows.
- The chrome needs CSS style queries on custom properties. The desktop app's Chromium has them; a browser without them gets the colors only.
- Interface text uses Tahoma when installed, which overrides the interface font setting while the theme is selected.
- Light-mode secondary text uses ButtonDkShadow (`#404040`), not GrayText (`#808080`): GrayText on ButtonFace is 2.6:1, too faint to read.
- Generic dialogs and overlays without their own header title show "Paseo" in the caption bar.

## Development

```bash
bun install
bun run sync:win2kcss
bun run lint
bun run typecheck
bun test
paseo plugin install "$PWD"
paseo plugin reload win2k-theme
```

`bun run sync:win2kcss` copies `dist/css/win2k.min.css` and `dist/css/dark.min.css` from `../win2kcss` (or `WIN2KCSS_DIR`) into [client/win2kcss.ts](client/win2kcss.ts) so Paseo's plugin bundler can compile the plugin with no extra build step.

`bun test` drives the client entry in [happy-dom](https://github.com/capricorn86/happy-dom) and checks the registered palettes, stylesheet and `data-theme` / `win2k-dark` lifecycle, push-button, dialog, and selected-row marking, and cleanup.

Changes are logged in [docs/provenance.md](docs/provenance.md).
