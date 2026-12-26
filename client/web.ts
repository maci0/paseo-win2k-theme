import { Platform } from "react-native";
import {
  CHROME_CSS,
  COMPACT_HEADER_ATTRIBUTE,
  CONTROL_ATTRIBUTE,
  DARK_CLASS,
  DARK_PALETTE_VARIABLES,
  DIALOG_PANEL_ATTRIBUTE,
  FIELD_ATTRIBUTE,
  GROUP_ATTRIBUTE,
  HEADER_ATTRIBUTE,
  KBD_ATTRIBUTE,
  MENU_OFFSET_ATTRIBUTE,
  PALETTE_VARIABLES,
  PRIMARY_ACTION_ATTRIBUTE,
  SEGMENT_ATTRIBUTE,
  SEGMENTED_ATTRIBUTE,
  SELECTED_ROW_ATTRIBUTE,
  SIDEBAR_FOCUS_ATTRIBUTE,
  TITLE_ATTRIBUTE,
  TOOLBAR_ATTRIBUTE,
  TRANSPARENT_ATTRIBUTE,
  WINDOW_ATTRIBUTE,
} from "./chrome";
import { WIN2KCSS_BASE, WIN2KCSS_DARK } from "./win2kcss";

interface StyleElement {
  textContent: string | null;
  readonly isConnected: boolean;
  remove(): void;
}

interface DomElement {
  readonly nodeType: number;
  readonly tagName: string;
  readonly isConnected: boolean;
  readonly textContent: string | null;
  readonly parentElement: DomElement | null;
  readonly children: Iterable<DomElement> & { readonly length?: number; readonly [index: number]: DomElement };
  readonly classList: {
    contains(token: string): boolean;
    add(token: string): void;
    remove(token: string): void;
  };
  contains?(other: DomElement | null): boolean;
  matches(selector: string): boolean;
  closest(selector: string): DomElement | null;
  getAttribute(name: string): string | null;
  setAttribute(name: string, value: string): void;
  removeAttribute(name: string): void;
  querySelector(selector: string): DomElement | null;
  querySelectorAll(selector: string): Iterable<DomElement>;
}

interface DomHead {
  append(node: StyleElement): void;
}

declare const document:
  | {
      body: DomElement | null;
      documentElement: DomElement | null;
      head: (DomElement & DomHead) | DomHead | null;
      createElement(tagName: "style"): StyleElement;
      createTreeWalker(root: DomElement, whatToShow: number): { nextNode(): DomElement | null };
      querySelector(selector: string): DomElement | null;
      querySelectorAll(selector: string): Iterable<DomElement>;
      addEventListener(type: string, listener: (event: { target: unknown }) => void, capture?: boolean): void;
      removeEventListener(type: string, listener: (event: { target: unknown }) => void, capture?: boolean): void;
    }
  | undefined;

declare function getComputedStyle(element: DomElement): {
  backgroundColor: string;
  borderTopWidth: string;
  borderRightWidth: string;
  borderBottomWidth: string;
  borderLeftWidth: string;
  overflow: string;
  display: string;
  visibility: string;
  opacity: string;
  position: string;
  getPropertyValue(property: string): string;
};
declare function requestAnimationFrame(callback: () => void): number;
declare function cancelAnimationFrame(handle: number): void;

interface DomMutation {
  type: string;
  attributeName?: string | null;
  target: DomElement;
  addedNodes: Iterable<{ nodeType: number }>;
  removedNodes?: Iterable<{ nodeType: number }>;
}

declare class MutationObserver {
  constructor(callback: (records: DomMutation[]) => void);
  observe(
    target: DomElement,
    options: { childList?: boolean; subtree?: boolean; attributes?: boolean; attributeFilter?: string[] },
  ): void;
  disconnect(): void;
}

type ActiveScheme = "light" | "dark" | null;

const THEME_ATTRIBUTE = "data-theme";
const THEME_VALUE = "win2k";
const DIALOG_SCANNED_ATTRIBUTE = "data-w2k-dialog-scanned";
const CONTROLLER_REGISTRY_KEY = Symbol.for("paseo-win2k-theme.chrome");

const DESKTOP_HEADERS = `[data-testid="composer-dock-header"], [data-testid="new-workspace-header"]`;
const HEADERS = `[${HEADER_ATTRIBUTE}="true"], ${DESKTOP_HEADERS}, [${COMPACT_HEADER_ATTRIBUTE}="true"]`;
const UNMARKED_CONTROL = `:is(button, [aria-haspopup="menu"], [aria-expanded]):not([${CONTROL_ATTRIBUTE}])`;
const UNSCANNED_DIALOG = `[role="dialog"]:not([${DIALOG_SCANNED_ATTRIBUTE}])`;
const SKIP_HUD = `[data-testid="command-center-panel"], [data-testid="workspace-switcher-hud"]`;
const SELECTION_CONTAINERS = `[data-testid="settings-sidebar"], [data-testid="command-center-panel"]`;
const KBD_SCOPE = `[data-testid^="shortcut-row-"], [role="menu"], [data-menu-surface="true"], [data-testid="command-center-panel"]`;
const TEXT_INPUT_SELECTOR = `input:not([type="hidden"], [type="file"], [type="checkbox"], [type="radio"], [type="range"], [type="color"], [type="button"], [type="submit"], [type="reset"], [type="image"])`;

