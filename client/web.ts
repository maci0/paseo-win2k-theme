import { Platform } from "react-native";
import {
  CHROME_CSS,
  DARK_CLASS,
  DARK_PALETTE_VARIABLES,
  DIALOG_PANEL_ATTRIBUTE,
  PALETTE_VARIABLES,
  PUSH_BUTTON_ATTRIBUTE,
  SELECTED_ROW_ATTRIBUTE,
} from "./chrome";
import { WIN2KCSS_BASE, WIN2KCSS_DARK } from "./win2kcss";

interface StyleElement {
  textContent: string | null;
  readonly isConnected: boolean;
  remove(): void;
}

interface DomElement {
  readonly nodeType: number;
  readonly isConnected: boolean;
  readonly classList: {
    contains(token: string): boolean;
    add(token: string): void;
    remove(token: string): void;
  };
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
};
declare function getComputedStyle(element: DomElement): {
  backgroundColor: string;
  borderTopWidth: string;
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

// CSS cannot select on computed styles, so mark what the chrome needs: push
// buttons (the bordered buttons and menu triggers Paseo draws), each modal
// dialog's painted panel, and selected rows inside settings-sidebar and
// command-center (which signal selection via computed background rather than
// aria-selected).
const UNMARKED_BUTTON = `:is(button, [aria-haspopup="menu"], [aria-expanded]):not([${PUSH_BUTTON_ATTRIBUTE}])`;
const UNSCANNED_DIALOG = `[role="dialog"]:not([${DIALOG_SCANNED_ATTRIBUTE}])`;
const SELECTION_CONTAINERS = `[data-testid="settings-sidebar"], [data-testid="command-center-panel"]`;
const HIGHLIGHT_RGB: Readonly<Record<Exclude<ActiveScheme, null>, string>> = {
  light: "rgb(10, 36, 106)",
  dark: "rgb(28, 79, 124)",
};

function markDialog(dialog: DomElement): void {
  // Command center and workspace switcher have explicit testIDs; skip double-marking their wrapper.
  if (dialog.querySelector?.('[data-testid="command-center-panel"], [data-testid="workspace-switcher-hud"]')) {
    dialog.setAttribute(DIALOG_SCANNED_ATTRIBUTE, "");
    return;
  }
  const panel = firstOpaque(dialog);
  if (!panel) return;
  panel.setAttribute(DIALOG_PANEL_ATTRIBUTE, "");
  dialog.setAttribute(DIALOG_SCANNED_ATTRIBUTE, "");
}

function collect(root: DomElement, buttons: Map<DomElement, boolean>, dialogs: Set<DomElement>): void {
  if (root.matches(UNMARKED_BUTTON)) buttons.set(root, false);
  for (const button of root.querySelectorAll(UNMARKED_BUTTON)) buttons.set(button, false);
  if (root.matches(UNSCANNED_DIALOG)) dialogs.add(root);
  for (const dialog of root.querySelectorAll(UNSCANNED_DIALOG)) dialogs.add(dialog);
}

// The backdrop is translucent rgba(); the panel is the first opaque rgb() fill.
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

function clearSelectedRows(): void {
  for (const row of document.querySelectorAll(`[${SELECTED_ROW_ATTRIBUTE}]`)) {
    row.removeAttribute(SELECTED_ROW_ATTRIBUTE);
  }
}

function syncSelectedRows(container: DomElement, highlightRgb: string): void {
  const rows = [...container.querySelectorAll('[role="button"], button')];
  const selected = rows.map((row) => getComputedStyle(row).backgroundColor === highlightRgb);
  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i]!;
    if (selected[i]) {
      if (row.getAttribute(SELECTED_ROW_ATTRIBUTE) !== "true") row.setAttribute(SELECTED_ROW_ATTRIBUTE, "true");
    } else if (row.getAttribute(SELECTED_ROW_ATTRIBUTE) !== null) {
      row.removeAttribute(SELECTED_ROW_ATTRIBUTE);
    }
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
    if (document.body.getAttribute(THEME_ATTRIBUTE) !== THEME_VALUE) {
      document.body.setAttribute(THEME_ATTRIBUTE, THEME_VALUE);
    }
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

/**
 * Installs win2kcss and the Paseo 0.22+ chrome bridge on web and desktop; native apps get the
 * palettes only. The stylesheet, `data-theme="win2k"`, and `win2k-dark` are attached only while
 * a Windows 2000 theme is selected so `:has()` selectors have zero cost under other themes.
 */
export function installChrome(): () => void {
  if (Platform.OS !== "web") return () => {};
  const style = document.createElement("style");
  style.textContent = `${WIN2KCSS_BASE}\n${WIN2KCSS_DARK}\n${CHROME_CSS}`;
  const initialScheme = selectedScheme();
  if (initialScheme !== null) {
    applyThemeState(initialScheme);
    document.head.append(style);
  }

  let frame = 0;
  let sweep = true;
  let scheme: ActiveScheme = null;
  const added = new Set<DomElement>();
  const dialogs = new Set<DomElement>();
  const selectionTargets = new Set<DomElement>();
  const observedContainers = new Set<DomElement>();

  const selectionObserver = new MutationObserver((records) => {
    for (const record of records) {
      const container = record.target.closest?.(SELECTION_CONTAINERS);
      if (container) selectionTargets.add(container);
    }
    if (selectionTargets.size) schedule();
  });

  const attachSelectionObservers = () => {
    const current = new Set(document.querySelectorAll(SELECTION_CONTAINERS));
    for (const container of observedContainers) {
      if (!current.has(container)) observedContainers.delete(container);
    }
    for (const container of current) {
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
    }
  };

  const schedule = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const nextScheme = selectedScheme();
      applyThemeState(nextScheme);
      if (nextScheme !== null && !style.isConnected) document.head.append(style);
      if (nextScheme === null && style.isConnected) {
        style.remove();
        selectionObserver.disconnect();
        observedContainers.clear();
        clearSelectedRows();
      }
      if (nextScheme !== null) {
        const buttons = new Map<DomElement, boolean>();
        if (sweep || scheme !== nextScheme) collect(document.body, buttons, dialogs);
        else for (const root of added) if (root.isConnected) collect(root, buttons, dialogs);

        // Reading borders before changing attributes avoids invalidating styles between buttons.
        for (const button of buttons.keys()) {
          buttons.set(button, getComputedStyle(button).borderTopWidth !== "0px");
        }
        for (const [button, bordered] of buttons) {
          button.setAttribute(PUSH_BUTTON_ATTRIBUTE, String(bordered));
        }
        for (const dialog of dialogs) {
          if (dialog.isConnected && dialog.matches(UNSCANNED_DIALOG)) markDialog(dialog);
        }
        attachSelectionObservers();
        const highlightRgb = HIGHLIGHT_RGB[nextScheme];
        for (const container of selectionTargets) {
          if (container.isConnected) syncSelectedRows(container, highlightRgb);
        }
      }
      scheme = nextScheme;
      sweep = false;
      added.clear();
      dialogs.clear();
      selectionTargets.clear();
    });
  };

  const observer = new MutationObserver((records) => {
    for (const record of records) {
      if (record.target === document.documentElement) {
        sweep = true;
      } else if (record.type === "attributes") {
        if (record.target.matches(UNSCANNED_DIALOG)) dialogs.add(record.target);
      } else {
        for (const node of record.addedNodes) {
          if (node.nodeType === 1) added.add(node as DomElement);
        }
        const dialog = record.target.closest?.(UNSCANNED_DIALOG);
        if (dialog) dialogs.add(dialog);
        const container = record.target.closest?.(SELECTION_CONTAINERS);
        if (container) selectionTargets.add(container);
      }
    }
    if (sweep || added.size || dialogs.size || selectionTargets.size) schedule();
  });
  // Dialogs may get role="dialog" in an attribute update after their nodes mount.
  observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["role"] });
  // Selecting a theme swaps the root class without adding nodes.
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  schedule();

  return () => {
    observer.disconnect();
    selectionObserver.disconnect();
    cancelAnimationFrame(frame);
    applyThemeState(null);
    clearSelectedRows();
    style.remove();
  };
}
