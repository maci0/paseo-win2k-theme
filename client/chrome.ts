// Windows 2000 chrome bridge for Paseo 0.22+ web and desktop apps, built on win2kcss.
// Colors, DrawEdge bevels, scrollbars, cursors, and scaling tokens come from win2kcss
// (loaded alongside this sheet while the theme is active); this bridge maps Paseo's
// React Native Web markup onto those tokens.

const SIDEBAR = `div:has(> [data-testid="sidebar-footer"])`;
const HEADER = `[data-testid="composer-dock-header"]`;
const NEW_WS_HEADER = `[data-testid="new-workspace-header"]`;
const HEADERS = `:is(${HEADER}, ${NEW_WS_HEADER})`;
const TAB = `[data-testid="workspace-tabs-row"] [data-testid^="workspace-tab-"][role="button"]`;
const SIDEBAR_FOCUSED = `#root:has(:is([data-testid="agent-list-panel"], [data-testid="settings-sidebar"]):focus-within)`;

// Windows and their frames exist only in the wide layout; compact screens keep the chrome alone.
const SIDEBARS = `[data-testid="wide-shell"] :is(${SIDEBAR}, [data-testid="settings-sidebar"])`;
const DECK = `[data-testid^="workspace-deck-entry-"]`;
const NEW_WS_WINDOW = `div:has(> ${NEW_WS_HEADER})`;
const MAIN_WINDOW = `[data-testid="wide-shell"] :is(${DECK}, [data-testid="settings-detail-pane"], ${NEW_WS_WINDOW}, div:has(> ${HEADER}):not(${DECK} *):not([data-testid="settings-detail-pane"] *))`;

const SEGMENT_BUTTON = `button[aria-selected]:not(${TAB}):not([data-testid^="sidebar-"])`;
const SEGMENTED = `div:has(> ${SEGMENT_BUTTON}):not([data-testid="workspace-tabs-row"])`;

export const PUSH_BUTTON_ATTRIBUTE = "data-w2k-push";
export const DIALOG_PANEL_ATTRIBUTE = "data-w2k-dialog-panel";
export const SELECTED_ROW_ATTRIBUTE = "data-w2k-selected";
export const DARK_CLASS = "win2k-dark";

const PUSH_BASE = `[${PUSH_BUTTON_ATTRIBUTE}="true"]:not(${TAB}):not(${HEADERS} *):not(${SEGMENT_BUTTON}):not([role="switch"]):not([role="checkbox"]):not([data-menu-item="true"])`;
const COMBO = `${PUSH_BASE}:has(svg.lucide-chevron-down)`;
const PUSH = `${PUSH_BASE}:not(:has(svg.lucide-chevron-down))`;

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

const styleQuery = (vars: Readonly<Record<string, string>>) =>
  `(${Object.entries(vars)
    .map(([name, value]) => `style(${name}: ${value})`)
    .join(" and ")})`;

const PALETTE_QUERY = `${styleQuery(PALETTE_VARIABLES)} or ${styleQuery(DARK_PALETTE_VARIABLES)}`;