const FLAT_TOOLBAR_TESTIDS = [
  `[data-testid="sidebar-footer"]`,
  `[data-testid="workspace-tabs-row"]`,
  `[data-testid="changes-repository-header"]`,
  `[data-testid="changes-header"]`,
  `[data-testid="pr-pane-toolbar"]`,
  `[data-testid="zoomable-viewport-toolbar"]`,
].join(", ");

// Paseo 0.22 mounts the left sidebar inside leading-region-slot (with sidebar-nav-scroll and sidebar-footer)
// rather than agent-list-panel; include all sidebar containers so sidebar rows never become push/segmented buttons.
const SIDEBAR_CONTAINERS = [
  `[data-testid="leading-region-slot"]`,
  `[data-testid="sidebar-nav-scroll"]`,
  `[data-testid="agent-list-panel"]`,
  `[data-testid="settings-sidebar"]`,
  `[${WINDOW_ATTRIBUTE}="sidebar"]`,
].join(", ");

const SIDEBAR_FOCUS_ROOTS = [
  `[data-testid="leading-region-slot"]`,
  `[data-testid="agent-list-panel"]`,
  `[data-testid="settings-sidebar"]`,
  `[data-testid="sidebar-footer"]`,
  `[${WINDOW_ATTRIBUTE}="sidebar"]`,
].join(", ");

const EXCLUDED_CONTROL_ANCESTORS = [
  `[data-testid="message-input-root"]`,
  `[data-testid="workspace-tabs-row"]`,
  `[data-testid="composer-dock-header"]`,
  `[data-testid="new-workspace-header"]`,
  `[data-testid="desktop-window-controls"]`,
  `[data-testid="changes-repository-header"]`,
  `[data-testid="changes-header"]`,
  `[data-testid="pr-pane-toolbar"]`,
  `[data-testid="zoomable-viewport-toolbar"]`,
  `[data-testid="command-center-panel"]`,
  `[data-testid="combobox-desktop-container"]`,
  `[${COMPACT_HEADER_ATTRIBUTE}="true"]`,
  `[data-testid="agent-chat-scroll"]`,
  `[data-testid="composer-track-scroll"]`,
  `[role="menu"]`,
  `[data-menu-surface="true"]`,
  `[role="listbox"]`,
].join(", ");

const EXCLUDED_CONTROL_SELF = [
  `[role="switch"]`,
  `[role="checkbox"]`,
  `[role="radio"]`,
  `[role="menuitem"]`,
  `[role="menuitemcheckbox"]`,
  `[role="menuitemradio"]`,
  `[role="option"]`,
  `[role="tab"]`,
  `[data-menu-item="true"]`,
  `[${SEGMENT_ATTRIBUTE}="true"]`,
  `[data-testid^="plugin-sidebar-"]`,
  `[data-testid^="sidebar-"]`,
].join(", ");

const NON_SEGMENT_ANCESTORS = [
  `[data-testid="workspace-tabs-row"]`,
  `[role="listbox"]`,
  `[role="menu"]`,
  `[data-menu-surface="true"]`,
  `[data-testid="command-center-panel"]`,
  SIDEBAR_CONTAINERS,
].join(", ");

const NON_SEGMENT_ROLES = new Set(["option", "menuitem", "menuitemradio", "menuitemcheckbox", "tab", "treeitem"]);

const COMPOSER_PRIMARY_SELECTOR = [
  `[data-testid="workspace-create-submit"]`,
  `[data-testid="message-input-root"] :is(button, [role="button"]):is([aria-label*="Send" i], [aria-label*="Stop" i])`,
].join(", ");

// Pure inline / SVG leaf tags never contain buttons, dialogs, windows, or search fields.
// Compare against el.tagName.toUpperCase() because SVG elements have lowercase tagName in HTML documents.
const SKIP_TAGS = new Set([
  "SVG",
  "PATH",
  "G",
  "RECT",
  "CIRCLE",
  "LINE",
  "POLYLINE",
  "POLYGON",
  "CODE",
  "PRE",
  "A",
  "IMG",
  "STRONG",
  "EM",
  "BR",
  "HR",
]);

const HIGHLIGHT_RGB: Readonly<Record<Exclude<ActiveScheme, null>, string>> = {
  light: "rgb(10, 36, 106)",
  dark: "rgb(28, 79, 124)",
};

const CARD_SURFACE_RGB: Readonly<Record<Exclude<ActiveScheme, null>, string>> = {
  light: "rgb(255, 255, 255)",
  dark: "rgb(27, 30, 34)",
};

const ALL_MARKERS = [
  HEADER_ATTRIBUTE,
  TOOLBAR_ATTRIBUTE,
  CONTROL_ATTRIBUTE,
  DIALOG_PANEL_ATTRIBUTE,
  DIALOG_SCANNED_ATTRIBUTE,
  SELECTED_ROW_ATTRIBUTE,
  WINDOW_ATTRIBUTE,
  TRANSPARENT_ATTRIBUTE,
  TITLE_ATTRIBUTE,
  MENU_OFFSET_ATTRIBUTE,
  SIDEBAR_FOCUS_ATTRIBUTE,
  SEGMENTED_ATTRIBUTE,
  SEGMENT_ATTRIBUTE,
  FIELD_ATTRIBUTE,
  GROUP_ATTRIBUTE,
  KBD_ATTRIBUTE,
  COMPACT_HEADER_ATTRIBUTE,
  PRIMARY_ACTION_ATTRIBUTE,
];

function setAttr(el: DomElement, name: string, value: string): void {
  if (el.getAttribute(name) !== value) el.setAttribute(name, value);
}

