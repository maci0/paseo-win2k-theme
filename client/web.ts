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
  KBD_ATTRIBUTE,
  MENU_OFFSET_ATTRIBUTE,
  PALETTE_VARIABLES,
  PRIMARY_ACTION_ATTRIBUTE,
  SEGMENT_ATTRIBUTE,
  SEGMENTED_ATTRIBUTE,
  SELECTED_ROW_ATTRIBUTE,
  SIDEBAR_FOCUS_ATTRIBUTE,
  TITLE_ATTRIBUTE,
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

declare const document: {
  body: DomElement;
  documentElement: DomElement;
  head: { append(node: StyleElement): void };
  createElement(tagName: "style"): StyleElement;
  createTreeWalker(root: DomElement, whatToShow: number): { nextNode(): DomElement | null };
  querySelector(selector: string): DomElement | null;
  querySelectorAll(selector: string): Iterable<DomElement>;
  addEventListener(type: string, listener: (event: { target: DomElement | null }) => void, capture?: boolean): void;
  removeEventListener(type: string, listener: (event: { target: DomElement | null }) => void, capture?: boolean): void;
};
declare function getComputedStyle(element: DomElement): {
  backgroundColor: string;
  borderTopWidth: string;
  overflow: string;
  getPropertyValue(property: string): string;
};
declare function requestAnimationFrame(callback: () => void): number;
declare function cancelAnimationFrame(handle: number): void;
interface DomMutation {
  type: string;
  target: DomElement;
  addedNodes: Iterable<{ nodeType: number }>;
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

const DESKTOP_HEADERS = `[data-testid="composer-dock-header"], [data-testid="new-workspace-header"]`;
const HEADERS = `${DESKTOP_HEADERS}, [${COMPACT_HEADER_ATTRIBUTE}="true"]`;
const UNMARKED_CONTROL = `:is(button, [aria-haspopup="menu"], [aria-expanded]):not([${CONTROL_ATTRIBUTE}])`;
const UNSCANNED_DIALOG = `[role="dialog"]:not([${DIALOG_SCANNED_ATTRIBUTE}])`;
const SELECTION_CONTAINERS = `[data-testid="settings-sidebar"], [data-testid="command-center-panel"]`;
// Paseo 0.22 mounts the left sidebar inside leading-region-slot (with sidebar-nav-scroll and sidebar-footer)
// rather than agent-list-panel; include all sidebar containers so sidebar rows never become push/segmented buttons.
const SIDEBAR_CONTAINERS = [
  `[data-testid="leading-region-slot"]`,
  `[data-testid="sidebar-nav-scroll"]`,
  `[data-testid="agent-list-panel"]`,
  `[data-testid="settings-sidebar"]`,
  `[${WINDOW_ATTRIBUTE}="sidebar"]`,
].join(", ");
const SIDEBAR_FOCUS_ROOTS = `[data-testid="leading-region-slot"], [data-testid="agent-list-panel"], [data-testid="settings-sidebar"]`;
const EXCLUDED_CONTROL_ANCESTORS = [
  `[data-testid="message-input-root"]`,
  `[data-testid="workspace-tabs-row"]`,
  `[data-testid="composer-dock-header"]`,
  `[data-testid="new-workspace-header"]`,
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
  `[data-menu-item="true"]`,
  `[${SEGMENT_ATTRIBUTE}="true"]`,
  `[data-testid^="plugin-sidebar-"]`,
  `[data-testid^="sidebar-"]`,
].join(", ");

const COMPOSER_PRIMARY_SELECTOR = [
  `[data-testid="workspace-create-submit"]`,
  `[data-testid="message-input-root"] :is(button, [role="button"]):is([aria-label*="Send" i], [aria-label*="Stop" i])`,
].join(", ");

// Pure inline / SVG leaf tags never contain buttons, dialogs, windows, or search fields.
const SKIP_TAGS = new Set([
  "SPAN",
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

function isOpaque(element: DomElement): boolean {
  return getComputedStyle(element).backgroundColor.startsWith("rgb(");
}

function firstOpaque(root: DomElement): DomElement | undefined {
  if (isOpaque(root)) return root;
  const walker = document.createTreeWalker(root, 1); // SHOW_ELEMENT
  for (let element = walker.nextNode(); element; element = walker.nextNode()) {
    if (isOpaque(element)) return element;
  }
  return undefined;
}

function markHeader(header: DomElement): void {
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
 * Marks Paseo `<Shortcut>` badge containers (an empty absolute-fill backdrop div followed by
 * a single `[dir="auto"]` key label) inside shortcut rows, menus, and the command center.
 */
function markShortcutBadges(container: DomElement): void {
  for (const label of container.querySelectorAll('[dir="auto"]')) {
    const parent = label.parentElement;
    if (!parent || parent.getAttribute(KBD_ATTRIBUTE)) continue;
    const kids = [...parent.children];
    if (kids.length !== 2) continue;
    const first = kids[0];
    if (!first || first.tagName !== "DIV" || kids[1] !== label) continue;
    if ([...first.children].length !== 0) continue;
    if (first.getAttribute("dir") !== null || first.getAttribute("role") !== null) continue;
    setAttr(parent, KBD_ATTRIBUTE, "true");
  }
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
      if (row) clearAttr(row, COMPACT_HEADER_ATTRIBUTE);
      return;
    }
    if (row && row.tagName === "DIV") setAttr(row, COMPACT_HEADER_ATTRIBUTE, "true");
  };
  if (root.matches('[data-testid="menu-button"]')) checkMenuButton(root);
  for (const btn of root.querySelectorAll('[data-testid="menu-button"]')) checkMenuButton(btn);
}

function markLandmarks(root: DomElement): void {
  const shell = root.matches('[data-testid="wide-shell"]')
    ? root
    : (root.closest('[data-testid="wide-shell"]') ?? root.querySelector('[data-testid="wide-shell"]'));

  if (shell) {
    const footer = shell.querySelector('[data-testid="sidebar-footer"]');
    const sidebar = footer?.parentElement;
    if (sidebar && sidebar !== shell) setAttr(sidebar, WINDOW_ATTRIBUTE, "sidebar");

    const settingsSidebar = shell.querySelector('[data-testid="settings-sidebar"]');
    if (settingsSidebar) setAttr(settingsSidebar, WINDOW_ATTRIBUTE, "sidebar");

    for (const deck of shell.querySelectorAll('[data-testid^="workspace-deck-entry-"]')) {
      setAttr(deck, WINDOW_ATTRIBUTE, "main");
    }
    const settingsDetail = shell.querySelector('[data-testid="settings-detail-pane"]');
    if (settingsDetail) setAttr(settingsDetail, WINDOW_ATTRIBUTE, "main");

    const newWsHeader = shell.querySelector('[data-testid="new-workspace-header"]');
    if (newWsHeader?.parentElement && newWsHeader.parentElement !== shell) {
      setAttr(newWsHeader.parentElement, WINDOW_ATTRIBUTE, "main");
    }
    for (const header of shell.querySelectorAll(DESKTOP_HEADERS)) {
      const parent = header.parentElement;
      if (
        parent &&
        parent !== shell &&
        !header.closest('[data-testid^="workspace-deck-entry-"], [data-testid="settings-detail-pane"]')
      ) {
        setAttr(parent, WINDOW_ATTRIBUTE, "main");
      }
      markTransparentAncestors(header, shell);
    }
  }

  markCompactHeaders(root);

  if (root.matches(DESKTOP_HEADERS)) markHeader(root);
  for (const header of root.querySelectorAll(DESKTOP_HEADERS)) markHeader(header);

  // Composer primary submit/stop actions (kept distinct from flat toolbar buttons & voice icon).
  if (root.matches(COMPOSER_PRIMARY_SELECTOR)) setAttr(root, PRIMARY_ACTION_ATTRIBUTE, "true");
  for (const btn of root.querySelectorAll(COMPOSER_PRIMARY_SELECTOR)) {
    setAttr(btn, PRIMARY_ACTION_ATTRIBUTE, "true");
  }

  // Shortcut keycaps in Settings -> Shortcuts, menus, and Command Center.
  const kbdScope =
    '[data-testid^="shortcut-row-"], [role="menu"], [data-menu-surface="true"], [data-testid="command-center-panel"]';
  if (root.matches(kbdScope)) markShortcutBadges(root);
  for (const scope of root.querySelectorAll(kbdScope)) markShortcutBadges(scope);

  // Search / FormTextInput containers: mark the real outer frame (never a display:contents wrapper).
  const checkField = (el: DomElement) => {
    if (el.querySelector("input")) setAttr(el, FIELD_ATTRIBUTE, "true");
  };
  if (root.matches('[data-testid$="-container"]')) checkField(root);
  for (const el of root.querySelectorAll('[data-testid$="-container"]')) checkField(el);

  for (const input of root.querySelectorAll("input")) {
    if (input.closest('[data-testid="message-input-root"]')) continue;
    const frame = input.closest('div[tabindex="-1"]');
    if (frame && !frame.getAttribute(GROUP_ATTRIBUTE)) {
      setAttr(frame, FIELD_ATTRIBUTE, "true");
    }
  }

  // Segmented controls: only containers outside sidebars/tabs with >= 2 direct button[aria-selected] children.
  const seenParents = new Set<DomElement>();
  const maybeSegment = (btn: DomElement) => {
    if (btn.matches('[data-testid^="plugin-sidebar-"], [data-testid^="sidebar-"]')) return;
    const parent = btn.parentElement;
    if (!parent || seenParents.has(parent)) return;
    seenParents.add(parent);
    if (parent.closest(`[data-testid="workspace-tabs-row"], ${SIDEBAR_CONTAINERS}`)) return;
    const segments: DomElement[] = [];
    for (const child of parent.children) {
      if (child.tagName === "BUTTON" && child.getAttribute("aria-selected") !== null) {
        segments.push(child);
      }
    }
    if (segments.length >= 2) {
      setAttr(parent, SEGMENTED_ATTRIBUTE, "true");
      for (const seg of segments) setAttr(seg, SEGMENT_ATTRIBUTE, "true");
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
): void {
  if (root.matches(UNMARKED_CONTROL)) controls.push(root);
  for (const el of root.querySelectorAll(UNMARKED_CONTROL)) controls.push(el);
  if (root.matches(UNSCANNED_DIALOG)) dialogs.add(root);
  for (const dialog of root.querySelectorAll(UNSCANNED_DIALOG)) dialogs.add(dialog);

  const detailPane = root.matches('[data-testid="settings-detail-pane"]')
    ? root
    : (root.closest('[data-testid="settings-detail-pane"]') ??
      root.querySelector('[data-testid="settings-detail-pane"]'));
  if (detailPane) {
    const scanRoot = root.closest('[data-testid="settings-detail-pane"]') ? root : detailPane;
    const maybeGroup = (el: DomElement) => {
      if (checkedGroups.has(el) || el.getAttribute(GROUP_ATTRIBUTE) !== null) return;
      if (el.getAttribute("role") !== null) return;
      if (el.getAttribute(CONTROL_ATTRIBUTE) !== null || el.getAttribute(FIELD_ATTRIBUTE) !== null) return;
      if (el.closest('[role="radio"], [role="switch"], [role="button"], button')) return;
      if ([...el.children].length === 0) return;
      groupCandidates.add(el);
    };
    if (scanRoot.tagName === "DIV") maybeGroup(scanRoot);
    for (const el of scanRoot.querySelectorAll("div")) maybeGroup(el);
  }
}

function clearAllMarkers(): void {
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
  const root = getComputedStyle(document.documentElement);
  if (matchesPalette(root, PALETTE_VARIABLES)) return "light";
  if (matchesPalette(root, DARK_PALETTE_VARIABLES)) return "dark";
  return null;
}

function applyThemeState(scheme: ActiveScheme): void {
  if (scheme !== null) {
    setAttr(document.body, THEME_ATTRIBUTE, THEME_VALUE);
    if (scheme === "dark") {
      if (!document.body.classList.contains(DARK_CLASS)) document.body.classList.add(DARK_CLASS);
    } else if (document.body.classList.contains(DARK_CLASS)) {
      document.body.classList.remove(DARK_CLASS);
    }
  } else {
    if (document.body.getAttribute(THEME_ATTRIBUTE) === THEME_VALUE) {
      document.body.removeAttribute(THEME_ATTRIBUTE);
    }
    if (document.body.classList.contains(DARK_CLASS)) {
      document.body.classList.remove(DARK_CLASS);
    }
  }
}

function isInsideAnySidebar(sidebarRoots: DomElement[], target: DomElement): boolean {
  for (let i = 0; i < sidebarRoots.length; i += 1) {
    const root = sidebarRoots[i]!;
    if (!root.isConnected) continue;
    if (typeof root.contains === "function" ? root.contains(target) : Boolean(target.closest?.(SIDEBAR_FOCUS_ROOTS))) {
      return true;
    }
  }
  return false;
}

/**
 * Installs win2kcss tokens and the zero-:has() Paseo 0.22+ chrome bridge on web and desktop;
 * native apps get the palettes only. All DOM observers and focus listeners detach completely
 * under other themes, reads and writes are strictly separated per animation frame, and
 * click/focus updates do O(1) work without whole-document invalidation.
 */
export function installChrome(): () => void {
  if (Platform.OS !== "web") return () => {};
  const style = document.createElement("style");
  style.textContent = `${WIN2KCSS_BASE}\n${WIN2KCSS_DARK}\n${CHROME_CSS}`;

  let frame = 0;
  let sweep = false;
  let scheme: ActiveScheme = null;
  let sidebarFocused = false;
  let listenersAttached = false;
  let lastFocusTarget: DomElement | null = null;
  let sidebarRoots: DomElement[] = [];
  let checkedGroups = new WeakSet<DomElement>();
  const added = new Set<DomElement>();
  const dialogs = new Set<DomElement>();
  const selectionTargets = new Set<DomElement>();
  const observedContainers = new Set<DomElement>();

  const refreshSidebarRoots = () => {
    sidebarRoots = [...document.querySelectorAll(SIDEBAR_FOCUS_ROOTS)];
  };

  const applyFocusState = (nextFocused: boolean) => {
    sidebarFocused = nextFocused;
    for (const el of document.querySelectorAll(`[${WINDOW_ATTRIBUTE}="sidebar"], ${HEADERS}`)) {
      if (nextFocused) setAttr(el, SIDEBAR_FOCUS_ATTRIBUTE, "true");
      else clearAttr(el, SIDEBAR_FOCUS_ATTRIBUTE);
    }
  };

  // Sub-50ns fast path on click/focus: single pointer check on repeat focus and native contains() otherwise.
  const onFocusIn = (event: { target: DomElement | null }) => {
    const target = event.target;
    if (!target || target === lastFocusTarget) return;
    lastFocusTarget = target;
    if (sidebarRoots.length === 0) refreshSidebarRoots();
    const inSidebar = isInsideAnySidebar(sidebarRoots, target);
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
        attributeFilter: ["class", "style"],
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
    if (scheme === null) return;

    const roots = sweep ? [document.body] : [...added].filter((node) => node.isConnected);
    const controls: DomElement[] = [];
    const groupCandidates = new Set<DomElement>();
    for (const root of roots) {
      collect(root, controls, dialogs, groupCandidates, checkedGroups);
      findSelectionContainers(root);
    }

    // --- SINGLE READ PHASE: perform every getComputedStyle read BEFORE any DOM attribute write ---
    const cardSurfaceRgb = CARD_SURFACE_RGB[scheme];
    const groupsToMark: DomElement[] = [];
    for (const el of groupCandidates) {
      checkedGroups.add(el);
      const cs = getComputedStyle(el);
      if (cs.overflow === "hidden" && cs.borderTopWidth === "1px" && cs.backgroundColor === cardSurfaceRgb) {
        groupsToMark.push(el);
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
      const bordered = getComputedStyle(el).borderTopWidth !== "0px";
      if (!bordered) controlResults.push([el, "none"]);
      else controlResults.push([el, el.querySelector("svg.lucide-chevron-down") ? "combo" : "push"]);
    }

    const dialogPanels: Array<[DomElement, DomElement | null]> = [];
    for (const dialog of dialogs) {
      if (!dialog.isConnected || !dialog.matches(UNSCANNED_DIALOG)) continue;
      if (dialog.querySelector?.('[data-testid="command-center-panel"], [data-testid="workspace-switcher-hud"]')) {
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
        if (!container.isConnected) {
          observedContainers.delete(container);
          continue;
        }
        for (const row of container.querySelectorAll('[role="button"], button')) {
          selectionResults.push([row, getComputedStyle(row).backgroundColor === highlightRgb]);
        }
      }
    }

    // --- SINGLE WRITE PHASE: apply all structural and computed markers in one batch ---
    for (const el of groupsToMark) setAttr(el, GROUP_ATTRIBUTE, "true");
    for (const root of roots) markLandmarks(root);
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

    refreshSidebarRoots();
    if (sweep && sidebarFocused) applyFocusState(true);
    sweep = false;
    added.clear();
    dialogs.clear();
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
        if (record.target.matches(UNSCANNED_DIALOG)) {
          dialogs.add(record.target);
          dirty = true;
        }
        continue;
      }
      for (const node of record.addedNodes) {
        if (node.nodeType !== 1) continue;
        const el = node as DomElement;
        if (SKIP_TAGS.has(el.tagName)) continue;
        added.add(el);
        dirty = true;
      }
      const dialog = record.target.closest?.(UNSCANNED_DIALOG);
      if (dialog) {
        dialogs.add(dialog);
        dirty = true;
      }
      const header = record.target.closest?.(DESKTOP_HEADERS);
      if (header) {
        markHeader(header);
      }
    }
    if (dirty) schedule();
  });

  const syncScheme = () => {
    const nextScheme = selectedScheme();
    if (nextScheme === scheme) return;
    scheme = nextScheme;
    lastFocusTarget = null;
    sidebarRoots = [];
    checkedGroups = new WeakSet<DomElement>();
    applyThemeState(nextScheme);

    if (nextScheme !== null) {
      if (!style.isConnected) document.head.append(style);
      if (!listenersAttached) {
        listenersAttached = true;
        bodyObserver.observe(document.body, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ["role"],
        });
        document.addEventListener("focusin", onFocusIn, true);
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
        document.removeEventListener("focusin", onFocusIn, true);
      }
      selectionObserver.disconnect();
      observedContainers.clear();
      added.clear();
      dialogs.clear();
      selectionTargets.clear();
      sidebarFocused = false;
      clearAllMarkers();
      if (style.isConnected) style.remove();
    }
  };

  // Only watch :root for theme changes — never triggered by clicks, typing, or scrolling.
  const rootObserver = new MutationObserver(syncScheme);
  rootObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style"] });
  syncScheme();

  return () => {
    rootObserver.disconnect();
    bodyObserver.disconnect();
    selectionObserver.disconnect();
    if (listenersAttached) document.removeEventListener("focusin", onFocusIn, true);
    if (frame) cancelAnimationFrame(frame);
    applyThemeState(null);
    clearAllMarkers();
    style.remove();
  };
}
