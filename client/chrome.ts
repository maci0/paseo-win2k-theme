// Windows 2000 chrome bridge for Paseo 0.22+ web and desktop apps, built on win2kcss.
// Contains zero :has() selectors, zero @container queries, zero universal ` *` descendant
// selectors, and zero multi-argument :is()/:where() in rightmost compounds: client/web.ts
// mounts this stylesheet only while a Windows 2000 palette is active and stamps structural
// attributes once on mount.

export const HEADER_ATTRIBUTE = "data-w2k-header";
export const TOOLBAR_ATTRIBUTE = "data-w2k-toolbar";
export const COMPACT_HEADER_ATTRIBUTE = "data-w2k-compact-header";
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

const HEADER = `[data-testid="composer-dock-header"]`;
const HDR = `[${HEADER_ATTRIBUTE}="true"]`;
const COMPACT_HEADER = `[${COMPACT_HEADER_ATTRIBUTE}="true"]`;
const TAB = `[data-testid="workspace-tabs-row"] [data-testid^="workspace-tab-"][role="button"]`;
const PUSH = `[${CONTROL_ATTRIBUTE}="push"]`;
const COMBO = `[${CONTROL_ATTRIBUTE}="combo"]`;
const SIDEBAR_WIN = `[${WINDOW_ATTRIBUTE}="sidebar"]`;
const MAIN_WIN = `[${WINDOW_ATTRIBUTE}="main"]`;
const PRIMARY_ACTION = `[${PRIMARY_ACTION_ATTRIBUTE}="true"]`;
const TEXT_INPUT = `input:not([type="checkbox"], [type="radio"], [type="range"], [type="color"], [type="file"], [type="button"], [type="submit"], [type="reset"], [type="image"], [type="hidden"])`;

const TEXT_TAGS = [`[dir="auto"]`, `span`] as const;
const SVG_TAGS = [`svg`, `path`, `line`, `polyline`, `circle`, `rect`, `polygon`] as const;
const STROKED_SVG_TAGS = SVG_TAGS.map((tag) => `${tag}[stroke]:not([stroke="none"])`);
const BUTTON_LIKE = [`button`, `[role="button"]`] as const;
const TOOLBAR_BUTTON_LIKE = [`button`, `[role="button"]`, `[aria-haspopup="menu"]`, `[aria-expanded]`] as const;

const CAPTION_SCOPES = [HDR, `[data-testid="desktop-window-controls"]`] as const;
const CAPTION_BUTTONS = join(CAPTION_SCOPES, BUTTON_LIKE);

const FLAT_EXCLUSION = `:not([data-testid^="workspace-tab-"], ${PRIMARY_ACTION}, ${PUSH}, ${COMBO}, [${SEGMENT_ATTRIBUTE}="true"], [data-testid="sidebar-usage"], :disabled, [aria-disabled="true"])`;
const FLAT_TOOLBAR_BUTTONS = TOOLBAR_BUTTON_LIKE.map((sel) => `[${TOOLBAR_ATTRIBUTE}] ${sel}${FLAT_EXCLUSION}`);
const COMPOSER_FLAT_BUTTONS = TOOLBAR_BUTTON_LIKE.map(
  (sel) => `[${TOOLBAR_ATTRIBUTE}="composer"] ${sel}${FLAT_EXCLUSION}`,
);

const MENU_ITEMS = [
  `[data-menu-item="true"]`,
  `[role="menuitem"]`,
  `[role="menuitemcheckbox"]`,
  `[role="menuitemradio"]`,
  `[role="option"]`,
  `[role="menu"] [role="button"]`,
] as const;
const MENU_ENABLED_SUFFIX = `:not([data-menu-disabled="true"], :disabled, [aria-disabled="true"])`;
const ACTIVE_MENU_STATES = [`:hover`, `:focus`, `:focus-visible`, `[aria-selected="true"]`] as const;
const ACTIVE_MENU_ITEMS = states(
  MENU_ITEMS.map((sel) => `${sel}${MENU_ENABLED_SUFFIX}`),
  ACTIVE_MENU_STATES,
);
const FOCUSED_MENU_ITEMS = MENU_ITEMS.map((sel) => `${sel}${MENU_ENABLED_SUFFIX}:focus-visible`);

const SELECTED_ROWS = [
  `[data-testid^="sidebar-"][aria-selected="true"]`,
  `[data-testid^="plugin-sidebar-"][aria-selected="true"]`,
  `[${SELECTED_ROW_ATTRIBUTE}="true"]`,
] as const;

const SIDEBAR_SELECTED_ROWS = [
  `[data-testid^="sidebar-"][aria-selected="true"]`,
  `[data-testid^="plugin-sidebar-"][aria-selected="true"]`,
] as const;

const DISABLED_STATES = [`:disabled`, `[aria-disabled="true"]`] as const;
const NOT_DISABLED = `:not(:disabled, [aria-disabled="true"])`;

function join(prefixes: readonly string[], suffixes: readonly string[]): string[] {
  const out: string[] = [];
  for (const prefix of prefixes) {
    for (const suffix of suffixes) out.push(`${prefix} ${suffix}`);
  }
  return out;
}

function states(bases: readonly string[], suffixes: readonly string[]): string[] {
  const out: string[] = [];
  for (const base of bases) {
    for (const suffix of suffixes) out.push(`${base}${suffix}`);
  }
  return out;
}