function clearAttr(el: DomElement, name: string): void {
  if (el.getAttribute(name) !== null) el.removeAttribute(name);
}

function setWindow(el: DomElement, kind: "sidebar" | "main"): void {
  setAttr(el, WINDOW_ATTRIBUTE, kind);
  clearAttr(el, TRANSPARENT_ATTRIBUTE);
}

function toDomElement(value: unknown): DomElement | null {
  if (!value || typeof value !== "object") return null;
  const node = value as { nodeType?: unknown; parentElement?: DomElement | null };
  if (node.nodeType === 1) return value as DomElement;
  if (node.nodeType === 3 && node.parentElement) return node.parentElement;
  return null;
}

function isOpaque(element: DomElement): boolean {
  const cs = getComputedStyle(element);
  if (!cs.backgroundColor.startsWith("rgb(")) return false;
  if (cs.display === "none" || cs.visibility === "hidden") return false;
  if (cs.opacity !== "" && Number.parseFloat(cs.opacity) < 1) return false;
  return true;
}

function firstOpaque(root: DomElement): DomElement | undefined {
  if (!document) return undefined;
  if (isOpaque(root)) return root;
  const walker = document.createTreeWalker(root, 1); // SHOW_ELEMENT
  for (let element = walker.nextNode(); element; element = walker.nextNode()) {
    if (isOpaque(element)) return element;
  }
  return undefined;
}

function isFourSidedBorder(cs: {
  borderTopWidth: string;
  borderRightWidth: string;
  borderBottomWidth: string;
  borderLeftWidth: string;
}): boolean {
  return (
    Number.parseFloat(cs.borderTopWidth) > 0 &&
    Number.parseFloat(cs.borderRightWidth) > 0 &&
    Number.parseFloat(cs.borderBottomWidth) > 0 &&
    Number.parseFloat(cs.borderLeftWidth) > 0
  );
}

function markHeader(header: DomElement): void {
  setAttr(header, HEADER_ATTRIBUTE, "true");
  if (header.getAttribute(COMPACT_HEADER_ATTRIBUTE) === "true") return;
  const hasWorkspaceTitle = Boolean(header.querySelector('[data-testid="workspace-header-title"]'));
  if (hasWorkspaceTitle) {
    clearAttr(header, TITLE_ATTRIBUTE);
    clearAttr(header, MENU_OFFSET_ATTRIBUTE);
    return;
  }
  const title = header.matches('[data-testid="new-workspace-header"]')
    ? "New workspace"
    : header.closest('[data-testid="settings-detail-pane"]')
      ? "Settings"
      : "Paseo";
  setAttr(header, TITLE_ATTRIBUTE, title);
  if (header.querySelector('[data-testid="menu-button"]')) setAttr(header, MENU_OFFSET_ATTRIBUTE, "true");
  else clearAttr(header, MENU_OFFSET_ATTRIBUTE);
}

function markTransparentAncestors(el: DomElement, shell: DomElement): void {
  for (let cur = el.parentElement; cur && cur !== shell; cur = cur.parentElement) {
    if (!cur.getAttribute(WINDOW_ATTRIBUTE)) setAttr(cur, TRANSPARENT_ATTRIBUTE, "true");
  }
}

/**
 * Collects Paseo `<Shortcut>` badge candidates (an empty backdrop div followed by a single
 * `[dir="auto"]` key label) inside shortcut rows, menus, and the command center.
 * Inside shortcut rows they are always keycaps; in menus and Command Center the read phase
 * verifies `position === "absolute"` so status dots and color swatches are never hidden.
 */
function collectShortcutCandidates(
  root: DomElement,
  directBadges: Set<DomElement>,
  absoluteBackdropCandidates: Map<DomElement, DomElement>,
): void {
  const inspectLabel = (label: DomElement, inShortcutRow: boolean) => {
    const parent = label.parentElement;
    if (!parent || parent.getAttribute(KBD_ATTRIBUTE)) return;
    if (
      parent.getAttribute("role") !== null ||
      parent.getAttribute("data-menu-item") !== null ||
      parent.matches('[data-testid^="shortcut-row-"]')
    ) {
      return;
    }
    const kids = [...parent.children];
    if (kids.length !== 2) return;
    const first = kids[0];
    if (!first || first.tagName !== "DIV" || kids[1] !== label) return;
    if ([...first.children].length !== 0) return;
    if (first.getAttribute("dir") !== null || first.getAttribute("role") !== null) return;
    if ((first.textContent ?? "").trim().length > 0) return;
    if (inShortcutRow) directBadges.add(parent);
    else absoluteBackdropCandidates.set(parent, first);
  };

  const scanScope = (scope: DomElement) => {
    const inShortcutRow = Boolean(
      scope.matches('[data-testid^="shortcut-row-"]') || scope.closest('[data-testid^="shortcut-row-"]'),
    );
    if (scope.matches('[dir="auto"]')) inspectLabel(scope, inShortcutRow);
    for (const label of scope.querySelectorAll('[dir="auto"]')) {
      inspectLabel(label, inShortcutRow || Boolean(label.closest('[data-testid^="shortcut-row-"]')));
    }
  };

  if (root.matches(KBD_SCOPE) || root.closest(KBD_SCOPE)) scanScope(root);
  else for (const scope of root.querySelectorAll(KBD_SCOPE)) scanScope(scope);
}

