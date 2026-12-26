// Windows 2000 chrome bridge for Paseo 0.22+ web and desktop apps, built on win2kcss.
// Contains zero :has() selectors, zero @container queries, and zero universal ` *`
// descendant selectors: client/web.ts mounts this stylesheet only while a Windows 2000
// palette is active and stamps structural attributes once on mount.

const HEADER = `[data-testid="composer-dock-header"]`;
const NEW_WS_HEADER = `[data-testid="new-workspace-header"]`;
export const COMPACT_HEADER_ATTRIBUTE = "data-w2k-compact-header";
const COMPACT_HEADER = `[${COMPACT_HEADER_ATTRIBUTE}="true"]`;
const HEADERS = `:is(${HEADER}, ${NEW_WS_HEADER}, ${COMPACT_HEADER})`;
const TAB = `[data-testid="workspace-tabs-row"] [data-testid^="workspace-tab-"][role="button"]`;

// Fast hashed leaf selectors (avoids Blink's universal `*` bucket on ancestor checks).
const TEXT = `:is([dir="auto"], span)`;
const SVG_ICON = `:is(svg, path, line, polyline, circle, rect, polygon)`;

export const CONTROL_ATTRIBUTE = "data-w2k-control";
export const DIALOG_PANEL_ATTRIBUTE = "data-w2k-dialog-panel";
export const SELECTED_ROW_ATTRIBUTE = "data-w2k-selected";
export const WINDOW_ATTRIBUTE = "data-w2k-win";
export const TRANSPARENT_ATTRIBUTE = "data-w2k-transparent";
export const TITLE_ATTRIBUTE = "data-w2k-title";
export const MENU_OFFSET_ATTRIBUTE = "data-w2k-menu-offset";
export const SIDEBAR_FOCUS_ATTRIBUTE = "data-w2k-sidebar-focus";
export const SEGMENTED_ATTRIBUTE = "data-w2k-segmented";
export const SEGMENT_ATTRIBUTE = "data-w2k-segment";
export const FIELD_ATTRIBUTE = "data-w2k-field";
export const GROUP_ATTRIBUTE = "data-w2k-group";
export const KBD_ATTRIBUTE = "data-w2k-kbd";
export const PRIMARY_ACTION_ATTRIBUTE = "data-w2k-primary-action";
export const DARK_CLASS = "win2k-dark";

const PUSH = `[${CONTROL_ATTRIBUTE}="push"]`;
const COMBO = `[${CONTROL_ATTRIBUTE}="combo"]`;
const SIDEBAR_WIN = `[${WINDOW_ATTRIBUTE}="sidebar"]`;
const MAIN_WIN = `[${WINDOW_ATTRIBUTE}="main"]`;
const PRIMARY_ACTION = `[${PRIMARY_ACTION_ATTRIBUTE}="true"]`;
const MENU_ITEM = `:is([data-menu-item="true"], [role="menuitem"], [role="option"], [role="menu"] [role="button"])`;

/** The light and dark palettes' root variables as Paseo writes them. */
export const PALETTE_VARIABLES: Readonly<Record<string, string>> = {
  "--colors-surface0": "#d4d0c8",
  "--colors-surface2": "#ffffff",
  "--colors-accent": "#0a246a",
};

export const DARK_PALETTE_VARIABLES: Readonly<Record<string, string>> = {
  "--colors-surface0": "#33383e",
  "--colors-surface2": "#1b1e22",
  "--colors-accent": "#1c4f7c",
};