function list(selectors: readonly string[]): string {
  return selectors.join(",\n");
}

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
  /* Derived shades Paseo computes from the palette that Windows 2000 draws differently. */
  --colors-accent-foreground: var(--sys-sel-text);
  --colors-primary: var(--sys-sel);
  --colors-primary-foreground: var(--sys-sel-text);
  --colors-surface-sidebar-hover: var(--sys-face);
  --colors-surface-sidebar-selected: var(--sys-sel);
  --colors-surface3: var(--sys-face);
  --enrm-selection-bg: var(--sys-sel);
  --paseo-ui-font: var(--win2k-font);
  --w2k-disabled-shadow: 1px 1px var(--sys-hilight);
  --w2k-code-border: color-mix(in srgb, var(--sys-shadow) 45%, transparent);
  --w2k-indicator: var(--sys-sel);
}

body.${DARK_CLASS} {
  --w2k-disabled-shadow: none;
  --w2k-code-border: color-mix(in srgb, var(--sys-hilight) 45%, transparent);
  /* Matches win2kcss 0.15.0 dark-mode 3:1 progress/switch contrast on --sys-face. */
  --w2k-indicator: color-mix(in srgb, var(--sys-sel) 60%, var(--sys-text));
}

/* Square corners everywhere while this stylesheet is mounted, except circular radio buttons. */
* {
  border-radius: 0 !important;
}
[role="radio"],
[role="radio"] > div {
  border-radius: 9999px !important;
}

/* Defeat Paseo's overlay scrollbar hiding so real 16px win2kcss scrollbars draw in non-forced-colors mode. */
@media (forced-colors: none) {
  [data-overlay-scrollbar="true"]::-webkit-scrollbar {
    display: block !important;
    width: 16px !important;
    height: 16px !important;
  }
  [data-testid="workspace-overlay-scrollbar"] {
    display: none !important;
  }
  @supports not selector(::-webkit-scrollbar) {
    [data-overlay-scrollbar="true"] {
      scrollbar-width: auto !important;
      scrollbar-color: var(--sys-gray-text) color-mix(in srgb, var(--sys-hilight) 50%, var(--sys-scrollbar)) !important;
    }
  }
}

/* Cursors from win2kcss cursors.css (disabled under forced-colors / prefers-contrast: more to respect OS pointer settings). */
@media (forced-colors: none) and (prefers-contrast: no-preference) {
  button,
  [role="button"],
  [role="tab"],
  [role="menuitem"],
  [role="menuitemcheckbox"],
  [role="menuitemradio"],
  [role="option"],
  [role="radio"],
  [role="checkbox"],
  [role="switch"],
  [aria-haspopup="menu"],
  [aria-expanded] {
    cursor: var(--win2k-cursor-arrow) !important;
  }
  a[href],
  [role="link"] {
    cursor: var(--win2k-cursor-link) !important;
  }
  textarea${NOT_DISABLED},
  ${TEXT_INPUT}${NOT_DISABLED},
  [contenteditable="true"] {
    cursor: var(--win2k-cursor-text) !important;
  }
  [data-testid="left-sidebar-resize-handle"],
  [data-testid="workspace-split-resize-handle"],
  [data-testid="pr-pane-split-handle"] {
    cursor: var(--win2k-cursor-ew) !important;
  }
  [data-testid="workspace-split-resize-handle"][aria-orientation="horizontal"],
  [data-testid="pr-pane-split-handle"][aria-orientation="horizontal"] {
    cursor: var(--win2k-cursor-ns) !important;
  }
}

/* Splitters (win2k-splitter): keyboard focus outline on resizable pane handles. */
[data-testid="left-sidebar-resize-handle"]:focus-visible,
[data-testid="workspace-split-resize-handle"]:focus-visible,
[data-testid="pr-pane-split-handle"]:focus-visible {
  outline: 1px dotted var(--sys-text) !important;
  outline-offset: -1px;
}

/* Etched separators (win2k-separator) in menus, toolbars, and markdown content. */
[role="separator"]:not([aria-orientation="vertical"]),
.enrm-text hr {
  border: 0 !important;
  height: var(--win2k-edge) !important;
  background: var(--win2k-etched-h) !important;
}
[role="separator"][aria-orientation="vertical"] {
  border: 0 !important;
  width: var(--win2k-edge) !important;
  background: var(--win2k-etched-v) !important;
}