function markCompactHeaders(root: DomElement): void {
  const checkMenuButton = (btn: DomElement) => {
    const row = btn.parentElement?.parentElement;
    // CompactHeader only exists outside wide-shell and desktop headers.
    if (
      btn.closest(
        '[data-testid="wide-shell"], [data-testid="composer-dock-header"], [data-testid="new-workspace-header"]',
      )
    ) {
      if (row) {
        clearAttr(row, COMPACT_HEADER_ATTRIBUTE);
        if (!row.matches(DESKTOP_HEADERS)) clearAttr(row, HEADER_ATTRIBUTE);
      }
      return;
    }
    if (row && row.tagName === "DIV") {
      setAttr(row, COMPACT_HEADER_ATTRIBUTE, "true");
      setAttr(row, HEADER_ATTRIBUTE, "true");
    }
  };
  if (root.matches('[data-testid="menu-button"]')) checkMenuButton(root);
  for (const btn of root.querySelectorAll('[data-testid="menu-button"]')) checkMenuButton(btn);
}

function isValidFieldFrame(el: DomElement): boolean {
  if (el.getAttribute(GROUP_ATTRIBUTE) !== null) return false;
  if (el.getAttribute(WINDOW_ATTRIBUTE) !== null || el.getAttribute(DIALOG_PANEL_ATTRIBUTE) !== null) return false;
  if (el.getAttribute("role") !== null) return false;
  if (el.matches('[data-testid="combobox-desktop-container"], [data-testid="message-input-root"]')) return false;
  if (el.querySelector('[role="listbox"], [role="menu"], [role="option"], [role="dialog"]')) return false;
  return true;
}

function findTightAncestor(el: DomElement, selector: string, maxHops: number): DomElement | null {
  let cur = el.parentElement;
  for (let hops = 0; cur && hops < maxHops; hops += 1, cur = cur.parentElement) {
    if (cur.matches(selector)) return cur;
  }
  return null;
}

function markShellLandmarks(shell: DomElement): void {
  const footer = shell.querySelector('[data-testid="sidebar-footer"]');
  const sidebar = footer?.parentElement;
  if (sidebar && sidebar !== shell) setWindow(sidebar, "sidebar");

  const settingsSidebar = shell.querySelector('[data-testid="settings-sidebar"]');
  if (settingsSidebar) setWindow(settingsSidebar, "sidebar");

  for (const deck of shell.querySelectorAll('[data-testid^="workspace-deck-entry-"]')) {
    setWindow(deck, "main");
  }
  const settingsDetail = shell.querySelector('[data-testid="settings-detail-pane"]');
  if (settingsDetail) setWindow(settingsDetail, "main");

  for (const header of shell.querySelectorAll(DESKTOP_HEADERS)) {
    const parent = header.parentElement;
    if (
      parent &&
      parent !== shell &&
      !header.closest('[data-testid^="workspace-deck-entry-"], [data-testid="settings-detail-pane"]')
    ) {
      setWindow(parent, "main");
    }
    markTransparentAncestors(header, shell);
  }
}

function markLandmarks(root: DomElement, markedShells: Set<DomElement>): void {
  const shell = root.matches('[data-testid="wide-shell"]')
    ? root
    : (root.closest('[data-testid="wide-shell"]') ?? root.querySelector('[data-testid="wide-shell"]'));

  if (shell && !markedShells.has(shell)) {
    markedShells.add(shell);
    markShellLandmarks(shell);
  }

  markCompactHeaders(root);

  if (root.matches(DESKTOP_HEADERS)) markHeader(root);
  for (const header of root.querySelectorAll(DESKTOP_HEADERS)) markHeader(header);

  // Rare Bloom-filter attribute for flat toolbars and composer toolbar reset.
  if (root.matches('[data-testid="message-input-root"]')) setAttr(root, TOOLBAR_ATTRIBUTE, "composer");
  for (const el of root.querySelectorAll('[data-testid="message-input-root"]')) {
    setAttr(el, TOOLBAR_ATTRIBUTE, "composer");
  }
  if (root.matches(FLAT_TOOLBAR_TESTIDS)) setAttr(root, TOOLBAR_ATTRIBUTE, "true");
  for (const el of root.querySelectorAll(FLAT_TOOLBAR_TESTIDS)) setAttr(el, TOOLBAR_ATTRIBUTE, "true");

  // Schedules table outer wrapper uses the same etched groupbox + row-divider rules.
  if (root.matches('[data-testid="schedules-table"]')) {
    for (const child of root.children) {
      if (child.tagName === "DIV") setAttr(child, GROUP_ATTRIBUTE, "true");
    }
  }
  for (const table of root.querySelectorAll('[data-testid="schedules-table"]')) {
    for (const child of table.children) {
      if (child.tagName === "DIV") setAttr(child, GROUP_ATTRIBUTE, "true");
    }
  }

  // Composer primary submit/stop actions (kept distinct from flat toolbar buttons & voice icon).
  if (root.matches(COMPOSER_PRIMARY_SELECTOR)) setAttr(root, PRIMARY_ACTION_ATTRIBUTE, "true");
  for (const btn of root.querySelectorAll(COMPOSER_PRIMARY_SELECTOR)) {
    setAttr(btn, PRIMARY_ACTION_ATTRIBUTE, "true");
  }

  // Search / FormTextInput containers: mark only tight wrappers around text-like inputs (never popups/dialogs).
  const checkTextInput = (input: DomElement) => {
    if (input.closest('[data-testid="message-input-root"]')) return;
    const container = findTightAncestor(input, '[data-testid$="-container"]', 3);
    if (container && isValidFieldFrame(container)) {
      setAttr(container, FIELD_ATTRIBUTE, "true");
    }
    const frame = findTightAncestor(input, 'div[tabindex="-1"]', 3);
    if (frame && isValidFieldFrame(frame)) {
      setAttr(frame, FIELD_ATTRIBUTE, "true");
    }
  };
  if (root.matches(TEXT_INPUT_SELECTOR)) checkTextInput(root);
  for (const input of root.querySelectorAll(TEXT_INPUT_SELECTOR)) checkTextInput(input);

  // Segmented controls: only containers outside sidebars/tabs/menus/listboxes with >= 2 button[aria-selected] children.
  const seenParents = new Set<DomElement>();
  const maybeSegment = (btn: DomElement) => {
    if (btn.matches('[data-testid^="plugin-sidebar-"], [data-testid^="sidebar-"]')) return;
    const role = btn.getAttribute("role");
    if (role && NON_SEGMENT_ROLES.has(role)) return;
    const parent = btn.parentElement;
    if (!parent || seenParents.has(parent)) return;
    seenParents.add(parent);
    if (parent.closest(NON_SEGMENT_ANCESTORS)) return;
    const segments: DomElement[] = [];
    for (const child of parent.children) {
      const childRole = child.getAttribute("role");
      if (
        child.tagName === "BUTTON" &&
        child.getAttribute("aria-selected") !== null &&
        (!childRole || !NON_SEGMENT_ROLES.has(childRole))
      ) {
        segments.push(child);
      }
    }
    if (segments.length >= 2) {
      setAttr(parent, SEGMENTED_ATTRIBUTE, "true");
      for (const seg of segments) {
        setAttr(seg, SEGMENT_ATTRIBUTE, "true");
        // Clear any stale push/combo classification if an earlier sibling mounted alone first.
        setAttr(seg, CONTROL_ATTRIBUTE, "none");
      }
    }
  };
  if (root.tagName === "BUTTON" && root.getAttribute("aria-selected") !== null) maybeSegment(root);
  for (const btn of root.querySelectorAll("button[aria-selected]")) maybeSegment(btn);
}