export const CHROME_CSS = `
@container ${PALETTE_QUERY} {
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

  /* body, not #root: overlays and dialogs mount in #overlay-root or direct <body> children. */
  body[data-theme="win2k"] * {
    border-radius: 0 !important;
  }

  /* Cursors from win2kcss cursors.css: arrow on controls, hand on links, I-beam in text fields. */
  body[data-theme="win2k"] :is(button, [role="button"], [role="tab"], [role="menuitem"], [role="radio"], [role="checkbox"], [role="switch"], [aria-haspopup="menu"], [aria-expanded]) {
    cursor: var(--win2k-cursor-arrow) !important;
  }
  body[data-theme="win2k"] :is(a[href], [role="link"]) {
    cursor: var(--win2k-cursor-link) !important;
  }
  body[data-theme="win2k"] :is(textarea, input, [contenteditable="true"]) {
    cursor: var(--win2k-cursor-text) !important;
  }
  body[data-theme="win2k"] :is([data-testid="left-sidebar-resize-handle"], [data-testid="workspace-split-resize-handle"]) {
    cursor: var(--win2k-cursor-ew) !important;
  }
  body[data-theme="win2k"] [data-testid="workspace-split-resize-handle"][aria-orientation="horizontal"] {
    cursor: var(--win2k-cursor-ns) !important;
  }

  /* Restore real 16px win2kcss scrollbars on chat streams instead of the rounded overlay pill. */
  body[data-theme="win2k"] [data-overlay-scrollbar="true"]::-webkit-scrollbar {
    display: block !important;
  }
  body[data-theme="win2k"] [data-testid="workspace-overlay-scrollbar"] {
    display: none !important;
  }

  /* Desktop: #3a6ea5 shows between the raised sidebar and main window frames. */
  [data-testid="wide-shell"] {
    background-color: var(--sys-desktop) !important;
  }
  [data-testid="wide-shell"] :is(:has(${HEADERS}), [data-testid="leading-region-slot"], [data-testid="agent-list-panel"]) {
    background-color: transparent !important;
  }
  :is(${SIDEBARS}, ${MAIN_WINDOW}) {
    margin: 5px;
    border: var(--win2k-edge) solid transparent !important;
  }
  ${SIDEBARS} {
    background: var(--win2k-frame), var(--sys-window) !important;
  }
  ${MAIN_WINDOW} {
    background: var(--win2k-frame), var(--sys-face) !important;
  }

  /* Title bars: win2kcss caption gradients, switching active/inactive with sidebar focus. */
  ${HEADERS} {
    background: var(--win2k-titlebar) !important;
    min-height: 36px;
  }
  ${HEADERS} :is([data-testid="workspace-header-title"], [data-testid="workspace-header-subtitle"]),
  ${HEADERS} :is([data-testid="workspace-header-title"], [data-testid="workspace-header-subtitle"]) * {
    color: var(--sys-title-text) !important;
    font-weight: 700 !important;
  }
  ${SIDEBARS}::before {
    content: "Paseo";
    flex: none;
    height: 18px;
    padding: 0 4px;
    font: 700 var(--win2k-font-size) / 18px var(--win2k-font);
    color: var(--sys-ititle-text);
    background: var(--win2k-ititlebar);
  }
  ${SIDEBAR_FOCUSED} ${SIDEBARS}::before {
    color: var(--sys-title-text);
    background: var(--win2k-titlebar);
  }
  /* Screens without a workspace title get the app name; Settings and New workspace get their own. */
  ${HEADERS}:where(:not(:has([data-testid="workspace-header-title"])))::before {
    content: "Paseo";
    position: absolute;
    top: 0;
    left: 8px;
    line-height: 36px;
    font-weight: 700;
    color: var(--sys-title-text);
  }
  ${HEADERS}:has([data-testid="menu-button"]):not(:has([data-testid="workspace-header-title"]))::before {
    left: 40px;
  }
  [data-testid="settings-detail-pane"] ${HEADER}::before {
    content: "Settings";
  }
  ${NEW_WS_HEADER}::before {
    content: "New workspace";
  }
  ${SIDEBAR_FOCUSED} ${HEADERS} {
    background: var(--win2k-ititlebar) !important;
  }
  ${SIDEBAR_FOCUSED} ${HEADERS}::before,
  ${SIDEBAR_FOCUSED} ${HEADERS} :is([data-testid="workspace-header-title"], [data-testid="workspace-header-subtitle"]),
  ${SIDEBAR_FOCUSED} ${HEADERS} :is([data-testid="workspace-header-title"], [data-testid="workspace-header-subtitle"]) * {
    color: var(--sys-ititle-text) !important;
  }

  /* Caption buttons (header and Electron window controls): raised push-button bevel. */
  ${HEADERS} [role="button"],
  [data-testid="desktop-window-controls"] [role="button"] {
    border: var(--win2k-edge) solid transparent !important;
    background: var(--win2k-raised), var(--sys-face) !important;
    color: var(--sys-text) !important;
  }
  ${HEADERS} [role="button"] *,
  [data-testid="desktop-window-controls"] [role="button"] * {
    color: var(--sys-text) !important;
  }
  ${HEADERS} [role="button"]:active,
  [data-testid="desktop-window-controls"] [role="button"]:active {
    background: var(--win2k-pressed), var(--sys-face) !important;
  }

  /* Flat toolbar buttons (win2k-tool): 1px raised edge on hover, sunken on press. */
  :is([data-testid="message-input-root"], [data-testid="sidebar-footer"], [data-testid="workspace-tabs-row"]) [role="button"]:not(${TAB}):not([data-testid="workspace-create-submit"]):hover {
    background: var(--win2k-raised-thin) !important;
    box-shadow: none !important;
  }
  :is([data-testid="message-input-root"], [data-testid="sidebar-footer"], [data-testid="workspace-tabs-row"]) [role="button"]:not(${TAB}):not([data-testid="workspace-create-submit"]):is(:active, [aria-expanded="true"], [aria-pressed="true"], [aria-current]) {
    background: var(--win2k-sunken-thin) !important;
    box-shadow: none !important;
  }

  /* Workspace tabs (win2k-tab): chamfered upper corners, active tab joined to the page below. */
  [data-testid="workspace-tabs-row"] {
    border-bottom-color: var(--sys-hilight) !important;
  }
  ${TAB} {
    border: 0 !important;
    background: var(--win2k-tab) !important;
    margin-top: 2px;
  }
  ${TAB}[aria-selected="true"] {
    margin-top: 0;
    margin-bottom: -1px;
    z-index: 1;
  }

  /* Selected sidebar, settings sidebar, and command-center rows: Highlight navy with white text. */
  [data-testid^="sidebar-"][aria-selected="true"],
  [data-testid^="sidebar-"][aria-selected="true"] *,
  [${SELECTED_ROW_ATTRIBUTE}="true"],
  [${SELECTED_ROW_ATTRIBUTE}="true"] * {
    color: var(--sys-sel-text) !important;
  }
  [${SELECTED_ROW_ATTRIBUTE}="true"] {
    background-color: var(--sys-sel) !important;
  }
  [data-testid^="sidebar-"][aria-selected="true"] :is(svg.lucide, svg.lucide *),
  [${SELECTED_ROW_ATTRIBUTE}="true"] :is(svg.lucide, svg.lucide *) {
    stroke: var(--sys-sel-text) !important;
  }
  /* Keep hovered trailing action buttons flat on the Highlight navy row instead of drawing a grey box. */
  [data-testid^="sidebar-"][aria-selected="true"] [tabindex="0"] {
    background: transparent !important;
    border-color: transparent !important;
  }
  [data-testid^="sidebar-"][aria-selected="true"] [tabindex="0"]:hover {
    outline: var(--win2k-px) solid var(--sys-sel-text);
    outline-offset: -1px;
  }
  /* Match Paseo's SVG trailing-action fade scrim to Highlight navy on selected sidebar rows. */
  [data-testid^="sidebar-"][aria-selected="true"] linearGradient stop {
    stop-color: var(--sys-sel) !important;
  }

  /* Toggle switches (win2k-switch): sunken track with a raised 3D thumb. */
  body[data-theme="win2k"] [role="switch"] [data-switch-track="true"] {
    border: var(--win2k-edge) solid transparent !important;
    background: var(--win2k-sunken), var(--sys-face) !important;
    box-shadow: none !important;
  }
  body[data-theme="win2k"] [role="switch"][aria-checked="true"] [data-switch-track="true"] {
    background: var(--win2k-sunken), var(--sys-sel) !important;
  }
  body[data-theme="win2k"] [role="switch"] [data-switch-track="true"] > div {
    border: var(--win2k-edge) solid transparent !important;
    background: var(--win2k-raised), var(--sys-face) !important;
    box-shadow: none !important;
  }
  body[data-theme="win2k"] [role="switch"]:is([aria-disabled="true"], :disabled) [data-switch-track="true"] {
    background: var(--win2k-sunken), var(--sys-face) !important;
  }
  body[data-theme="win2k"] [role="switch"]:is([aria-disabled="true"], :disabled) [data-switch-track="true"] > div {
    background: var(--win2k-raised), var(--win2k-dither) !important;
  }
  body[data-theme="win2k"] [role="switch"]:focus-visible [data-switch-track="true"] {
    outline: 1px dotted var(--sys-text) !important;
    outline-offset: 2px;
  }

  /* Segmented controls (win2k-segmented / win2k-segment): sunken strip with latched dithered selection. */
  body[data-theme="win2k"] ${SEGMENTED} {
    padding: 1px !important;
    gap: 0 !important;
    border: var(--win2k-px) solid transparent !important;
    background: var(--win2k-sunken-thin), var(--sys-face) !important;
  }
  body[data-theme="win2k"] ${SEGMENTED} > ${SEGMENT_BUTTON} {
    border: var(--win2k-edge) solid transparent !important;
    background: var(--win2k-raised), var(--sys-face) !important;
    box-shadow: none !important;
  }
  body[data-theme="win2k"] ${SEGMENTED} > ${SEGMENT_BUTTON} * {
    color: var(--sys-text) !important;
  }
  body[data-theme="win2k"] ${SEGMENTED} > ${SEGMENT_BUTTON}:active:not([aria-selected="true"]) {
    background: var(--win2k-pressed), var(--sys-face) !important;
  }
  body[data-theme="win2k"] ${SEGMENTED} > ${SEGMENT_BUTTON}[aria-selected="true"] {
    background: var(--win2k-pressed), var(--win2k-dither) !important;
  }

  /* Checkboxes outside menus: sunken white box with black tick. */
  body[data-theme="win2k"] [role="checkbox"]:not([data-menu-item="true"]) > div:first-child {
    border: var(--win2k-edge) solid transparent !important;
    background: var(--win2k-sunken), var(--sys-window) !important;
  }
  body[data-theme="win2k"] [role="checkbox"]:not([data-menu-item="true"]) > div:first-child svg {
    color: var(--sys-window-text) !important;
    stroke: var(--sys-window-text) !important;
  }

  /* Text fields, search containers, composer, and read-only user prompts: sunken 2px well. */
  [data-testid="message-input-root"] > * > * > *:first-child,
  body[data-theme="win2k"] [data-testid$="-container"]:has(input),
  body[data-theme="win2k"] :is(input, textarea):not([data-testid="message-input-root"] *):not([data-testid$="-container"] *) {
    border: var(--win2k-edge) solid transparent !important;
    background: var(--win2k-sunken), var(--sys-window) !important;
    color: var(--sys-window-text) !important;
  }
  body[data-theme="win2k"] [data-testid$="-container"]:has(input) input {
    border: 0 !important;
    background: transparent !important;
    color: var(--sys-window-text) !important;
  }
  [data-testid="user-message"] {
    --colors-surface3: var(--sys-window);
  }
  [data-testid="user-message"] > * > *:first-child {
    border: var(--win2k-edge) solid transparent !important;
    background: var(--win2k-sunken), var(--sys-window) !important;
  }

  /* Push buttons (win2k-button): raised bevel on face grey, sunken when pressed, embossed when disabled. */
  body[data-theme="win2k"] ${PUSH},
  body[data-theme="win2k"] [data-testid="workspace-create-submit"] {
    border: var(--win2k-edge) solid transparent !important;
    background: var(--win2k-raised), var(--sys-face) !important;
    box-shadow: none !important;
  }
  body[data-theme="win2k"] [data-testid="workspace-create-submit"]:not(:disabled, [aria-disabled="true"]) {
    outline: var(--win2k-px) solid var(--sys-frame);
    outline-offset: -1px;
  }
  body[data-theme="win2k"] [data-testid="workspace-create-submit"] > div {
    background: transparent !important;
  }
  body[data-theme="win2k"] [data-testid="workspace-create-submit"] :is(svg, svg *) {
    stroke: var(--sys-text) !important;
  }
  body[data-theme="win2k"] [data-testid="workspace-create-submit"]:is(:disabled, [aria-disabled="true"]) :is(svg, svg *) {
    stroke: var(--sys-gray-text) !important;
  }
  body[data-theme="win2k"] ${PUSH}:active:not(:disabled, [aria-disabled="true"]),
  body[data-theme="win2k"] [data-testid="workspace-create-submit"]:active:not(:disabled, [aria-disabled="true"]) {
    background: var(--win2k-pressed), var(--sys-face) !important;
  }
  body[data-theme="win2k"] ${PUSH}:focus-visible,
  body[data-theme="win2k"] [data-testid="workspace-create-submit"]:focus-visible {
    outline: 1px dotted var(--sys-text) !important;
    outline-offset: -4px;
  }
  body[data-theme="win2k"] ${PUSH} *,
  body[data-theme="win2k"] [data-testid="workspace-create-submit"] * {
    color: var(--sys-text) !important;
  }
  body[data-theme="win2k"] ${PUSH}:is(:disabled, [aria-disabled="true"]),
  body[data-theme="win2k"] ${PUSH}:is(:disabled, [aria-disabled="true"]) *,
  body[data-theme="win2k"] [data-testid="workspace-create-submit"]:is(:disabled, [aria-disabled="true"]) * {
    color: var(--sys-gray-text) !important;
    text-shadow: 1px 1px var(--sys-hilight);
  }
  body[data-theme="win2k"].${DARK_CLASS} ${PUSH}:is(:disabled, [aria-disabled="true"]),
  body[data-theme="win2k"].${DARK_CLASS} ${PUSH}:is(:disabled, [aria-disabled="true"]) *,
  body[data-theme="win2k"].${DARK_CLASS} [data-testid="workspace-create-submit"]:is(:disabled, [aria-disabled="true"]) * {
    text-shadow: none;
  }

  /* Combo-box dropdowns (win2k-select): sunken field with 16px raised drop-down arrow button. */
  body[data-theme="win2k"] ${COMBO} {
    border: var(--win2k-edge) solid transparent !important;
    padding-right: 22px !important;
    background: var(--win2k-select), var(--sys-window) !important;
    color: var(--sys-window-text) !important;
    box-shadow: none !important;
  }
  body[data-theme="win2k"] ${COMBO} * {
    color: var(--sys-window-text) !important;
  }
  body[data-theme="win2k"] ${COMBO} svg.lucide-chevron-down {
    display: none !important;
  }
  body[data-theme="win2k"] ${COMBO}:focus-visible {
    background: var(--win2k-select-focus), var(--sys-window) !important;
    outline: 0 !important;
    color: var(--sys-sel-text) !important;
  }
  body[data-theme="win2k"] ${COMBO}:focus-visible * {
    color: var(--sys-sel-text) !important;
  }
  body[data-theme="win2k"] ${COMBO}:is(:disabled, [aria-disabled="true"]) {
    background: var(--win2k-select-disabled), var(--sys-face) !important;
    color: var(--sys-gray-text) !important;
  }
  body[data-theme="win2k"] ${COMBO}:is(:disabled, [aria-disabled="true"]) * {
    color: var(--sys-gray-text) !important;
  }

  /* Progress bars (win2k-progress): sunken thin well with whole 8px highlight blocks. */
  body[data-theme="win2k"] [role="progressbar"][aria-valuenow] {
    height: 17px !important;
    padding: 1px !important;
    border: var(--win2k-px) solid transparent !important;
    background: var(--win2k-sunken-thin), var(--sys-face) !important;
  }
  body[data-theme="win2k"] [role="progressbar"][aria-valuenow] > div {
    background: var(--win2k-progress) !important;
  }

  /* Menus, comboboxes, popovers, hover cards, command center, switcher, and dialogs: raised window frame. */
  body[data-theme="win2k"] :is(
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
  body[data-theme="win2k"] [data-testid="command-center-panel"] {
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

  /* Menu and combobox items: Highlight navy with HighlightText on hover, focus, or selection. */
  body[data-theme="win2k"] :is(
    [data-menu-item="true"],
    [role="menuitem"],
    [role="option"],
    [role="menu"] [role="button"]
  ):not([data-menu-disabled="true"], :disabled, [aria-disabled="true"]):is(:hover, :focus, :focus-visible, [aria-selected="true"]) {
    background-color: var(--sys-sel) !important;
    border-color: transparent !important;
    outline: 0 !important;
  }
  body[data-theme="win2k"] :is(
    [data-menu-item="true"],
    [role="menuitem"],
    [role="option"],
    [role="menu"] [role="button"]
  ):not([data-menu-disabled="true"], :disabled, [aria-disabled="true"]):is(:hover, :focus, :focus-visible, [aria-selected="true"]) * {
    color: var(--sys-sel-text) !important;
    stroke: var(--sys-sel-text);
  }

  /* Tooltips and alerts/toasts (win2k-tooltip / win2k-callout): InfoBk yellow with 1px black frame. */
  body[data-theme="win2k"] [role="tooltip"],
  body[data-theme="win2k"] [data-testid="app-toast"] > div,
  body[data-theme="win2k"] div[role="alert"]:not([data-testid="app-toast"]) {
    border: var(--win2k-px) solid var(--sys-frame) !important;
    background: var(--sys-info) !important;
    color: var(--sys-info-text) !important;
    box-shadow: none !important;
  }
  body[data-theme="win2k"] [role="tooltip"] * {
    color: var(--sys-info-text) !important;
  }
}
`;