/* Desktop: desktop color shows between the raised sidebar and main window frames. */
[data-testid="wide-shell"] {
  background-color: var(--sys-desktop) !important;
}
[data-testid="wide-shell"] [${TRANSPARENT_ATTRIBUTE}="true"]:not([${WINDOW_ATTRIBUTE}]),
[data-testid="wide-shell"] [data-testid="leading-region-slot"]:not([${WINDOW_ATTRIBUTE}]),
[data-testid="wide-shell"] [data-testid="agent-list-panel"]:not([${WINDOW_ATTRIBUTE}]) {
  background-color: transparent !important;
}
${SIDEBAR_WIN},
${MAIN_WIN} {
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
${HDR} {
  background: var(--win2k-titlebar) !important;
  min-height: 36px;
}
${HDR}[${SIDEBAR_FOCUS_ATTRIBUTE}="true"] {
  background: var(--win2k-ititlebar) !important;
}
${HDR} [data-testid="workspace-header-title"],
${list(join([`${HDR} [data-testid="workspace-header-title"]`], TEXT_TAGS))} {
  color: var(--sys-title-text) !important;
  font-weight: 700 !important;
}
${HDR} [data-testid="workspace-header-subtitle"],
${list(join([`${HDR} [data-testid="workspace-header-subtitle"]`, COMPACT_HEADER], TEXT_TAGS))} {
  color: var(--sys-title-text) !important;
}
${HEADER} [data-testid="workspace-header-subtitle"],
${list(join([`${HEADER} [data-testid="workspace-header-subtitle"]`], TEXT_TAGS))} {
  font-weight: 400 !important;
}
${HEADER} [data-testid="workspace-header-subtitle"]::before {
  content: "- ";
  content: "- " / "";
  font-weight: 400;
}
${list(join([COMPACT_HEADER], SVG_TAGS))} {
  color: var(--sys-title-text) !important;
  stroke: var(--sys-title-text) !important;
}
${HDR}[${SIDEBAR_FOCUS_ATTRIBUTE}="true"] [data-testid="workspace-header-title"],
${HDR}[${SIDEBAR_FOCUS_ATTRIBUTE}="true"] [data-testid="workspace-header-subtitle"],
${list(
  join(
    [
      `${HDR}[${SIDEBAR_FOCUS_ATTRIBUTE}="true"] [data-testid="workspace-header-title"]`,
      `${HDR}[${SIDEBAR_FOCUS_ATTRIBUTE}="true"] [data-testid="workspace-header-subtitle"]`,
    ],
    TEXT_TAGS,
  ),
)} {
  color: var(--sys-ititle-text) !important;
}
${SIDEBAR_WIN}::before {
  content: "Paseo";
  content: "Paseo" / "";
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
${HDR}[${TITLE_ATTRIBUTE}]::before {
  content: attr(${TITLE_ATTRIBUTE});
  position: absolute;
  top: 0;
  left: 8px;
  line-height: 36px;
  font-family: var(--win2k-font);
  font-size: var(--win2k-font-size);
  font-weight: 700;
  color: var(--sys-title-text);
  pointer-events: none;
}
${HDR}[${MENU_OFFSET_ATTRIBUTE}="true"]::before {
  left: 40px;
}
${HDR}[${SIDEBAR_FOCUS_ATTRIBUTE}="true"]::before {
  color: var(--sys-ititle-text);
}

/* Caption buttons (header and Electron window controls): raised push-button bevel. */
${list(CAPTION_BUTTONS)} {
  border: var(--win2k-edge) solid transparent !important;
  background: var(--win2k-raised), var(--sys-face) !important;
  color: var(--sys-text) !important;
}
${list(join(CAPTION_BUTTONS, TEXT_TAGS))} {
  color: var(--sys-text) !important;
}
${list(join(CAPTION_BUTTONS, SVG_TAGS))} {
  color: var(--sys-text) !important;
  stroke: var(--sys-text) !important;
}
${list(states(CAPTION_BUTTONS, [`:active${NOT_DISABLED}`, `[aria-pressed="true"]${NOT_DISABLED}`, `[aria-expanded="true"]${NOT_DISABLED}`]))} {
  background: var(--win2k-pressed), var(--sys-face) !important;
}
${list(states(CAPTION_BUTTONS, [`:focus-visible`]))} {
  outline: 1px dotted var(--sys-text) !important;
  outline-offset: -3px;
}
${list(states(CAPTION_BUTTONS, DISABLED_STATES))},
${list(join(states(CAPTION_BUTTONS, DISABLED_STATES), TEXT_TAGS))} {
  color: var(--sys-gray-text) !important;
  text-shadow: var(--w2k-disabled-shadow);
}
${list(join(states(CAPTION_BUTTONS, DISABLED_STATES), SVG_TAGS))} {
  color: var(--sys-gray-text) !important;
  stroke: var(--sys-gray-text) !important;
}

/* Flat toolbar buttons (win2k-tool): transparent at rest, 1px raised bevel on hover, 1px sunken bevel on press/open. */
${list(FLAT_TOOLBAR_BUTTONS)} {
  border: var(--win2k-px) solid transparent !important;
}
${list(COMPOSER_FLAT_BUTTONS)} {
  background: transparent !important;
  box-shadow: none !important;
}
${list(COMPOSER_FLAT_BUTTONS.map((sel) => `${sel} div:not(:empty, [role="tooltip"], [role="menu"], [role="progressbar"], [data-switch-track], [${FIELD_ATTRIBUTE}])`))},
[data-testid="plugin-toolbar-items"] div:not(:empty, [role="tooltip"], [role="menu"], [role="progressbar"], [data-switch-track], [${FIELD_ATTRIBUTE}]) {
  background: transparent !important;
  border-color: transparent !important;
  box-shadow: none !important;
}
${list(FLAT_TOOLBAR_BUTTONS.map((sel) => `${sel}:hover`))} {
  background: var(--win2k-raised-thin) !important;
  box-shadow: none !important;
}
${list(states(FLAT_TOOLBAR_BUTTONS, [`:active`, `[aria-expanded="true"]`, `[aria-pressed="true"]`, `[aria-current]:not([aria-current="false"])`]))} {
  background: var(--win2k-sunken-thin) !important;
  box-shadow: none !important;
}
${list(FLAT_TOOLBAR_BUTTONS.map((sel) => `${sel}:focus-visible`))} {
  outline: 1px dotted var(--sys-text) !important;
  outline-offset: -2px;
}

/* Explorer, Diff, and PR pane toolbars (win2k-toolbar / win2k-mmc-head) and sidebar status footer (win2k-statusbar). */
[data-testid="changes-repository-header"],
[data-testid="changes-header"],
[data-testid="pr-pane-toolbar"] {
  background: var(--win2k-etched-h), var(--sys-face) !important;
  border-color: transparent !important;
}
[data-testid^="diff-file-"][data-testid$="-header-content"] {
  border: var(--win2k-px) solid transparent !important;
  background: var(--win2k-sunken-thin), var(--sys-face) !important;
}
[data-testid="sidebar-footer"] {
  background: var(--win2k-etched-h), var(--sys-face) !important;
  padding-top: 4px !important;
}
[data-testid="sidebar-usage"] {
  border: var(--win2k-px) solid transparent !important;
  background: var(--win2k-sunken-thin), var(--sys-face) !important;
}
[data-testid="pr-pane-state"],
[data-testid="changes-selected-diff-stat"] {
  border: var(--win2k-px) solid transparent !important;
  background: var(--win2k-sunken-thin), var(--sys-face) !important;
  padding: 1px 5px !important;
}
[data-testid="zoomable-viewport-toolbar"] {
  border: var(--win2k-edge) solid transparent !important;
  background: var(--win2k-frame), var(--sys-face) !important;
  box-shadow: 2px 2px 3px rgba(0, 0, 0, 0.35) !important;
  padding: 2px !important;
}

/* Workspace tabs (win2k-tab): chamfered upper corners, active tab joined cleanly to the page below. */
[data-testid="workspace-tabs-row"] {
  padding-top: 4px !important;
  align-items: flex-end !important;
  background-color: var(--sys-face) !important;
  border-bottom: var(--win2k-px) solid var(--sys-hilight) !important;
  overflow: visible !important;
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
  padding-bottom: 2px !important;
  z-index: 2 !important;
}
${TAB}:focus-visible {
  outline: 1px dotted var(--sys-text) !important;
  outline-offset: -3px;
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
${list(join([`[data-testid="composer-track-scroll"] [role="button"]`], TEXT_TAGS))} {
  color: var(--sys-text) !important;
}
[data-testid="composer-track-scroll"] [role="button"]:active${NOT_DISABLED} {
  background: var(--win2k-pressed), var(--sys-face) !important;
}
[data-testid="composer-track-scroll"] [role="button"][aria-expanded="true"]${NOT_DISABLED} {
  background: var(--win2k-pressed), var(--win2k-dither) !important;
}
[data-testid="composer-track-scroll"] [role="button"]:focus-visible {
  outline: 1px dotted var(--sys-text) !important;
  outline-offset: -3px;
}
${list(states([`[data-testid="composer-track-scroll"] [role="button"]`], DISABLED_STATES))},
${list(join(states([`[data-testid="composer-track-scroll"] [role="button"]`], DISABLED_STATES), TEXT_TAGS))} {
  color: var(--sys-gray-text) !important;
  text-shadow: var(--w2k-disabled-shadow);
}

/* Settings cards and Schedules list as Windows 2000 etched groupboxes on --sys-face so 3D sunken inputs pop. */
[${GROUP_ATTRIBUTE}="true"],
[data-testid="schedules-table"] > div {
  border: var(--win2k-edge) solid transparent !important;
  background: var(--win2k-etched), var(--sys-face) !important;
}
/* Zero specificity via :where() so nested fields, segmented strips, push buttons, and combos win cleanly. */
:where([${GROUP_ATTRIBUTE}="true"] > div + div) {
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
${list(join([`[data-testid^="shortcut-row-"] [${KBD_ATTRIBUTE}="true"]`], TEXT_TAGS))} {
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
  border: var(--win2k-px) solid var(--w2k-code-border) !important;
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
/* Markdown tables (win2k-listview / win2k-table): sunken white well with raised 3D column headers. */
.enrm-text table {
  border: var(--win2k-edge) solid transparent !important;
  background: var(--win2k-sunken), var(--sys-window) !important;
  border-collapse: separate !important;
  border-spacing: 0 !important;
}
.enrm-text th {
  border: var(--win2k-edge) solid transparent !important;
  background: var(--win2k-raised), var(--sys-face) !important;
  color: var(--sys-text) !important;
  font-weight: 700 !important;
  padding: 2px 8px !important;
}
.enrm-text td {
  background: transparent !important;
  color: var(--sys-window-text) !important;
  border-top: 0 !important;
  border-left: 0 !important;
  border-right: var(--win2k-px) solid var(--sys-face) !important;
  border-bottom: var(--win2k-px) solid var(--sys-face) !important;
  padding: 3px 8px !important;
}
.enrm-text td:last-child {
  border-right: 0 !important;
}
.enrm-text tbody tr:last-child td {
  border-bottom: 0 !important;
}
/* Markdown disclosure blocks (win2k-details): etched divider with crisp summary focus ring. */
.enrm-text details {
  border: var(--win2k-edge) solid transparent !important;
  background: var(--win2k-etched), var(--sys-face) !important;
  padding: 6px 8px !important;
}
.enrm-text summary {
  color: var(--sys-text) !important;
  font-weight: 700 !important;
}
.enrm-text summary:focus-visible {
  outline: 1px dotted var(--sys-text) !important;
  outline-offset: 2px;
}
[data-testid="tool-call-group"] > div:first-child,
[data-testid="tool-call-badge"] > div:first-child {
  border: var(--win2k-px) solid transparent !important;
  background: var(--win2k-sunken-thin), var(--sys-face) !important;
}

/* Selected sidebar, settings sidebar, and command-center rows: white text and icons over Paseo's Highlight fill. */
${list(SELECTED_ROWS)},
${list(join(SELECTED_ROWS, TEXT_TAGS))} {
  color: var(--sys-sel-text) !important;
}
${list(join(SELECTED_ROWS, [`svg`]))} {
  color: var(--sys-sel-text) !important;
}
/* Only re-stroke stroked SVG shapes so Paseo's unstroked gradient fade scrim <rect> never gets a white outline. */
${list(join(SELECTED_ROWS, STROKED_SVG_TAGS))} {
  stroke: var(--sys-sel-text) !important;
}
/* Keep hovered/focused trailing action buttons flat on the Highlight row instead of drawing a grey box. */
${list(join(SIDEBAR_SELECTED_ROWS, [`[tabindex="0"]`]))} {
  background: transparent !important;
  border-color: transparent !important;
}
${list(join(SIDEBAR_SELECTED_ROWS, [`[tabindex="0"]:hover`, `[tabindex="0"]:focus-visible`]))} {
  outline: var(--win2k-px) solid var(--sys-sel-text) !important;
  outline-offset: -1px;
}
/* Match Paseo's SVG trailing-action fade scrim to Highlight on selected sidebar rows. */
${list(join(SIDEBAR_SELECTED_ROWS, [`linearGradient stop`]))} {
  stop-color: var(--sys-sel) !important;
}

/* Toggle switches (win2k-switch): sunken track with a raised 3D thumb. */
[role="switch"] [data-switch-track="true"] {
  border: var(--win2k-edge) solid transparent !important;
  background: var(--win2k-sunken), var(--sys-face) !important;
  box-shadow: none !important;
}
[role="switch"][aria-checked="true"] [data-switch-track="true"] {
  background: var(--win2k-sunken), var(--w2k-indicator) !important;
}
[role="switch"] [data-switch-track="true"] > div {
  border: var(--win2k-edge) solid transparent !important;
  background: var(--win2k-raised), var(--sys-face) !important;
  box-shadow: none !important;
}
[role="switch"][aria-disabled="true"],
[role="switch"]:disabled {
  opacity: 1 !important;
}
[role="switch"][aria-disabled="true"] [data-switch-track="true"],
[role="switch"]:disabled [data-switch-track="true"] {
  background: var(--win2k-sunken), var(--sys-face) !important;
}
[role="switch"][aria-disabled="true"] [data-switch-track="true"] > div,
[role="switch"]:disabled [data-switch-track="true"] > div {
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
  color: var(--sys-text) !important;
  box-shadow: none !important;
}
${list(join([`[${SEGMENT_ATTRIBUTE}="true"]`], TEXT_TAGS))} {
  color: var(--sys-text) !important;
}
${list(join([`[${SEGMENT_ATTRIBUTE}="true"]`], SVG_TAGS))} {
  color: var(--sys-text) !important;
  stroke: var(--sys-text) !important;
}
[${SEGMENT_ATTRIBUTE}="true"]:active:not([aria-selected="true"], :disabled, [aria-disabled="true"]) {
  background: var(--win2k-pressed), var(--sys-face) !important;
}
[${SEGMENT_ATTRIBUTE}="true"][aria-selected="true"] {
  background: var(--win2k-pressed), var(--win2k-dither) !important;
}
[${SEGMENT_ATTRIBUTE}="true"]:focus-visible {
  outline: 1px dotted var(--sys-text) !important;
  outline-offset: -3px;
}

/* Checkboxes outside menus: sunken box with high-contrast tick and pressed/indeterminate/disabled states. */
[role="checkbox"]:not([data-menu-item="true"]) > div:first-child {
  border: var(--win2k-edge) solid transparent !important;
  background: var(--win2k-sunken), var(--sys-window) !important;
}
[role="checkbox"]:active${NOT_DISABLED}:not([data-menu-item="true"]) > div:first-child {
  background: var(--win2k-sunken), var(--sys-face) !important;
}
[role="checkbox"][aria-checked="mixed"]:not([data-menu-item="true"]) > div:first-child {
  background: var(--win2k-sunken), var(--win2k-dither) !important;
}
${list(join([`[role="checkbox"]:not([data-menu-item="true"]) > div:first-child`], SVG_TAGS))} {
  color: var(--sys-window-text) !important;
  stroke: var(--sys-window-text) !important;
}
[role="checkbox"]:focus-visible:not([data-menu-item="true"]) > div:first-child {
  outline: 1px dotted var(--sys-text) !important;
  outline-offset: 2px;
}
[role="checkbox"]:disabled:not([data-menu-item="true"]) > div:first-child,
[role="checkbox"][aria-disabled="true"]:not([data-menu-item="true"]) > div:first-child {
  background: var(--win2k-sunken), var(--sys-face) !important;
}
${list(
  join(
    [
      `[role="checkbox"]:disabled:not([data-menu-item="true"]) > div:first-child`,
      `[role="checkbox"][aria-disabled="true"]:not([data-menu-item="true"]) > div:first-child`,
    ],
    SVG_TAGS,
  ),
)} {
  color: var(--sys-gray-text) !important;
  stroke: var(--sys-gray-text) !important;
}

/* Text fields, search containers, composer, and read-only user prompts: sunken 2px well. */
[data-testid="message-input-root"] > div > div > div:first-child,
[${FIELD_ATTRIBUTE}="true"],
${TEXT_INPUT},
textarea {
  border: var(--win2k-edge) solid transparent !important;
  background: var(--win2k-sunken), var(--sys-window) !important;
  color: var(--sys-window-text) !important;
}
[${TOOLBAR_ATTRIBUTE}="composer"] ${TEXT_INPUT},
[${TOOLBAR_ATTRIBUTE}="composer"] textarea,
[${FIELD_ATTRIBUTE}="true"] ${TEXT_INPUT},
[${FIELD_ATTRIBUTE}="true"] textarea {
  border: 0 !important;
  background: transparent !important;
  color: var(--sys-window-text) !important;
}
${TEXT_INPUT}:focus-visible,
textarea:focus-visible,
[${FIELD_ATTRIBUTE}="true"]:focus-within {
  outline: 1px dotted var(--sys-window-text) !important;
  outline-offset: -3px;
}
${TEXT_INPUT}:disabled,
${TEXT_INPUT}[aria-disabled="true"],
textarea:disabled,
textarea[aria-disabled="true"] {
  background: var(--win2k-sunken), var(--sys-face) !important;
  color: var(--sys-gray-text) !important;
}
${TEXT_INPUT}[aria-invalid="true"],
textarea[aria-invalid="true"] {
  outline: 2px solid var(--sys-error) !important;
  outline-offset: -2px;
}
[data-testid="user-message"] {
  --colors-surface3: var(--sys-window);
}
[data-testid="user-message"] > div > div:first-child {
  border: var(--win2k-edge) solid transparent !important;
  background: var(--win2k-sunken), var(--sys-window) !important;
}

/* Tooltips and alerts/toasts (win2k-tooltip / win2k-callout): placed before push buttons so buttons inside alerts keep --sys-text. */
[role="tooltip"],
[data-testid="app-toast"] > div,
div[role="alert"]:not([data-testid="app-toast"], :empty) {
  border: var(--win2k-px) solid var(--sys-info-text) !important;
  background: var(--sys-info) !important;
  color: var(--sys-info-text) !important;
  box-shadow: none !important;
}
${list(
  join(
    [
      `:where([role="tooltip"])`,
      `:where([data-testid="app-toast"] > div)`,
      `:where(div[role="alert"]:not([data-testid="app-toast"], :empty))`,
    ],
    TEXT_TAGS,
  ),
)} {
  color: var(--sys-info-text) !important;
}

/* Push buttons (win2k-button) and composer primary submit/stop actions. */
${PUSH},
${PRIMARY_ACTION} {
  border: var(--win2k-edge) solid transparent !important;
  background: var(--win2k-raised), var(--sys-face) !important;
  color: var(--sys-text) !important;
  box-shadow: none !important;
  opacity: 1 !important;
}
${PRIMARY_ACTION}${NOT_DISABLED} {
  outline: var(--win2k-px) solid var(--sys-frame);
  outline-offset: -1px;
}
${PRIMARY_ACTION} div {
  background: transparent !important;
  border: 0 !important;
}
${list(join([PUSH, PRIMARY_ACTION], TEXT_TAGS))} {
  color: var(--sys-text) !important;
}
${list(join([PUSH, PRIMARY_ACTION], SVG_TAGS))} {
  color: var(--sys-text) !important;
  stroke: var(--sys-text) !important;
}
${list(states([PUSH, PRIMARY_ACTION], [`:active${NOT_DISABLED}`, `[aria-pressed="true"]${NOT_DISABLED}`, `[aria-expanded="true"]${NOT_DISABLED}`]))} {
  background: var(--win2k-pressed), var(--sys-face) !important;
}
${PUSH}:focus-visible,
${PRIMARY_ACTION}:focus-visible {
  outline: 1px dotted var(--sys-text) !important;
  outline-offset: -4px;
}
${list(states([PUSH, PRIMARY_ACTION], DISABLED_STATES))},
${list(join(states([PUSH, PRIMARY_ACTION], DISABLED_STATES), TEXT_TAGS))} {
  color: var(--sys-gray-text) !important;
  text-shadow: var(--w2k-disabled-shadow);
}
${list(join(states([PUSH, PRIMARY_ACTION], DISABLED_STATES), SVG_TAGS))} {
  color: var(--sys-gray-text) !important;
  stroke: var(--sys-gray-text) !important;
}

/* Combo-box dropdowns (win2k-select): sunken field with 16px raised drop-down arrow button. */
${COMBO} {
  border: var(--win2k-edge) solid transparent !important;
  padding-right: 22px !important;
  background: var(--win2k-select), var(--sys-window) !important;
  color: var(--sys-window-text) !important;
  box-shadow: none !important;
}
${list(join([COMBO], TEXT_TAGS))} {
  color: var(--sys-window-text) !important;
}
${COMBO} svg.lucide-chevron-down {
  display: none !important;
}
${COMBO}:focus-visible {
  background: var(--win2k-select-focus), var(--sys-window) !important;
  outline: 1px dotted var(--sys-sel-text) !important;
  outline-offset: -4px;
  color: var(--sys-sel-text) !important;
}
${list(join([`${COMBO}:focus-visible`], TEXT_TAGS))} {
  color: var(--sys-sel-text) !important;
}
${list(join([`${COMBO}:focus-visible`], SVG_TAGS))} {
  color: var(--sys-sel-text) !important;
  stroke: var(--sys-sel-text) !important;
}
${COMBO}:disabled,
${COMBO}[aria-disabled="true"] {
  opacity: 1 !important;
  background: var(--win2k-select-disabled), var(--sys-face) !important;
  color: var(--sys-gray-text) !important;
  text-shadow: var(--w2k-disabled-shadow);
}
${list(join(states([COMBO], DISABLED_STATES), TEXT_TAGS))} {
  color: var(--sys-gray-text) !important;
  text-shadow: var(--w2k-disabled-shadow);
}
${list(join(states([COMBO], DISABLED_STATES), SVG_TAGS))} {
  color: var(--sys-gray-text) !important;
  stroke: var(--sys-gray-text) !important;
}

/* Progress bars (win2k-progress): sunken thin well with whole 8px highlight blocks or walking indeterminate blocks. */
[role="progressbar"] {
  height: 17px !important;
  padding: 1px !important;
  border: var(--win2k-px) solid transparent !important;
  background: var(--win2k-sunken-thin), var(--sys-face) !important;
}
[role="progressbar"][aria-valuenow] > div {
  background: var(--win2k-progress) !important;
}
[role="progressbar"]:not([aria-valuenow]) > div {
  width: 100% !important;
  height: 100% !important;
  background: repeating-linear-gradient(90deg in srgb, var(--w2k-indicator) 0 8px, #0000 0 10px) 50% 0 / 28px 100%
    no-repeat !important;
}
@media (prefers-reduced-motion: no-preference) {
  [role="progressbar"]:not([aria-valuenow]) > div {
    animation: win2k-walk 2.4s steps(24) infinite !important;
  }
}

/* Range sliders (win2k-trackbar): sunken 4px groove and raised 3D thumb. */
input[type="range"] {
  appearance: none !important;
  background: transparent !important;
  border: 0 !important;
}
input[type="range"]:focus-visible {
  outline: 1px dotted var(--sys-text) !important;
  outline-offset: 2px;
}
input[type="range"]::-webkit-slider-runnable-track {
  height: 4px !important;
  border: var(--win2k-px) solid transparent !important;
  background: var(--win2k-sunken), var(--sys-face) !important;
}
input[type="range"]::-moz-range-track {
  height: 4px !important;
  border: var(--win2k-px) solid transparent !important;
  background: var(--win2k-sunken), var(--sys-face) !important;
}
input[type="range"]::-webkit-slider-thumb {
  appearance: none !important;
  width: 11px !important;
  height: 21px !important;
  margin-top: -9px !important;
  border: var(--win2k-edge) solid transparent !important;
  background: var(--win2k-raised), var(--sys-face) !important;
}
input[type="range"]::-moz-range-thumb {
  width: 11px !important;
  height: 21px !important;
  border: var(--win2k-edge) solid transparent !important;
  background: var(--win2k-raised), var(--sys-face) !important;
}
input[type="range"]:active::-webkit-slider-thumb,
input[type="range"]:disabled::-webkit-slider-thumb {
  background: var(--win2k-raised), var(--win2k-dither) !important;
}
input[type="range"]:active::-moz-range-thumb,
input[type="range"]:disabled::-moz-range-thumb {
  background: var(--win2k-raised), var(--win2k-dither) !important;
}

/* Menus, comboboxes, popovers, hover cards, command center, switcher, and dialogs: raised window frame. */
[role="menu"],
[data-menu-surface="true"],
[role="listbox"],
[data-testid="combobox-desktop-container"],
[data-testid="workspace-hover-card"],
[data-testid="composer-autocomplete-popover"],
[data-testid="command-center-panel"],
[data-testid="workspace-switcher-hud"],
[${DIALOG_PANEL_ATTRIBUTE}],
dialog[open] {
  border: var(--win2k-edge) solid transparent !important;
  background: var(--win2k-frame), var(--sys-face) !important;
  box-shadow: 2px 2px 3px rgba(0, 0, 0, 0.35) !important;
  --colors-surface0: var(--sys-face);
  --colors-surface1: var(--sys-face);
}
/* Avoid double-framing a listbox mounted inside combobox-desktop-container. */
[data-testid="combobox-desktop-container"] [role="listbox"] {
  border: 0 !important;
  background: transparent !important;
  box-shadow: none !important;
}
[data-testid="command-center-panel"] {
  --colors-surface-selected: var(--sys-sel);
}
/* Alt+Tab style selection frame inside the workspace switcher HUD (win2k-switcher). */
[data-testid="workspace-switcher-hud"] [aria-selected="true"],
[data-testid="workspace-switcher-hud"] [aria-current]:not([aria-current="false"]) {
  outline: 2px solid var(--w2k-indicator) !important;
  outline-offset: -2px;
}

/* Dialogs, command center, and workspace switcher carry a Win2K caption bar. */
[${DIALOG_PANEL_ATTRIBUTE}]::before,
[data-testid="command-center-panel"]::before,
[data-testid="workspace-switcher-hud"]::before {
  content: "Paseo";
  content: "Paseo" / "";
  flex: none;
  height: 18px;
  padding: 0 4px;
  font: 700 var(--win2k-font-size) / 18px var(--win2k-font);
  color: var(--sys-title-text);
  background: var(--win2k-titlebar);
}

/* Menu and combobox items: Highlight with white text and icons on hover, focus, or selection. */
${list(ACTIVE_MENU_ITEMS)} {
  background-color: var(--sys-sel) !important;
  color: var(--sys-sel-text) !important;
  border-color: transparent !important;
}
${list(FOCUSED_MENU_ITEMS)} {
  outline: 1px dotted var(--sys-sel-text) !important;
  outline-offset: -2px;
}
${list(join(ACTIVE_MENU_ITEMS, TEXT_TAGS))} {
  color: var(--sys-sel-text) !important;
}
${list(join(ACTIVE_MENU_ITEMS, SVG_TAGS))} {
  color: var(--sys-sel-text) !important;
  stroke: var(--sys-sel-text) !important;
}

/* File drop and split-pane drop targets (win2k-drop / win2k-over). */
[data-testid="file-drop-backdrop"] {
  outline: 2px solid var(--w2k-indicator) !important;
  outline-offset: -4px !important;
}
[data-testid="file-drop-backdrop"] > div:last-child {
  border: var(--win2k-edge) solid transparent !important;
  background: var(--win2k-frame), var(--sys-face) !important;
  padding: 14px 20px !important;
  box-shadow: 2px 2px 3px rgba(0, 0, 0, 0.35) !important;
}
[data-testid="split-drop-preview"] {
  outline: 2px solid var(--w2k-indicator) !important;
  outline-offset: -2px !important;
  background: color-mix(in srgb, var(--w2k-indicator) 18%, transparent) !important;
}

/* Fatal crash boundary (win2k-stop): Windows 2000 blue screen with monospace details and raised Reload button. */
[data-testid="root-error-boundary"] {
  background: #0000a8 !important;
  color: #fff !important;
  font-family: var(--win2k-font-mono) !important;
}
/* Low specificity via :where() so any nested push button keeps --sys-text on --sys-face. */
${list(join([`:where([data-testid="root-error-boundary"])`], TEXT_TAGS))} {
  color: #fff !important;
  font-family: var(--win2k-font-mono) !important;
}
[data-testid="root-error-boundary-details"] {
  border: var(--win2k-px) solid #fff !important;
  background: #000080 !important;
  color: #fff !important;
}
[data-testid="root-error-boundary-reload"] {
  border: var(--win2k-edge) solid transparent !important;
  background: var(--win2k-raised), var(--sys-face) !important;
  color: var(--sys-text) !important;
  font-family: var(--win2k-font) !important;
}
[data-testid="root-error-boundary-reload"]:active${NOT_DISABLED} {
  background: var(--win2k-pressed), var(--sys-face) !important;
}
[data-testid="root-error-boundary-reload"]:focus-visible {
  outline: 1px dotted var(--sys-text) !important;
  outline-offset: -4px;
}
${list(join([`[data-testid="root-error-boundary-reload"]`], TEXT_TAGS))} {
  color: var(--sys-text) !important;
  font-family: var(--win2k-font) !important;
}
${list(join([`[data-testid="root-error-boundary-reload"]`], SVG_TAGS))} {
  color: var(--sys-text) !important;
  stroke: var(--sys-text) !important;
}

/* Forced Colors / Windows High Contrast fallback: restore solid system borders, chevrons, progress fills, and focus rings. */
@media (forced-colors: active) {
  ${SIDEBAR_WIN},
  ${MAIN_WIN},
  [${GROUP_ATTRIBUTE}="true"],
  [data-testid="schedules-table"] > div,
  ${PUSH},
  ${PRIMARY_ACTION},
  ${COMBO},
  [${SEGMENTED_ATTRIBUTE}="true"],
  [${SEGMENT_ATTRIBUTE}="true"],
  ${TAB},
  [role="switch"] [data-switch-track="true"],
  [role="switch"] [data-switch-track="true"] > div,
  [role="checkbox"]:not([data-menu-item="true"]) > div:first-child,
  [role="progressbar"],
  [${FIELD_ATTRIBUTE}="true"],
  ${TEXT_INPUT},
  textarea,
  [data-testid="message-input-root"] > div > div > div:first-child,
  [data-testid="user-message"] > div > div:first-child,
  [role="menu"],
  [data-menu-surface="true"],
  [role="listbox"],
  [data-testid="combobox-desktop-container"],
  [data-testid="workspace-hover-card"],
  [data-testid="composer-autocomplete-popover"],
  [data-testid="command-center-panel"],
  [data-testid="workspace-switcher-hud"],
  [${DIALOG_PANEL_ATTRIBUTE}],
  dialog[open],
  [data-testid="zoomable-viewport-toolbar"],
  [data-testid="root-error-boundary-details"],
  [data-testid="root-error-boundary-reload"],
  .enrm-text pre,
  .enrm-text details,
  .enrm-text table,
  .enrm-text th {
    border-color: ButtonBorder !important;
  }
  [role="separator"]:not([aria-orientation="vertical"]),
  .enrm-text hr {
    border-top: 1px solid ButtonBorder !important;
  }
  [role="separator"][aria-orientation="vertical"] {
    border-left: 1px solid ButtonBorder !important;
  }
  ${TAB} {
    border: 1px solid ButtonBorder !important;
  }
  ${TAB}[aria-selected="true"],
  [${SEGMENT_ATTRIBUTE}="true"][aria-selected="true"],
  [role="switch"][aria-checked="true"] [data-switch-track="true"] {
    background-color: Highlight !important;
    color: HighlightText !important;
    border-color: Highlight !important;
  }
  [role="progressbar"] > div {
    background-color: Highlight !important;
    forced-color-adjust: none;
  }
  ${COMBO} svg.lucide-chevron-down {
    display: block !important;
  }
  ${COMBO}:focus-visible {
    outline: 2px solid Highlight !important;
    color: FieldText !important;
  }
  input[type="range"] {
    appearance: auto !important;
  }
}
`;