function isExcludedControl(el: DomElement): boolean {
  if (el.matches(EXCLUDED_CONTROL_SELF)) return true;
  if (el.closest(EXCLUDED_CONTROL_ANCESTORS)) return true;
  // Sidebar rows (including plugin sidebar items in leading-region-slot / sidebar-nav-scroll) stay flat,
  // except push buttons inside callouts/alerts (e.g. "Open project settings").
  if (el.closest(SIDEBAR_CONTAINERS) && !el.closest('[role="alert"]')) return true;
  return false;
}

function collect(
  root: DomElement,
  controls: DomElement[],
  dialogs: Set<DomElement>,
  groupCandidates: Set<DomElement>,
  checkedGroups: WeakSet<DomElement>,
  directBadges: Set<DomElement>,
  absoluteBackdropCandidates: Map<DomElement, DomElement>,
): void {
  if (root.matches(UNMARKED_CONTROL)) controls.push(root);
  for (const el of root.querySelectorAll(UNMARKED_CONTROL)) controls.push(el);
  if (root.matches(UNSCANNED_DIALOG)) dialogs.add(root);
  for (const dialog of root.querySelectorAll(UNSCANNED_DIALOG)) dialogs.add(dialog);
  collectShortcutCandidates(root, directBadges, absoluteBackdropCandidates);

  const detailPane = root.matches('[data-testid="settings-detail-pane"]')
    ? root
    : (root.closest('[data-testid="settings-detail-pane"]') ??
      root.querySelector('[data-testid="settings-detail-pane"]'));
  if (detailPane) {
    const scanRoot = root.closest('[data-testid="settings-detail-pane"]') ? root : detailPane;
    const maybeGroup = (el: DomElement) => {
      if (el === detailPane || checkedGroups.has(el) || el.getAttribute(GROUP_ATTRIBUTE) !== null) return;
      if (el.getAttribute("role") !== null) return;
      if (el.getAttribute(CONTROL_ATTRIBUTE) !== null || el.getAttribute(FIELD_ATTRIBUTE) !== null) return;
      if (el.matches('[aria-haspopup="menu"], [aria-expanded], [tabindex="-1"], [data-testid$="-container"]')) return;
      if (el.closest('[role="radio"], [role="switch"], [role="button"], button')) return;
      if ([...el.children].length === 0) return;
      groupCandidates.add(el);
    };
    if (scanRoot.tagName === "DIV") maybeGroup(scanRoot);
    for (const el of scanRoot.querySelectorAll("div")) maybeGroup(el);
  }
}

function clearAllMarkers(): void {
  if (!document) return;
  for (const attr of ALL_MARKERS) {
    for (const el of document.querySelectorAll(`[${attr}]`)) el.removeAttribute(attr);
  }
}

function matchesPalette(
  root: { getPropertyValue(property: string): string },
  palette: Readonly<Record<string, string>>,
): boolean {
  return Object.entries(palette).every(([name, value]) => root.getPropertyValue(name).trim() === value);
}

function selectedScheme(): ActiveScheme {
  if (!document?.documentElement) return null;
  const root = getComputedStyle(document.documentElement);
  if (matchesPalette(root, PALETTE_VARIABLES)) return "light";
  if (matchesPalette(root, DARK_PALETTE_VARIABLES)) return "dark";
  return null;
}

