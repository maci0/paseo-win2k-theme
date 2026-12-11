import { Platform } from "react-native";
import { CHROME_CSS, DIALOG_PANEL_ATTRIBUTE, PALETTE_VARIABLES, PUSH_BUTTON_ATTRIBUTE } from "./chrome";

interface StyleElement {
  textContent: string | null;
  readonly isConnected: boolean;
  remove(): void;
}

interface DomElement {
  readonly nodeType: number;
  readonly isConnected: boolean;
  matches(selector: string): boolean;
  closest(selector: string): DomElement | null;
  setAttribute(name: string, value: string): void;
  querySelectorAll(selector: string): Iterable<DomElement>;
}

declare const document: {
  body: DomElement;
  documentElement: DomElement;
  head: { append(node: StyleElement): void };
  createElement(tagName: "style"): StyleElement;
  createTreeWalker(root: DomElement, whatToShow: number): { nextNode(): DomElement | null };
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

const DIALOG_SCANNED_ATTRIBUTE = "data-w2k-dialog-scanned";

// CSS cannot select on computed styles, so mark what the chrome needs: push
// buttons (the only <button>s Paseo draws with a border) and each dialog's
// painted panel (role="dialog" wraps it in transparent layers). Each element
// is measured once, and only while the chrome's style query matches.
const UNMARKED_BUTTON = `button:not([${PUSH_BUTTON_ATTRIBUTE}])`;
const UNSCANNED_DIALOG = `[role="dialog"]:not([${DIALOG_SCANNED_ATTRIBUTE}])`;

function markDialog(dialog: DomElement): void {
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

function paletteSelected(): boolean {
  const root = getComputedStyle(document.documentElement);
  return Object.entries(PALETTE_VARIABLES).every(([name, value]) => root.getPropertyValue(name).trim() === value);
}

/**
 * Adds the window chrome on web and desktop; native apps get the palette only. The stylesheet is in the
 * page only while this theme is selected: its :has() rules otherwise cost Chrome a full-page restyle
 * whenever sidebar focus changes, under every theme.
 */
export function installChrome(): () => void {
  if (Platform.OS !== "web") return () => {};
  const style = document.createElement("style");
  style.textContent = CHROME_CSS;
  if (paletteSelected()) document.head.append(style);

  let frame = 0;
  let sweep = true;
  let active = false;
  const added = new Set<DomElement>();
  const dialogs = new Set<DomElement>();
  const schedule = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const nextActive = paletteSelected();
      if (nextActive && !style.isConnected) document.head.append(style);
      if (!nextActive && style.isConnected) style.remove();
      if (nextActive) {
        const buttons = new Map<DomElement, boolean>();
        if (sweep || !active) collect(document.body, buttons, dialogs);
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
      }
      active = nextActive;
      sweep = false;
      added.clear();
      dialogs.clear();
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
      }
    }
    if (sweep || added.size || dialogs.size) schedule();
  });
  // Dialogs get role="dialog" in an attribute update after their nodes mount.
  observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["role"] });
  // Selecting a theme swaps the root class without adding nodes.
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  schedule();

  return () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
    style.remove();
  };
}