export const CHROME_CSS = `
body[data-theme="win2k"] {
  /* Preserve Paseo's configured font-size ramp while applying win2kcss's Tahoma stack. */
  font: revert;
  letter-spacing: revert;

  /* Derived shades Paseo computes from the palette that Windows 2000 draws differently. */
  --colors-accent-foreground: var(--sys-sel-text);
  --colors-primary: var(--sys-sel);
  --colors-primary-foreground: var(--sys-sel-text);
  --colors-surface-sidebar-hover: var(--sys-face);
  --colors-surface-sidebar-selected: var(--sys-sel);
  --colors-surface3: var(--sys-face);
  --enrm-selection-bg: var(--sys-sel);
  --paseo-ui-font: var(--win2k-font);
}

/* Square corners everywhere while this stylesheet is mounted (bare * avoids ancestor walks). */
* {
  border-radius: 0 !important;
}

/* Defeat Paseo's overlay scrollbar hiding so real 16px win2kcss scrollbars draw everywhere. */
[data-overlay-scrollbar="true"]::-webkit-scrollbar {
  display: block !important;
  width: 16px !important;
  height: 16px !important;
}
[data-testid="workspace-overlay-scrollbar"] {
  display: none !important;
}

/* Cursors from win2kcss cursors.css: arrow on controls, hand on links, I-beam in text fields. */
:is(button, [role="button"], [role="tab"], [role="menuitem"], [role="radio"], [role="checkbox"], [role="switch"], [aria-haspopup="menu"], [aria-expanded]) {
  cursor: var(--win2k-cursor-arrow) !important;
}
:is(a[href], [role="link"]) {
  cursor: var(--win2k-cursor-link) !important;
}
:is(textarea, input, [contenteditable="true"]) {
  cursor: var(--win2k-cursor-text) !important;
}
:is([data-testid="left-sidebar-resize-handle"], [data-testid="workspace-split-resize-handle"]) {
  cursor: var(--win2k-cursor-ew) !important;
}
[data-testid="workspace-split-resize-handle"][aria-orientation="horizontal"] {
  cursor: var(--win2k-cursor-ns) !important;
}

/* Desktop: desktop color shows between the raised sidebar and main window frames. */
[data-testid="wide-shell"] {
  background-color: var(--sys-desktop) !important;
}
[data-testid="wide-shell"] :is([${TRANSPARENT_ATTRIBUTE}="true"], [data-testid="leading-region-slot"], [data-testid="agent-list-panel"]) {
  background-color: transparent !important;
}
:is(${SIDEBAR_WIN}, ${MAIN_WIN}) {
  margin: 5px;
  border: var(--win2k-edge) solid transparent !important;
}
${SIDEBAR_WIN} {
  background: var(--win2k-frame), var(--sys-window) !important;
}
${MAIN_WIN} {
  background: var(--win2k-frame), var(--sys-face) !important;
}

/* Title bars: win2kcss active/inactive caption gradients, toggled O(1) via data-w2k-sidebar-focus. */
${HEADERS} {
  background: var(--win2k-titlebar) !important;
  min-height: 36px;
}
${HEADERS}[${SIDEBAR_FOCUS_ATTRIBUTE}="true"] {
  background: var(--win2k-ititlebar) !important;
}
${HEADERS} [data-testid="workspace-header-title"],
${HEADERS} [data-testid="workspace-header-title"] ${TEXT} {
  color: var(--sys-title-text) !important;
  font-weight: 700 !important;
}
${HEADERS} [data-testid="workspace-header-subtitle"],
${HEADERS} [data-testid="workspace-header-subtitle"] ${TEXT},
${COMPACT_HEADER} ${TEXT} {
  color: var(--sys-title-text) !important;
}
${HEADER} [data-testid="workspace-header-subtitle"],
${HEADER} [data-testid="workspace-header-subtitle"] ${TEXT} {
  font-weight: 400 !important;
  opacity: 0.88;
}
${HEADER} [data-testid="workspace-header-subtitle"]::before {
  content: "- ";
  font-weight: 400;
  opacity: 0.75;
}
${COMPACT_HEADER} ${SVG_ICON} {
  color: var(--sys-title-text) !important;
  stroke: var(--sys-title-text) !important;
}
${HEADERS}[${SIDEBAR_FOCUS_ATTRIBUTE}="true"] :is([data-testid="workspace-header-title"], [data-testid="workspace-header-subtitle"]),
${HEADERS}[${SIDEBAR_FOCUS_ATTRIBUTE}="true"] :is([data-testid="workspace-header-title"], [data-testid="workspace-header-subtitle"]) ${TEXT} {
  color: var(--sys-ititle-text) !important;
}
${SIDEBAR_WIN}::before {
  content: "Paseo";
  flex: none;
  height: 18px;
  padding: 0 4px;
  font: 700 var(--win2k-font-size) / 18px var(--win2k-font);
  color: var(--sys-ititle-text);
  background: var(--win2k-ititlebar);
}
${SIDEBAR_WIN}[${SIDEBAR_FOCUS_ATTRIBUTE}="true"]::before {
  color: var(--sys-title-text);
  background: var(--win2k-titlebar);
}
${HEADERS}[${TITLE_ATTRIBUTE}]::before {
  content: attr(${TITLE_ATTRIBUTE});
  position: absolute;
  top: 0;
  left: 8px;
  line-height: 36px;
  font-weight: 700;
  color: var(--sys-title-text);
}
${HEADERS}[${MENU_OFFSET_ATTRIBUTE}="true"]::before {
  left: 40px;
}
${HEADERS}[${SIDEBAR_FOCUS_ATTRIBUTE}="true"]::before {
  color: var(--sys-ititle-text);
}

/* Caption buttons (header and Electron window controls): raised push-button bevel. */
${HEADERS} :is(button, [role="button"]),
[data-testid="desktop-window-controls"] :is(button, [role="button"]) {
  border: var(--win2k-edge) solid transparent !important;
  background: var(--win2k-raised), var(--sys-face) !important;
  color: var(--sys-text) !important;
}
${HEADERS} :is(button, [role="button"]) ${TEXT},
[data-testid="desktop-window-controls"] :is(button, [role="button"]) ${TEXT} {
  color: var(--sys-text) !important;
}
${HEADERS} :is(button, [role="button"]) ${SVG_ICON},
[data-testid="desktop-window-controls"] :is(button, [role="button"]) ${SVG_ICON} {
  color: var(--sys-text) !important;
  stroke: var(--sys-text) !important;
}
${HEADERS} :is(button, [role="button"]):active,
[data-testid="desktop-window-controls"] :is(button, [role="button"]):active {
  background: var(--win2k-pressed), var(--sys-face) !important;
}

/* Flat toolbar buttons (win2k-tool): transparent at rest (including plugin toolbar chips & voice button),
   1px raised bevel on hover, 1px sunken bevel on press/open. */
[data-testid="message-input-root"] :is(button, [role="button"], [aria-haspopup="menu"], [aria-expanded]):not(${PRIMARY_ACTION}) {
  border: var(--win2k-px) solid transparent !important;
  background: transparent !important;
  box-shadow: none !important;
}
[data-testid="message-input-root"] :is(button, [role="button"], [aria-haspopup="menu"], [aria-expanded]):not(${PRIMARY_ACTION}) div:not(:empty),
[data-testid="plugin-toolbar-items"] div:not(:empty) {
  background: transparent !important;
  border-color: transparent !important;
  box-shadow: none !important;
}
:is([data-testid="message-input-root"], [data-testid="sidebar-footer"], [data-testid="workspace-tabs-row"]) :is(button, [role="button"], [aria-haspopup="menu"], [aria-expanded]):not(${TAB}):not(${PRIMARY_ACTION}):hover {
  background: var(--win2k-raised-thin) !important;
  box-shadow: none !important;
}
:is([data-testid="message-input-root"], [data-testid="sidebar-footer"], [data-testid="workspace-tabs-row"]) :is(button, [role="button"], [aria-haspopup="menu"], [aria-expanded]):not(${TAB}):not(${PRIMARY_ACTION}):is(:active, [aria-expanded="true"], [aria-pressed="true"], [aria-current]) {
  background: var(--win2k-sunken-thin) !important;
  box-shadow: none !important;
}

/* Workspace tabs (win2k-tab): chamfered upper corners, active tab joined seamlessly to the page below. */
[data-testid="workspace-tabs-row"] {
  padding-top: 4px !important;
  align-items: flex-end !important;
  background-color: var(--sys-face) !important;
  border-bottom: var(--win2k-px) solid var(--sys-hilight) !important;
  overflow: visible !important;
}
[data-testid="workspace-tabs-row"] [data-testid="workspace-tabs-scroll"] {
  overflow-y: visible !important;
}
[data-testid="workspace-tabs-row"] [data-testid="workspace-tabs-scroll"] > div {
  align-items: flex-end !important;
  overflow: visible !important;
}
${TAB} {
  border: 0 !important;
  background: var(--win2k-tab) !important;
  margin-top: 2px !important;
  padding-top: 3px !important;
}
${TAB}[aria-selected="true"] {
  margin-top: 0 !important;
  margin-bottom: -1px !important;
  padding-bottom: 2px !important;
  z-index: 2 !important;
}

/* Composer track pills (e.g. "4/4 tasks", "Standard", "+11 -5"): sleek Win2K raised buttons. */
[data-testid="composer-track-scroll"] > div > div {
  gap: 6px !important;
  padding: 2px 0 !important;
}
[data-testid="composer-track-scroll"] [role="button"] {
  min-height: 22px !important;
  padding: 1px 8px !important;
  border: var(--win2k-edge) solid transparent !important;
  background: var(--win2k-raised), var(--sys-face) !important;
  color: var(--sys-text) !important;
  box-shadow: none !important;
}
[data-testid="composer-track-scroll"] [role="button"] ${TEXT} {
  color: var(--sys-text) !important;
}
[data-testid="composer-track-scroll"] [role="button"]:active {
  background: var(--win2k-pressed), var(--sys-face) !important;
}
[data-testid="composer-track-scroll"] [role="button"][aria-expanded="true"] {
  background: var(--win2k-pressed), var(--win2k-dither) !important;
}

/* Settings cards as Windows 2000 etched groupboxes on --sys-face so 3D sunken inputs pop. */
[${GROUP_ATTRIBUTE}="true"] {
  border: var(--win2k-edge) solid transparent !important;
  background: var(--win2k-etched), var(--sys-face) !important;
}
[${GROUP_ATTRIBUTE}="true"] > div + div {
  border-top: var(--win2k-edge) solid transparent !important;
  background: var(--win2k-etched-h) !important;
}

/* Shortcut keycaps: crisp raised Win2K keycaps on Settings -> Shortcuts, clean text in menus/command center. */
[data-testid^="shortcut-row-"] [${KBD_ATTRIBUTE}="true"] {
  border: var(--win2k-px) solid transparent !important;
  background: var(--win2k-raised-thin), var(--sys-face) !important;
  padding: 1px 6px !important;
}
[${KBD_ATTRIBUTE}="true"] > div:first-child {
  display: none !important;
}
[data-testid^="shortcut-row-"] [${KBD_ATTRIBUTE}="true"] ${TEXT} {
  color: var(--sys-text) !important;
}

/* Chat stream markdown links, subtle inline code, sunken code blocks, and quiet status-pane tool summaries. */
.enrm-text a,
.enrm-text a::after {
  color: var(--sys-hot) !important;
  font-variant-emoji: text !important;
  font-family: Tahoma, "DejaVu Sans", "Liberation Sans", sans-serif !important;
}
.enrm-text code {
  border: var(--win2k-px) solid color-mix(in srgb, var(--sys-shadow) 45%, transparent) !important;
  background: color-mix(in srgb, var(--sys-window) 45%, var(--sys-face)) !important;
  padding: 0 3px !important;
}
.enrm-text pre code {
  border: 0 !important;
  background: transparent !important;
  padding: 0 !important;
}
.enrm-text pre {
  border: var(--win2k-edge) solid transparent !important;
  background: var(--win2k-sunken), var(--sys-window) !important;
}
:is([data-testid="tool-call-group"], [data-testid="tool-call-badge"]) > div:first-child {
  border: var(--win2k-px) solid transparent !important;
  background: var(--win2k-sunken-thin), var(--sys-face) !important;
}

/* Selected sidebar, settings sidebar, and command-center rows: Highlight with white text and icons. */
:is([data-testid^="sidebar-"], [data-testid^="plugin-sidebar-"])[aria-selected="true"],
:is([data-testid^="sidebar-"], [data-testid^="plugin-sidebar-"])[aria-selected="true"] ${TEXT},
[${SELECTED_ROW_ATTRIBUTE}="true"],
[${SELECTED_ROW_ATTRIBUTE}="true"] ${TEXT} {
  color: var(--sys-sel-text) !important;
}
[${SELECTED_ROW_ATTRIBUTE}="true"] {
  background-color: var(--sys-sel) !important;
}
:is([data-testid^="sidebar-"], [data-testid^="plugin-sidebar-"])[aria-selected="true"] ${SVG_ICON},
[${SELECTED_ROW_ATTRIBUTE}="true"] ${SVG_ICON} {
  stroke: var(--sys-sel-text) !important;
}
/* Keep hovered trailing action buttons flat on the Highlight row instead of drawing a grey box. */
[data-testid^="sidebar-"][aria-selected="true"] [tabindex="0"] {
  background: transparent !important;
  border-color: transparent !important;
}
[data-testid^="sidebar-"][aria-selected="true"] [tabindex="0"]:hover {
  outline: var(--win2k-px) solid var(--sys-sel-text);
  outline-offset: -1px;
}
/* Match Paseo's SVG trailing-action fade scrim to Highlight on selected sidebar rows. */
[data-testid^="sidebar-"][aria-selected="true"] linearGradient stop {
  stop-color: var(--sys-sel) !important;
}

/* Toggle switches (win2k-switch): sunken track with a raised 3D thumb. */
[role="switch"] [data-switch-track="true"] {
  border: var(--win2k-edge) solid transparent !important;
  background: var(--win2k-sunken), var(--sys-face) !important;
  box-shadow: none !important;
}
[role="switch"][aria-checked="true"] [data-switch-track="true"] {
  background: var(--win2k-sunken), var(--sys-sel) !important;
}
[role="switch"] [data-switch-track="true"] > div {
  border: var(--win2k-edge) solid transparent !important;
  background: var(--win2k-raised), var(--sys-face) !important;
  box-shadow: none !important;
}
[role="switch"]:is([aria-disabled="true"], :disabled) {
  opacity: 1 !important;
}
[role="switch"]:is([aria-disabled="true"], :disabled) [data-switch-track="true"] {
  background: var(--win2k-sunken), var(--sys-face) !important;
}
[role="switch"]:is([aria-disabled="true"], :disabled) [data-switch-track="true"] > div {
  background: var(--win2k-raised), var(--win2k-dither) !important;
}
[role="switch"]:focus-visible [data-switch-track="true"] {
  outline: 1px dotted var(--sys-text) !important;
  outline-offset: 2px;
}

/* Segmented controls (win2k-segmented / win2k-segment): sunken strip with latched dithered selection. */
[${SEGMENTED_ATTRIBUTE}="true"] {
  padding: 1px !important;
  gap: 0 !important;
  border: var(--win2k-px) solid transparent !important;
  background: var(--win2k-sunken-thin), var(--sys-face) !important;
}
[${SEGMENT_ATTRIBUTE}="true"] {
  border: var(--win2k-edge) solid transparent !important;
  background: var(--win2k-raised), var(--sys-face) !important;
  box-shadow: none !important;
}
[${SEGMENT_ATTRIBUTE}="true"] ${TEXT} {
  color: var(--sys-text) !important;
}
[${SEGMENT_ATTRIBUTE}="true"]:active:not([aria-selected="true"]) {
  background: var(--win2k-pressed), var(--sys-face) !important;
}
[${SEGMENT_ATTRIBUTE}="true"][aria-selected="true"] {
  background: var(--win2k-pressed), var(--win2k-dither) !important;
}

/* Checkboxes outside menus: sunken box with high-contrast tick. */
[role="checkbox"]:not([data-menu-item="true"]) > div:first-child {
  border: var(--win2k-edge) solid transparent !important;
  background: var(--win2k-sunken), var(--sys-window) !important;
}
[role="checkbox"]:not([data-menu-item="true"]) > div:first-child ${SVG_ICON} {
  color: var(--sys-window-text) !important;
  stroke: var(--sys-window-text) !important;
}

/* Text fields, search containers, composer, and read-only user prompts: sunken 2px well. */
[data-testid="message-input-root"] > div > div > div:first-child,
[${FIELD_ATTRIBUTE}="true"],
input,
textarea {
  border: var(--win2k-edge) solid transparent !important;
  background: var(--win2k-sunken), var(--sys-window) !important;
  color: var(--sys-window-text) !important;
}
:is([data-testid="message-input-root"], [${FIELD_ATTRIBUTE}="true"]) :is(input, textarea) {
  border: 0 !important;
  background: transparent !important;
  color: var(--sys-window-text) !important;
}
[data-testid="user-message"] {
  --colors-surface3: var(--sys-window);
}
[data-testid="user-message"] > div > div:first-child {
  border: var(--win2k-edge) solid transparent !important;
  background: var(--win2k-sunken), var(--sys-window) !important;
}

/* Push buttons (win2k-button) and composer primary submit/stop actions. */
${PUSH},
${PRIMARY_ACTION} {
  border: var(--win2k-edge) solid transparent !important;
  background: var(--win2k-raised), var(--sys-face) !important;
  box-shadow: none !important;
  opacity: 1 !important;
}
${PRIMARY_ACTION}:not(:disabled, [aria-disabled="true"]) {
  outline: var(--win2k-px) solid var(--sys-frame);
  outline-offset: -1px;
}
${PRIMARY_ACTION} div {
  background: transparent !important;
  border: 0 !important;
}
${PRIMARY_ACTION} ${SVG_ICON} {
  color: var(--sys-text) !important;
  stroke: var(--sys-text) !important;
}
${PRIMARY_ACTION}:is(:disabled, [aria-disabled="true"]) ${SVG_ICON} {
  color: var(--sys-gray-text) !important;
  stroke: var(--sys-gray-text) !important;
}
${PUSH}:active:not(:disabled, [aria-disabled="true"]),
${PRIMARY_ACTION}:active:not(:disabled, [aria-disabled="true"]) {
  background: var(--win2k-pressed), var(--sys-face) !important;
}
${PUSH}:focus-visible,
${PRIMARY_ACTION}:focus-visible {
  outline: 1px dotted var(--sys-text) !important;
  outline-offset: -4px;
}
${PUSH} ${TEXT},
${PRIMARY_ACTION} ${TEXT} {
  color: var(--sys-text) !important;
}
${PUSH}:is(:disabled, [aria-disabled="true"]),
${PUSH}:is(:disabled, [aria-disabled="true"]) ${TEXT},
${PRIMARY_ACTION}:is(:disabled, [aria-disabled="true"]) ${TEXT} {
  color: var(--sys-gray-text) !important;
  text-shadow: 1px 1px var(--sys-hilight);
}
body.${DARK_CLASS} ${PUSH}:is(:disabled, [aria-disabled="true"]),
body.${DARK_CLASS} ${PUSH}:is(:disabled, [aria-disabled="true"]) ${TEXT},
body.${DARK_CLASS} ${PRIMARY_ACTION}:is(:disabled, [aria-disabled="true"]) ${TEXT} {
  text-shadow: none;
}

/* Combo-box dropdowns (win2k-select): sunken field with 16px raised drop-down arrow button. */
${COMBO} {
  border: var(--win2k-edge) solid transparent !important;
  padding-right: 22px !important;
  background: var(--win2k-select), var(--sys-window) !important;
  color: var(--sys-window-text) !important;
  box-shadow: none !important;
}
${COMBO} ${TEXT} {
  color: var(--sys-window-text) !important;
}
${COMBO} svg.lucide-chevron-down {
  display: none !important;
}
${COMBO}:focus-visible {
  background: var(--win2k-select-focus), var(--sys-window) !important;
  outline: 0 !important;
  color: var(--sys-sel-text) !important;
}
${COMBO}:focus-visible ${TEXT} {
  color: var(--sys-sel-text) !important;
}
${COMBO}:is(:disabled, [aria-disabled="true"]) {
  opacity: 1 !important;
  background: var(--win2k-select-disabled), var(--sys-face) !important;
  color: var(--sys-gray-text) !important;
}
${COMBO}:is(:disabled, [aria-disabled="true"]) ${TEXT} {
  color: var(--sys-gray-text) !important;
}

/* Progress bars (win2k-progress): sunken thin well with whole 8px highlight blocks. */
[role="progressbar"][aria-valuenow] {
  height: 17px !important;
  padding: 1px !important;
  border: var(--win2k-px) solid transparent !important;
  background: var(--win2k-sunken-thin), var(--sys-face) !important;
}
[role="progressbar"][aria-valuenow] > div {
  background: var(--win2k-progress) !important;
}

/* Menus, comboboxes, popovers, hover cards, command center, switcher, and dialogs: raised window frame. */
:is(
  [role="menu"],
  [data-menu-surface="true"],
  [role="listbox"],
  [data-testid="combobox-desktop-container"],
  [data-testid="workspace-hover-card"],
  [data-testid="composer-autocomplete-popover"],
  [data-testid="command-center-panel"],
  [data-testid="workspace-switcher-hud"],
  [${DIALOG_PANEL_ATTRIBUTE}],
  dialog[open]
) {
  border: var(--win2k-edge) solid transparent !important;
  background: var(--win2k-frame), var(--sys-face) !important;
  box-shadow: 2px 2px 3px rgba(0, 0, 0, 0.35) !important;
  --colors-surface0: var(--sys-face);
  --colors-surface1: var(--sys-face);
}
[data-testid="command-center-panel"] {
  --colors-surface-selected: var(--sys-sel);
}

/* Dialogs, command center, and workspace switcher carry a Win2K caption bar. */
:is([${DIALOG_PANEL_ATTRIBUTE}], [data-testid="command-center-panel"], [data-testid="workspace-switcher-hud"])::before {
  content: "Paseo";
  flex: none;
  height: 18px;
  padding: 0 4px;
  font: 700 var(--win2k-font-size) / 18px var(--win2k-font);
  color: var(--sys-title-text);
  background: var(--win2k-titlebar);
}

/* Menu and combobox items: Highlight with white text and icons on hover, focus, or selection. */
${MENU_ITEM}:not([data-menu-disabled="true"], :disabled, [aria-disabled="true"]):is(:hover, :focus, :focus-visible, [aria-selected="true"]) {
  background-color: var(--sys-sel) !important;
  border-color: transparent !important;
  outline: 0 !important;
}
${MENU_ITEM}:not([data-menu-disabled="true"], :disabled, [aria-disabled="true"]):is(:hover, :focus, :focus-visible, [aria-selected="true"]) ${TEXT} {
  color: var(--sys-sel-text) !important;
}
${MENU_ITEM}:not([data-menu-disabled="true"], :disabled, [aria-disabled="true"]):is(:hover, :focus, :focus-visible, [aria-selected="true"]) ${SVG_ICON} {
  color: var(--sys-sel-text) !important;
  stroke: var(--sys-sel-text) !important;
}

/* Tooltips and alerts/toasts (win2k-tooltip / win2k-callout): InfoBk with 1px frame. */
[role="tooltip"],
[data-testid="app-toast"] > div,
div[role="alert"]:not([data-testid="app-toast"]) {
  border: var(--win2k-px) solid var(--sys-frame) !important;
  background: var(--sys-info) !important;
  color: var(--sys-info-text) !important;
  box-shadow: none !important;
}
[role="tooltip"] ${TEXT} {
  color: var(--sys-info-text) !important;
}
`;