function applyThemeState(scheme: ActiveScheme): void {
  const body = document?.body;
  const root = document?.documentElement;
  if (!body || !root) return;
  if (scheme !== null) {
    setAttr(body, THEME_ATTRIBUTE, THEME_VALUE);
    if (scheme === "dark") {
      if (!body.classList.contains(DARK_CLASS)) body.classList.add(DARK_CLASS);
      if (!root.classList.contains(DARK_CLASS)) root.classList.add(DARK_CLASS);
    } else {
      if (body.classList.contains(DARK_CLASS)) body.classList.remove(DARK_CLASS);
      if (root.classList.contains(DARK_CLASS)) root.classList.remove(DARK_CLASS);
    }
  } else {
    if (body.getAttribute(THEME_ATTRIBUTE) === THEME_VALUE) {
      body.removeAttribute(THEME_ATTRIBUTE);
    }
    if (body.classList.contains(DARK_CLASS)) body.classList.remove(DARK_CLASS);
    if (root.classList.contains(DARK_CLASS)) root.classList.remove(DARK_CLASS);
  }
}

interface ChromeController {
  refs: number;
  teardown(): void;
}

function getControllerRegistry(): WeakMap<object, ChromeController> {
  const holder = globalThis as Record<symbol, WeakMap<object, ChromeController> | undefined>;
  let registry = holder[CONTROLLER_REGISTRY_KEY];
  if (!registry) {
    registry = new WeakMap<object, ChromeController>();
    holder[CONTROLLER_REGISTRY_KEY] = registry;
  }
  return registry;
}

function createChromeController(): ChromeController {
  const doc = document!;
  const style = doc.createElement("style");
  style.textContent = `${WIN2KCSS_BASE}\n${WIN2KCSS_DARK}\n${CHROME_CSS}`;

  let frame = 0;
  let schemeCheckFrame = 0;
  let sweep = false;
  let scheme: ActiveScheme = null;
  let sidebarFocused = false;
  let listenersAttached = false;
  let lastFocusRef: WeakRef<DomElement> | null = null;
  let checkedGroups = new WeakSet<DomElement>();
  let observedContainers = new WeakSet<DomElement>();
  const added = new Set<DomElement>();
  const dialogs = new Set<DomElement>();
  const dirtyHeaders = new Set<DomElement>();
  const dirtyPrimaryActions = new Set<DomElement>();
  const selectionTargets = new Set<DomElement>();

  const applyFocusState = (nextFocused: boolean) => {
    sidebarFocused = nextFocused;
    for (const el of doc.querySelectorAll(`[${WINDOW_ATTRIBUTE}="sidebar"], ${HEADERS}`)) {
      if (nextFocused) setAttr(el, SIDEBAR_FOCUS_ATTRIBUTE, "true");
      else clearAttr(el, SIDEBAR_FOCUS_ATTRIBUTE);
    }
  };

  const scheduleSchemeCheck = () => {
    if (schemeCheckFrame) return;
    schemeCheckFrame = requestAnimationFrame(() => {
      schemeCheckFrame = 0;
      syncScheme();
    });
  };

  // O(1) repeat-focus fast path plus safe DOM narrowing and native closest() on focus changes.
  const onFocusIn = (event: { target: unknown }) => {
    const target = toDomElement(event.target);
    if (!target) return;
    // Same-appearance plugin theme switches in Settings -> Appearance update Unistyles CSSOM
    // without mutating :root class/style; check once on the next frame only while inside Settings.
    if (
      doc.documentElement &&
      (doc.documentElement.classList.contains("pluginLight") || doc.documentElement.classList.contains("pluginDark")) &&
      target.closest('[data-testid="settings-detail-pane"]')
    ) {
      scheduleSchemeCheck();
    }
    if (scheme === null) return;
    if (target === lastFocusRef?.deref()) return;
    lastFocusRef = typeof WeakRef === "function" ? new WeakRef(target) : null;
    const inSidebar = Boolean(target.closest(SIDEBAR_FOCUS_ROOTS));
    if (inSidebar === sidebarFocused) return;
    applyFocusState(inSidebar);
  };

  const selectionObserver = new MutationObserver((records) => {
    for (const record of records) {
      const container = record.target.closest?.(SELECTION_CONTAINERS);
      if (container) selectionTargets.add(container);
    }
    if (selectionTargets.size) schedule();
  });

  const observeSelectionContainer = (container: DomElement) => {
    if (!observedContainers.has(container)) {
      observedContainers.add(container);
      selectionObserver.observe(container, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["class", "style", "aria-selected", "aria-current"],
      });
    }
    selectionTargets.add(container);
  };

  const findSelectionContainers = (root: DomElement) => {
    if (root.matches(SELECTION_CONTAINERS)) observeSelectionContainer(root);
    for (const container of root.querySelectorAll(SELECTION_CONTAINERS)) {
      observeSelectionContainer(container);
    }
  };

  const flush = () => {
    frame = 0;
    const body = doc.body;
    if (scheme === null || !body) return;

    const roots = sweep ? [body] : [...added].filter((node) => node.isConnected);
    const controls: DomElement[] = [];
    const groupCandidates = new Set<DomElement>();
    const directBadges = new Set<DomElement>();
    const absoluteBackdropCandidates = new Map<DomElement, DomElement>();
    for (const root of roots) {
      collect(root, controls, dialogs, groupCandidates, checkedGroups, directBadges, absoluteBackdropCandidates);
      findSelectionContainers(root);
    }

    // --- SINGLE READ PHASE: perform every getComputedStyle read BEFORE any DOM attribute write ---
    const cardSurfaceRgb = CARD_SURFACE_RGB[scheme];
    const groupsToMark: DomElement[] = [];
    for (const el of groupCandidates) {
      checkedGroups.add(el);
      const cs = getComputedStyle(el);
      const btw = Number.parseFloat(cs.borderTopWidth);
      if (cs.overflow === "hidden" && btw > 0 && btw <= 1.25 && cs.backgroundColor === cardSurfaceRgb) {
        groupsToMark.push(el);
      }
    }

    const badgesToMark: DomElement[] = [...directBadges];
    for (const [parent, first] of absoluteBackdropCandidates) {
      if (getComputedStyle(first).position === "absolute") {
        badgesToMark.push(parent);
      }
    }

    const seenControls = new Set<DomElement>();
    const controlResults: Array<[DomElement, string]> = [];
    for (const el of controls) {
      if (seenControls.has(el)) continue;
      seenControls.add(el);
      if (isExcludedControl(el)) {
        controlResults.push([el, "none"]);
        continue;
      }
      const bordered = isFourSidedBorder(getComputedStyle(el));
      if (!bordered) controlResults.push([el, "none"]);
      else controlResults.push([el, el.querySelector("svg.lucide-chevron-down") ? "combo" : "push"]);
    }

    const dialogPanels: Array<[DomElement, DomElement | null]> = [];
    for (const dialog of dialogs) {
      if (!dialog.isConnected || !dialog.matches(UNSCANNED_DIALOG)) continue;
      if (dialog.matches(SKIP_HUD) || dialog.querySelector?.(SKIP_HUD)) {
        dialogPanels.push([dialog, null]);
        continue;
      }
      const panel = firstOpaque(dialog);
      if (panel) dialogPanels.push([dialog, panel]);
    }

    const selectionResults: Array<[DomElement, boolean]> = [];
    if (selectionTargets.size) {
      const highlightRgb = HIGHLIGHT_RGB[scheme];
      for (const container of selectionTargets) {
        if (!container.isConnected) continue;
        for (const row of container.querySelectorAll('[role="button"], button')) {
          const isSelected =
            row.getAttribute("aria-selected") === "true" ||
            row.getAttribute("aria-current") === "page" ||
            getComputedStyle(row).backgroundColor === highlightRgb;
          selectionResults.push([row, isSelected]);
        }
      }
    }

    // --- SINGLE WRITE PHASE: apply all structural and computed markers in one batch ---
    const markedShells = new Set<DomElement>();
    for (const el of groupsToMark) setAttr(el, GROUP_ATTRIBUTE, "true");
    for (const badge of badgesToMark) setAttr(badge, KBD_ATTRIBUTE, "true");
    for (const root of roots) markLandmarks(root, markedShells);
    for (const header of dirtyHeaders) {
      if (header.isConnected) markHeader(header);
    }
    for (const btn of dirtyPrimaryActions) {
      if (!btn.isConnected) continue;
      if (btn.matches(COMPOSER_PRIMARY_SELECTOR)) setAttr(btn, PRIMARY_ACTION_ATTRIBUTE, "true");
      else clearAttr(btn, PRIMARY_ACTION_ATTRIBUTE);
    }
    for (const [el, kind] of controlResults) {
      // Controls newly marked as segments, primary actions, or sidebar items must stay excluded from push styling.
      const excluded =
        el.getAttribute(SEGMENT_ATTRIBUTE) === "true" ||
        el.getAttribute(PRIMARY_ACTION_ATTRIBUTE) === "true" ||
        isExcludedControl(el);
      el.setAttribute(CONTROL_ATTRIBUTE, excluded ? "none" : kind);
    }
    for (const [dialog, panel] of dialogPanels) {
      if (panel) panel.setAttribute(DIALOG_PANEL_ATTRIBUTE, "");
      dialog.setAttribute(DIALOG_SCANNED_ATTRIBUTE, "");
    }
    for (const [row, isSelected] of selectionResults) {
      if (isSelected) setAttr(row, SELECTED_ROW_ATTRIBUTE, "true");
      else clearAttr(row, SELECTED_ROW_ATTRIBUTE);
    }

    if (sidebarFocused && (sweep || roots.length > 0)) {
      if (!doc.querySelector(SIDEBAR_FOCUS_ROOTS)) applyFocusState(false);
      else applyFocusState(true);
    }
    sweep = false;
    added.clear();
    dialogs.clear();
    dirtyHeaders.clear();
    dirtyPrimaryActions.clear();
    selectionTargets.clear();
  };

  const schedule = () => {
    if (frame || scheme === null) return;
    frame = requestAnimationFrame(flush);
  };

  const bodyObserver = new MutationObserver((records) => {
    if (scheme === null) return;
    let dirty = false;
    for (const record of records) {
      if (record.type === "attributes") {
        if (record.attributeName === "aria-label") {
          if (record.target.closest?.('[data-testid="message-input-root"]')) {
            dirtyPrimaryActions.add(record.target);
            dirty = true;
          }
          continue;
        }
        if (record.target.matches(UNSCANNED_DIALOG)) {
          dialogs.add(record.target);
          dirty = true;
        }
        continue;
      }
      for (const node of record.addedNodes) {
        if (node.nodeType !== 1) continue;
        const el = node as DomElement;
        const tag = el.tagName.toUpperCase();
        if (SKIP_TAGS.has(tag)) continue;
        if (tag === "SPAN" && [...el.children].length === 0) continue;
        added.add(el);
        dirty = true;
      }
      // Support reused persistent [role="dialog"] portals whose inner panel unmounts and remounts.
      const anyDialog = record.target.closest?.('[role="dialog"]');
      if (anyDialog) {
        if (
          anyDialog.getAttribute(DIALOG_SCANNED_ATTRIBUTE) !== null &&
          !anyDialog.matches(SKIP_HUD) &&
          !anyDialog.querySelector?.(SKIP_HUD) &&
          !anyDialog.querySelector?.(`[${DIALOG_PANEL_ATTRIBUTE}]`)
        ) {
          clearAttr(anyDialog, DIALOG_SCANNED_ATTRIBUTE);
        }
        if (anyDialog.matches(UNSCANNED_DIALOG)) {
          dialogs.add(anyDialog);
          dirty = true;
        }
      }
      const header = record.target.closest?.(DESKTOP_HEADERS);
      if (header) {
        dirtyHeaders.add(header);
        dirty = true;
      }
    }
    if (dirty) schedule();
  });

  const syncScheme = () => {
    const nextScheme = selectedScheme();
    if (nextScheme === scheme) return;
    scheme = nextScheme;
    lastFocusRef = null;
    checkedGroups = new WeakSet<DomElement>();
    applyThemeState(nextScheme);

    if (nextScheme !== null) {
      if (!style.isConnected && doc.head) doc.head.append(style);
      if (!listenersAttached && doc.body) {
        listenersAttached = true;
        bodyObserver.observe(doc.body, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ["role", "aria-label"],
        });
        doc.addEventListener("focusin", onFocusIn, true);
      }
      sweep = true;
      schedule();
    } else {
      if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      if (listenersAttached) {
        listenersAttached = false;
        bodyObserver.disconnect();
        doc.removeEventListener("focusin", onFocusIn, true);
      }
      selectionObserver.disconnect();
      observedContainers = new WeakSet<DomElement>();
      added.clear();
      dialogs.clear();
      dirtyHeaders.clear();
      dirtyPrimaryActions.clear();
      selectionTargets.clear();
      sidebarFocused = false;
      clearAllMarkers();
      if (style.isConnected) style.remove();
    }
  };

  // Only watch :root for theme changes: never triggered by clicks, typing, or scrolling.
  const rootObserver = new MutationObserver(syncScheme);
  if (doc.documentElement) {
    rootObserver.observe(doc.documentElement, { attributes: true, attributeFilter: ["class", "style"] });
  }
  // Also watch document.head style mutations (ignoring our own <style>) for plugin-to-plugin theme switches.
  const headObserver = new MutationObserver((records) => {
    for (const record of records) {
      if (record.target === (style as unknown as DomElement)) continue;
      let onlySelf = true;
      for (const node of record.addedNodes) {
        if (node !== (style as unknown)) onlySelf = false;
      }
      if (record.removedNodes) {
        for (const node of record.removedNodes) {
          if (node !== (style as unknown)) onlySelf = false;
        }
      }
      if (!onlySelf) {
        syncScheme();
        return;
      }
    }
  });
  if (doc.head && "nodeType" in doc.head) {
    headObserver.observe(doc.head, { childList: true, subtree: true });
  }
  syncScheme();

  const teardown = () => {
    rootObserver.disconnect();
    headObserver.disconnect();
    bodyObserver.disconnect();
    selectionObserver.disconnect();
    if (listenersAttached) {
      listenersAttached = false;
      doc.removeEventListener("focusin", onFocusIn, true);
    }
    if (frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
    if (schemeCheckFrame) {
      cancelAnimationFrame(schemeCheckFrame);
      schemeCheckFrame = 0;
    }
    scheme = null;
    sweep = false;
    sidebarFocused = false;
    lastFocusRef = null;
    observedContainers = new WeakSet<DomElement>();
    checkedGroups = new WeakSet<DomElement>();
    added.clear();
    dialogs.clear();
    dirtyHeaders.clear();
    dirtyPrimaryActions.clear();
    selectionTargets.clear();
    applyThemeState(null);
    clearAllMarkers();
    if (style.isConnected) style.remove();
  };

  return { refs: 1, teardown };
}

/**
 * Installs win2kcss tokens and the zero-:has() Paseo 0.22+ chrome bridge on web and desktop;
 * native apps get the palettes only. Body/selection observers and focus listeners stay
 * detached under other themes, reads and writes are strictly separated per animation frame,
 * and overlapping multi-host installs share one refcounted controller per document.
 */
export function installChrome(): () => void {
  if (
    Platform?.OS !== "web" ||
    typeof document === "undefined" ||
    typeof MutationObserver === "undefined" ||
    typeof getComputedStyle !== "function" ||
    typeof requestAnimationFrame !== "function" ||
    typeof cancelAnimationFrame !== "function" ||
    !document.documentElement ||
    !document.body ||
    !document.head
  ) {
    return () => {};
  }

  const doc = document;
  const registry = getControllerRegistry();
  let controller = registry.get(doc);
  if (controller) {
    controller.refs += 1;
  } else {
    controller = createChromeController();
    registry.set(doc, controller);
  }

  let disposed = false;
  return () => {
    if (disposed) return;
    disposed = true;
    controller.refs -= 1;
    if (controller.refs <= 0) {
      registry.delete(doc);
      controller.teardown();
    }
  };
}
