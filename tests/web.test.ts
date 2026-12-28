import { afterAll, afterEach, beforeEach, expect, mock, test } from "bun:test";
import { Window } from "happy-dom";

const window = new Window();
const { document } = window;
const platformState = { OS: "web" };

// Deterministic fake rAF queue so tests never rely on real-time timer races.
let nextFrameId = 1;
const frameQueue = new Map<number, () => void>();
function fakeRequestAnimationFrame(cb: () => void): number {
  const id = nextFrameId;
  nextFrameId += 1;
  frameQueue.set(id, cb);
  return id;
}
function fakeCancelAnimationFrame(id: number): void {
  frameQueue.delete(id);
}

async function flushMicrotasks(): Promise<void> {
  await Promise.resolve();
  await Promise.resolve();
  await new Promise<void>((resolve) => setTimeout(resolve, 0));
}

async function settle(): Promise<void> {
  for (let iteration = 0; iteration < 20; iteration += 1) {
    await flushMicrotasks();
    if (frameQueue.size === 0) return;
    const pending = [...frameQueue.entries()];
    frameQueue.clear();
    for (const [, cb] of pending) cb();
  }
  if (frameQueue.size > 0) {
    throw new Error("rAF queue did not settle within 20 iterations (possible feedback loop)");
  }
}

const savedGlobals: Record<string, PropertyDescriptor | undefined> = {};
for (const key of [
  "document",
  "getComputedStyle",
  "requestAnimationFrame",
  "cancelAnimationFrame",
  "MutationObserver",
]) {
  savedGlobals[key] = Object.getOwnPropertyDescriptor(globalThis, key);
}
Object.assign(globalThis, {
  document,
  getComputedStyle: window.getComputedStyle.bind(window),
  requestAnimationFrame: fakeRequestAnimationFrame,
  cancelAnimationFrame: fakeCancelAnimationFrame,
  MutationObserver: window.MutationObserver,
});

mock.module("react-native", () => ({ Platform: platformState }));
const { default: contribute } = await import("../index.client");

// Paseo writes the selected theme's colors as variables on the root element and swaps its class.
const PALETTES = {
  light: { "--colors-surface0": "#d4d0c8", "--colors-surface2": "#ffffff", "--colors-accent": "#0a246a" },
  dark: { "--colors-surface0": "#33383e", "--colors-surface2": "#1b1e22", "--colors-accent": "#1c4f7c" },
};

function selectTheme(mode: "light" | "dark" | false): void {
  const vars = mode ? PALETTES[mode] : null;
  for (const name of Object.keys(PALETTES.light)) {
    if (vars) document.documentElement.style.setProperty(name, vars[name as keyof typeof vars]);
    else document.documentElement.style.removeProperty(name);
  }
  document.documentElement.className = mode === "dark" ? "pluginDark" : mode === "light" ? "pluginLight" : "light";
}

function styleSheets(): string[] {
  return [...document.head.querySelectorAll("style")].map((style) => style.textContent ?? "");
}

function add(html: string): void {
  document.body.insertAdjacentHTML("beforeend", html);
}

let themes: unknown[] = [];
let removedThemes = 0;
let cleanup: () => void | Promise<void>;

beforeEach(() => {
  platformState.OS = "web";
  frameQueue.clear();
  document.body.innerHTML = "";
  document.head.innerHTML = "";
  selectTheme(false);
  themes = [];
  removedThemes = 0;
  cleanup = contribute({
    addTheme(theme) {
      themes.push(theme);
      return () => {
        removedThemes += 1;
      };
    },
  });
});

afterEach(async () => {
  await cleanup();
  await settle();
  frameQueue.clear();
});

afterAll(async () => {
  for (const [key, descriptor] of Object.entries(savedGlobals)) {
    if (descriptor) Object.defineProperty(globalThis, key, descriptor);
    else delete (globalThis as Record<string, unknown>)[key];
  }
  await window.happyDOM.close();
});

test("registers light and dark palettes with Paseo 0.22 surface slots and forwards theme cleanup", async () => {
  expect(themes).toEqual([
    {
      id: "windows-2000",
      name: "Windows 2000",
      appearance: "light",
      colors: {
        background: "#d4d0c8",
        foreground: "#000000",
        raised: "#ffffff",
        control: "#ffffff",
        border: "#808080",
        accent: "#0a246a",
        mutedForeground: "#404040",
        foregroundExtraMuted: "#595959",
        ring: "#808080",
        sidebar: "#ffffff",
        sidebarHover: "#d4d0c8",
        sidebarSelected: "#a6caf0",
        surface3: "#ffffff",
        surface4: "#808080",
      },
    },
    {
      id: "windows-2000-dark",
      name: "Windows 2000 Dark",
      appearance: "dark",
      colors: {
        background: "#33383e",
        foreground: "#ffffff",
        raised: "#1b1e22",
        control: "#1b1e22",
        border: "#707478",
        accent: "#1c4f7c",
        mutedForeground: "#a4a6a8",
        foregroundExtraMuted: "#a4a6a8",
        ring: "#707478",
        sidebar: "#1b1e22",
        sidebarHover: "#33383e",
        sidebarSelected: "#143757",
        surface3: "#24282d",
        surface4: "#50585f",
      },
    },
  ]);

  await cleanup();
  expect(removedThemes).toBe(2);
});

test("returns a no-op chrome installer on non-web platforms", async () => {
  await cleanup();
  platformState.OS = "ios";
  selectTheme("light");
  const nativeCleanup = contribute({
    addTheme() {
      return () => {};
    },
  });
  await settle();
  expect(styleSheets()).toEqual([]);
  expect(document.body.getAttribute("data-theme")).toBeNull();
  await nativeCleanup();
});

test("adds no stylesheet, theme attributes, or markers under another or partial theme", async () => {
  add('<button id="idle" style="border: 1px solid rgb(128, 128, 128)">Idle</button>');
  // Partial palette match (2 of 3 tokens) must not activate Win2K chrome.
  document.documentElement.style.setProperty("--colors-surface0", "#d4d0c8");
  document.documentElement.style.setProperty("--colors-surface2", "#ffffff");
  document.documentElement.style.setProperty("--colors-accent", "#ff0000");
  await settle();
  expect(styleSheets()).toEqual([]);
  expect(document.body.getAttribute("data-theme")).toBeNull();
  expect(document.body.classList.contains("win2k-dark")).toBe(false);
  expect(document.documentElement.classList.contains("win2k-dark")).toBe(false);
  expect(document.getElementById("idle")?.getAttribute("data-w2k-control")).toBeNull();
});

test("injects fast, accessible win2kcss + chrome CSS and toggles light/dark state cleanly", async () => {
  selectTheme("light");
  await settle();
  expect(styleSheets().length).toBe(1);
  const css = styleSheets().join("");
  expect(css).toContain("--win2k-frame");
  expect(css).toContain("--win2k-titlebar");
  expect(css).toContain("--win2k-ititlebar");
  expect(css).toContain("--win2k-select");
  expect(css).toContain("--win2k-select-focus");
  expect(css).toContain("--win2k-select-disabled");
  expect(css).toContain("--win2k-tab");
  expect(css).toContain("--win2k-progress");
  expect(css).toContain("@keyframes win2k-walk");
  expect(css).toContain("--win2k-menu-delay");
  expect(css).toContain("--win2k-menu-slide");
  expect(css).toContain("var(--_aw) var(--_ah)");
  expect(css).toContain("paint-order='stroke' stroke-width='2'");
  expect(css).toContain('[role="progressbar"]:not([aria-valuenow]) > div');
  expect(css).toContain('[role="separator"]:not([aria-orientation="vertical"])');
  expect(css).toContain('input[type="range"]::-webkit-slider-thumb');
  expect(css).toContain(".enrm-text details");
  expect(css).toContain('[data-testid="workspace-switcher-hud"] [aria-selected="true"]');
  expect(css).toContain(".enrm-text table");
  expect(css).toContain('[data-testid="root-error-boundary"]');
  expect(css).toContain('[data-testid="file-drop-backdrop"]');
  expect(css).toContain('[data-testid="changes-repository-header"]');
  expect(css).toContain("--sys-face:#d4d0c8");
  expect(css).toContain(".win2k-dark");
  expect(css).toContain("@media (forced-colors: active)");
  expect(css).toContain("@font-face{font-family:win2k fallback;");
  expect(css).toContain("90deg in srgb");
  expect(css).toContain("min-width:17px;min-height:17px");
  expect(css).toContain("--_done:");
  expect(css).toContain("body[data-theme=win2k]{scrollbar-color:var(--sys-gray-text)");
  expect(css).not.toContain(":root{scrollbar-color:");
  expect(css).toContain('[aria-current]:not([aria-current="false"])');
  expect(css).toContain('[stroke]:not([stroke="none"])');
  expect(css).toContain(':where([data-w2k-group="true"] > div + div)');
  expect(css).toContain('content: "Paseo" / ""');
  expect(css).not.toContain("font: revert");
  expect(css).not.toContain('[data-w2k-selected="true"] {\n  background-color: var(--sys-sel) !important;');
  expect(css).not.toContain(":has(");
  expect(css).not.toContain("[class*=");
  expect(css).not.toContain("@container");

  const strippedCss = css.replace(/\/\*[\s\S]*?\*\//g, "");
  // Extract every CSS rule selector (ignoring declaration bodies like `calc(2 * var(...))`).
  const selectors: string[] = [];
  let buf = "";
  let inDecl = false;
  let quote = "";
  for (let i = 0; i < strippedCss.length; i += 1) {
    const ch = strippedCss[i];
    if (quote) {
      if (ch === "\\") i += 1;
      else if (ch === quote) quote = "";
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      if (!inDecl) buf += ch;
      continue;
    }
    if (ch === "{") {
      const header = buf.trim();
      buf = "";
      if (header.startsWith("@") && !header.startsWith("@font-face")) {
        inDecl = false;
      } else {
        inDecl = true;
        if (header && !header.startsWith("@font-face")) selectors.push(header);
      }
      continue;
    }
    if (ch === "}") {
      inDecl = false;
      buf = "";
      continue;
    }
    if (!inDecl) buf += ch;
  }
  expect(selectors.length).toBeGreaterThan(50);
  for (const selectorList of selectors) {
    // No universal descendant/child/sibling selectors (`.foo *`, `.foo *:hover`, `.foo>*`, `.foo\n*`).
    expect(selectorList).not.toMatch(/(?:[^\s,][\s>~+]*\*(?![=]))|(?:[\s>~+]\*)/);
    // No multi-argument :is(...) or :where(...) in rightmost compounds (avoids Blink universal_rules_).
    expect(selectorList).not.toMatch(/:(?:is|where)\([^)]*,[^)]*\)\s*(?:::[a-z-]+)?\s*(?:,|$)/);
  }

  expect(document.body.getAttribute("data-theme")).toBe("win2k");
  expect(document.body.classList.contains("win2k-dark")).toBe(false);
  expect(document.documentElement.classList.contains("win2k-dark")).toBe(false);

  selectTheme("dark");
  await settle();
  expect(styleSheets().length).toBe(1);
  expect(document.body.getAttribute("data-theme")).toBe("win2k");
  expect(document.body.classList.contains("win2k-dark")).toBe(true);
  expect(document.documentElement.classList.contains("win2k-dark")).toBe(true);

  selectTheme(false);
  await settle();
  expect(styleSheets()).toEqual([]);
  expect(document.body.getAttribute("data-theme")).toBeNull();
  expect(document.body.classList.contains("win2k-dark")).toBe(false);
  expect(document.documentElement.classList.contains("win2k-dark")).toBe(false);
});

test("classifies 4-sided push/combo controls, skips divider rows and excluded toolbars, and tracks primary action mutations", async () => {
  selectTheme("light");
  add('<button id="push" style="border: 1px solid rgb(128, 128, 128)">OK</button>');
  add('<button id="row" style="border: 0">Row</button>');
  add(
    '<button id="divider-only" aria-expanded="false" style="border-top: 1px solid rgb(128, 128, 128); border-right: 0; border-bottom: 0; border-left: 0">Section<svg class="lucide-chevron-down"></svg></button>',
  );
  add(
    '<div id="combo" aria-expanded="false" style="border: 1px solid rgb(128, 128, 128)">One<svg class="lucide-chevron-down"></svg></div>',
  );
  add(
    '<div data-testid="leading-region-slot">' +
      '<button id="plain-sidebar-btn" style="border: 1px solid rgb(128, 128, 128)">Workspace</button>' +
      '<div data-testid="sidebar-nav-scroll">' +
      '<button id="plugin-tasks" data-testid="plugin-sidebar-tasks" aria-selected="false" style="border: 1px solid rgb(128, 128, 128)">Tasks</button>' +
      '<button id="plugin-aliases" data-testid="plugin-sidebar-aliases" aria-selected="false" style="border: 1px solid rgb(128, 128, 128)">Aliases</button>' +
      "</div>" +
      '<div role="alert"><button id="alert-btn" style="border: 1px solid rgb(128, 128, 128)">Open settings</button></div>' +
      "</div>",
  );
  add(
    '<div data-testid="changes-header" id="changes-tb">' +
      '<button id="changes-btn" style="border: 1px solid rgb(128, 128, 128)">Stage</button>' +
      "</div>",
  );
  add(
    '<div data-testid="message-input-root" id="composer-root">' +
      '<div data-testid="plugin-toolbar-items"><button id="composer-plugin" style="border: 1px solid rgb(128, 128, 128)">Subscription</button></div>' +
      '<button id="action-btn" aria-label="Enable Voice mode"><div><svg></svg></div></button>' +
      "</div>",
  );
  add(
    '<button id="create-ws" data-testid="workspace-create-submit" style="border: 1px solid rgb(128, 128, 128)">Create</button>',
  );
  add(
    '<div data-testid="agent-chat-scroll">' +
      '<button id="err-badge" style="border: 1px solid rgb(128, 128, 128)">x 1</button>' +
      "</div>",
  );
  add('<button id="menu-opt" role="option" style="border: 1px solid rgb(128, 128, 128)">Opt</button>');
  await settle();

  expect(document.getElementById("push")?.getAttribute("data-w2k-control")).toBe("push");
  expect(document.getElementById("row")?.getAttribute("data-w2k-control")).toBe("none");
  expect(document.getElementById("divider-only")?.getAttribute("data-w2k-control")).toBe("none");
  expect(document.getElementById("combo")?.getAttribute("data-w2k-control")).toBe("combo");
  expect(document.getElementById("plain-sidebar-btn")?.getAttribute("data-w2k-control")).toBe("none");
  expect(document.getElementById("plugin-tasks")?.getAttribute("data-w2k-control")).toBe("none");
  expect(document.getElementById("plugin-tasks")?.getAttribute("data-w2k-segment")).toBeNull();
  expect(document.getElementById("plugin-aliases")?.getAttribute("data-w2k-control")).toBe("none");
  expect(document.getElementById("alert-btn")?.getAttribute("data-w2k-control")).toBe("push");
  expect(document.getElementById("changes-tb")?.getAttribute("data-w2k-toolbar")).toBe("true");
  expect(document.getElementById("changes-btn")?.getAttribute("data-w2k-control")).toBe("none");
  expect(document.getElementById("composer-root")?.getAttribute("data-w2k-toolbar")).toBe("composer");
  expect(document.getElementById("composer-plugin")?.getAttribute("data-w2k-control")).toBe("none");
  expect(document.getElementById("create-ws")?.getAttribute("data-w2k-primary-action")).toBe("true");
  expect(document.getElementById("create-ws")?.getAttribute("data-w2k-control")).toBe("none");
  expect(document.getElementById("err-badge")?.getAttribute("data-w2k-control")).toBe("none");
  expect(document.getElementById("menu-opt")?.getAttribute("data-w2k-control")).toBe("none");

  // Reused composer button toggling aria-label between Voice and Send updates data-w2k-primary-action live.
  const actionBtn = document.getElementById("action-btn")!;
  expect(actionBtn.getAttribute("data-w2k-primary-action")).toBeNull();
  actionBtn.setAttribute("aria-label", "Send message");
  await settle();
  expect(actionBtn.getAttribute("data-w2k-primary-action")).toBe("true");
  actionBtn.setAttribute("aria-label", "Enable Voice mode");
  await settle();
  expect(actionBtn.getAttribute("data-w2k-primary-action")).toBeNull();
});

test("marks segmented controls, clears stale push on dynamically added 2nd sibling, and skips listboxes", async () => {
  selectTheme("light");
  add(
    '<div id="seg-wrap">' +
      '<button id="seg-1" aria-selected="true" style="border: 1px solid rgb(128, 128, 128)">Default</button>' +
      "</div>",
  );
  add(
    '<div role="listbox" id="lb">' +
      '<button id="opt-1" role="option" aria-selected="true">A</button>' +
      '<button id="opt-2" role="option" aria-selected="false">B</button>' +
      "</div>",
  );
  await settle();
  // Mounted alone first -> push button, not segmented.
  expect(document.getElementById("seg-wrap")?.getAttribute("data-w2k-segmented")).toBeNull();
  expect(document.getElementById("seg-1")?.getAttribute("data-w2k-control")).toBe("push");
  expect(document.getElementById("lb")?.getAttribute("data-w2k-segmented")).toBeNull();

  // Adding a 2nd aria-selected sibling promotes both to segments and clears #seg-1's stale push marker.
  document
    .getElementById("seg-wrap")
    ?.insertAdjacentHTML(
      "beforeend",
      '<button id="seg-2" aria-selected="false" style="border: 1px solid rgb(128, 128, 128)">Wide</button>',
    );
  await settle();
  expect(document.getElementById("seg-wrap")?.getAttribute("data-w2k-segmented")).toBe("true");
  expect(document.getElementById("seg-1")?.getAttribute("data-w2k-segment")).toBe("true");
  expect(document.getElementById("seg-2")?.getAttribute("data-w2k-segment")).toBe("true");
  expect(document.getElementById("seg-1")?.getAttribute("data-w2k-control")).toBe("none");
  expect(document.getElementById("seg-2")?.getAttribute("data-w2k-control")).toBe("none");
});

test("frames visible opaque dialog panels, skips translucent/hidden backdrops and HUDs, and rescans reused portals", async () => {
  selectTheme("light");
  add(
    '<div id="dialog">' +
      '<div id="rgba-backdrop" style="background-color: rgba(0, 0, 0, 0.5)"></div>' +
      '<div id="opacity-backdrop" style="background-color: rgb(0, 0, 0); opacity: 0.5"></div>' +
      '<div id="hidden-node" style="background-color: rgb(212, 208, 200); display: none"></div>' +
      '<div id="panel" style="background-color: rgb(212, 208, 200)"></div>' +
      "</div>",
  );
  add(
    '<div role="dialog" id="cc-dialog">' +
      '<div data-testid="command-center-panel" id="cc-panel" style="background-color: rgb(212, 208, 200)"></div>' +
      "</div>",
  );
  add(
    '<div role="dialog" data-testid="workspace-switcher-hud" id="hud-self" style="background-color: rgb(212, 208, 200)">' +
      '<div id="hud-inner" style="background-color: rgb(212, 208, 200)"></div>' +
      "</div>",
  );
  add('<div role="dialog" id="late-dialog"><div id="wrapper"></div></div>');
  await settle();

  // Trigger post-mount role="dialog".
  document.getElementById("dialog")?.setAttribute("role", "dialog");
  await settle();
  expect(document.getElementById("rgba-backdrop")?.hasAttribute("data-w2k-dialog-panel")).toBe(false);
  expect(document.getElementById("opacity-backdrop")?.hasAttribute("data-w2k-dialog-panel")).toBe(false);
  expect(document.getElementById("hidden-node")?.hasAttribute("data-w2k-dialog-panel")).toBe(false);
  expect(document.getElementById("panel")?.hasAttribute("data-w2k-dialog-panel")).toBe(true);

  // Wrapped and self-matching HUD dialogs are not double-framed.
  expect(document.getElementById("cc-dialog")?.hasAttribute("data-w2k-dialog-scanned")).toBe(true);
  expect(document.getElementById("cc-panel")?.hasAttribute("data-w2k-dialog-panel")).toBe(false);
  expect(document.getElementById("hud-self")?.hasAttribute("data-w2k-dialog-scanned")).toBe(true);
  expect(document.getElementById("hud-inner")?.hasAttribute("data-w2k-dialog-panel")).toBe(false);

  // Transparent dialog retries when opaque panel arrives later.
  expect(document.getElementById("late-dialog")?.hasAttribute("data-w2k-dialog-scanned")).toBe(false);
  document
    .getElementById("wrapper")
    ?.insertAdjacentHTML("beforeend", '<div id="late-panel" style="background-color: rgb(212, 208, 200)"></div>');
  await settle();
  expect(document.getElementById("late-panel")?.hasAttribute("data-w2k-dialog-panel")).toBe(true);

  // Reused portal rescans when its old panel is replaced by a new panel.
  document.getElementById("late-panel")?.remove();
  document
    .getElementById("wrapper")
    ?.insertAdjacentHTML("beforeend", '<div id="reused-panel" style="background-color: rgb(212, 208, 200)"></div>');
  await settle();
  expect(document.getElementById("reused-panel")?.hasAttribute("data-w2k-dialog-panel")).toBe(true);
});

test("tracks selected rows in settings sidebar and command center via highlight RGB and ARIA in light and dark schemes", async () => {
  selectTheme("light");
  add(
    '<div data-testid="settings-sidebar">' +
      '<button id="sec-a" style="background-color: rgb(10, 36, 106)">Appearance</button>' +
      '<button id="sec-b" style="background-color: rgb(255, 255, 255)">General</button>' +
      "</div>",
  );
  add(
    '<div data-testid="command-center-panel">' +
      '<div id="cmd-a" role="button" aria-selected="true">Open</div>' +
      '<div id="cmd-b" role="button" aria-selected="false">Close</div>' +
      "</div>",
  );
  await settle();
  expect(document.getElementById("sec-a")?.getAttribute("data-w2k-selected")).toBe("true");
  expect(document.getElementById("sec-b")?.getAttribute("data-w2k-selected")).toBeNull();
  expect(document.getElementById("cmd-a")?.getAttribute("data-w2k-selected")).toBe("true");
  expect(document.getElementById("cmd-b")?.getAttribute("data-w2k-selected")).toBeNull();

  // Live selection swap without adding nodes (exercises selectionObserver).
  document.getElementById("sec-a")?.setAttribute("style", "background-color: rgb(255, 255, 255)");
  document.getElementById("sec-b")?.setAttribute("style", "background-color: rgb(10, 36, 106)");
  document.getElementById("cmd-a")?.setAttribute("aria-selected", "false");
  document.getElementById("cmd-b")?.setAttribute("aria-selected", "true");
  await settle();
  expect(document.getElementById("sec-a")?.getAttribute("data-w2k-selected")).toBeNull();
  expect(document.getElementById("sec-b")?.getAttribute("data-w2k-selected")).toBe("true");
  expect(document.getElementById("cmd-a")?.getAttribute("data-w2k-selected")).toBeNull();
  expect(document.getElementById("cmd-b")?.getAttribute("data-w2k-selected")).toBe("true");

  // Dark scheme tracks dark Highlight rgb(28, 79, 124) after settle (exercises selectionObserver in dark mode).
  selectTheme("dark");
  await settle();
  document.getElementById("sec-a")?.setAttribute("style", "background-color: rgb(28, 79, 124)");
  document.getElementById("sec-b")?.setAttribute("style", "background-color: rgb(27, 30, 34)");
  await settle();
  expect(document.getElementById("sec-a")?.getAttribute("data-w2k-selected")).toBe("true");
  expect(document.getElementById("sec-b")?.getAttribute("data-w2k-selected")).toBeNull();

  selectTheme(false);
  await settle();
  expect(document.getElementById("sec-a")?.getAttribute("data-w2k-selected")).toBeNull();
});

test("tracks sidebar focus across footer, incremental headers, non-Node targets, and header title/menu-offset", async () => {
  selectTheme("light");
  add(
    '<div data-testid="wide-shell" id="shell">' +
      '<div id="sb-win">' +
      '<div data-testid="agent-list-panel"><button id="sb-btn">WS</button></div>' +
      '<div data-testid="sidebar-footer"><button id="footer-btn">Settings</button></div>' +
      "</div>" +
      '<div id="main-wrapper" data-w2k-transparent="true">' +
      '<div data-testid="workspace-deck-entry-1" id="deck-1">' +
      '<div id="inner-wrap"><div data-testid="new-workspace-header" id="nw-hdr"><button data-testid="menu-button">M</button></div></div>' +
      "</div>" +
      "</div>" +
      "</div>",
  );
  await settle();

  const sbWin = document.getElementById("sb-win")!;
  const nwHdr = document.getElementById("nw-hdr")!;
  expect(sbWin.getAttribute("data-w2k-win")).toBe("sidebar");
  expect(document.getElementById("deck-1")?.getAttribute("data-w2k-win")).toBe("main");
  // No double-nested window frame on inner wrapper inside workspace-deck-entry-*.
  expect(document.getElementById("inner-wrap")?.getAttribute("data-w2k-win")).toBeNull();
  expect(nwHdr.getAttribute("data-w2k-header")).toBe("true");
  expect(nwHdr.getAttribute("data-w2k-title")).toBe("New workspace");
  expect(nwHdr.getAttribute("data-w2k-menu-offset")).toBe("true");

  // Non-Node EventTarget must not throw.
  expect(() => document.dispatchEvent(new window.FocusEvent("focusin", { bubbles: true }))).not.toThrow();

  // Focusing sidebar footer marks sidebar & headers as sidebar-focused.
  document.getElementById("footer-btn")?.dispatchEvent(new window.FocusEvent("focusin", { bubbles: true }));
  expect(sbWin.getAttribute("data-w2k-sidebar-focus")).toBe("true");
  expect(nwHdr.getAttribute("data-w2k-sidebar-focus")).toBe("true");

  // Incrementally mounting a new header while sidebar has focus also receives data-w2k-sidebar-focus.
  document
    .getElementById("shell")
    ?.insertAdjacentHTML(
      "beforeend",
      '<div id="late-main"><div data-testid="composer-dock-header" id="late-hdr"><button id="main-btn">Act</button></div></div>',
    );
  await settle();
  const lateHdr = document.getElementById("late-hdr")!;
  expect(lateHdr.getAttribute("data-w2k-sidebar-focus")).toBe("true");
  expect(lateHdr.getAttribute("data-w2k-title")).toBe("Paseo");

  // Live title insertion clears fallback data-w2k-title via batched flush.
  lateHdr.insertAdjacentHTML("beforeend", '<div data-testid="workspace-header-title">Main</div>');
  await settle();
  expect(lateHdr.getAttribute("data-w2k-title")).toBeNull();

  // Focusing main clears sidebar focus everywhere.
  document.getElementById("main-btn")?.dispatchEvent(new window.FocusEvent("focusin", { bubbles: true }));
  expect(sbWin.getAttribute("data-w2k-sidebar-focus")).toBeNull();
  expect(nwHdr.getAttribute("data-w2k-sidebar-focus")).toBeNull();
  expect(lateHdr.getAttribute("data-w2k-sidebar-focus")).toBeNull();
});

test("handles fractional DPI groupboxes, FormTextInput vs groupbox ordering, combobox exclusions, dynamic keycaps, and wrapped spans", async () => {
  selectTheme("light");
  add(
    '<div data-testid="settings-detail-pane">' +
      '<div id="settings-card" style="background-color: rgb(255, 255, 255); border-top: 0.8px solid rgb(128, 128, 128); overflow: hidden">' +
      '<div data-testid="shortcut-row-cmd">' +
      '<div id="kbd-badge"><div></div><div dir="auto">Ctrl+K</div></div>' +
      "</div>" +
      '<div id="field-frame" tabindex="-1" style="background-color: rgb(255, 255, 255); border-top: 1px solid rgb(128, 128, 128); overflow: hidden">' +
      '<div style="display: contents"><input id="field-input" type="text" /></div>' +
      "</div>" +
      '<div id="checkbox-frame" tabindex="-1"><input id="cb-input" type="checkbox" /></div>' +
      "</div>" +
      "</div>",
  );
  add(
    '<div data-testid="combobox-desktop-container" id="cb-popup"><input id="cb-search" type="text" /><div role="listbox"></div></div>',
  );
  add('<div data-testid="schedules-table"><div id="sched-box"><div>Row 1</div><div>Row 2</div></div></div>');
  add(
    '<div data-testid="command-center-panel" id="cc-panel">' +
      '<div role="menuitem" id="mi-row"><div></div><div dir="auto">Label</div></div>' +
      '<div id="status-row"><div></div><div dir="auto">Online</div></div>' +
      "</div>",
  );
  add('<div id="compact-row"><div><button data-testid="menu-button" id="compact-menu">M</button></div></div>');
  add(
    '<div data-testid="wide-shell"><div id="wide-row"><div><button data-testid="menu-button" id="wide-menu">M</button></div></div></div>',
  );
  await settle();

  expect(document.getElementById("settings-card")?.getAttribute("data-w2k-group")).toBe("true");
  expect(document.getElementById("field-frame")?.getAttribute("data-w2k-group")).toBeNull();
  expect(document.getElementById("field-frame")?.getAttribute("data-w2k-field")).toBe("true");
  expect(document.getElementById("checkbox-frame")?.getAttribute("data-w2k-field")).toBeNull();
  expect(document.getElementById("cb-popup")?.getAttribute("data-w2k-field")).toBeNull();
  expect(document.getElementById("sched-box")?.getAttribute("data-w2k-group")).toBe("true");
  expect(document.getElementById("kbd-badge")?.getAttribute("data-w2k-kbd")).toBe("true");
  // Menuitem checkmark slot and static status dot must NOT be hidden with data-w2k-kbd.
  expect(document.getElementById("mi-row")?.getAttribute("data-w2k-kbd")).toBeNull();
  expect(document.getElementById("status-row")?.getAttribute("data-w2k-kbd")).toBeNull();
  expect(document.getElementById("compact-row")?.getAttribute("data-w2k-compact-header")).toBe("true");
  expect(document.getElementById("compact-row")?.getAttribute("data-w2k-header")).toBe("true");
  expect(document.getElementById("wide-row")?.getAttribute("data-w2k-compact-header")).toBeNull();

  // Dynamic Command Center shortcut badge (with absolute backdrop) and button inside non-empty <span> are both marked.
  document
    .getElementById("cc-panel")
    ?.insertAdjacentHTML(
      "beforeend",
      '<div><div id="dyn-kbd"><div style="position: absolute"></div><div dir="auto">Ctrl+P</div></div></div>',
    );
  add('<span><button id="span-wrapped" style="border: 1px solid rgb(128, 128, 128)">Wrapped</button></span>');
  await settle();
  expect(document.getElementById("dyn-kbd")?.getAttribute("data-w2k-kbd")).toBe("true");
  expect(document.getElementById("span-wrapped")?.getAttribute("data-w2k-control")).toBe("push");
});

test("maintains single read-then-write batching per flush even on header child mutations", async () => {
  selectTheme("light");
  add(
    '<div data-testid="wide-shell"><div id="hdr-wrap"><div data-testid="composer-dock-header" id="hdr"></div></div></div>',
  );
  await settle();

  let sawWrite = false;
  let readAfterWrite = false;
  const g = globalThis as Record<string, unknown>;
  const origGetComputedStyle = g.getComputedStyle as typeof window.getComputedStyle;
  const origSetAttribute = window.Element.prototype.setAttribute;

  g.getComputedStyle = (el: Parameters<typeof window.getComputedStyle>[0]) => {
    if (sawWrite) readAfterWrite = true;
    return origGetComputedStyle(el);
  };
  window.Element.prototype.setAttribute = function (name: string, value: string) {
    if (name.startsWith("data-w2k-")) sawWrite = true;
    return origSetAttribute.call(this, name, value);
  };

  try {
    // Mutate header children + add a bordered button in the same tick; no writes should happen before reads.
    document.getElementById("hdr")?.insertAdjacentHTML("beforeend", '<button data-testid="menu-button">M</button>');
    add('<button id="batched-btn" style="border: 1px solid rgb(128, 128, 128)">Batch</button>');
    await settle();
  } finally {
    g.getComputedStyle = origGetComputedStyle;
    window.Element.prototype.setAttribute = origSetAttribute;
  }

  expect(sawWrite).toBe(true);
  expect(readAfterWrite).toBe(false);
  expect(document.getElementById("hdr")?.getAttribute("data-w2k-menu-offset")).toBe("true");
  expect(document.getElementById("batched-btn")?.getAttribute("data-w2k-control")).toBe("push");
});

test("refcounts overlapping multi-host installs and tears down completely and idempotently on final cleanup", async () => {
  selectTheme("dark");
  add('<button id="active-btn" style="border: 1px solid rgb(128, 128, 128)">Save</button>');
  await settle();
  expect(styleSheets().length).toBe(1);
  expect(document.body.classList.contains("win2k-dark")).toBe(true);
  expect(document.documentElement.classList.contains("win2k-dark")).toBe(true);
  expect(document.getElementById("active-btn")?.getAttribute("data-w2k-control")).toBe("push");

  // Second overlapping install shares the single stylesheet and controller.
  const secondCleanup = contribute({
    addTheme() {
      return () => {};
    },
  });
  await settle();
  expect(styleSheets().length).toBe(1);

  // Disposing first host leaves surviving host's stylesheet and markers intact.
  await cleanup();
  expect(styleSheets().length).toBe(1);
  expect(document.body.getAttribute("data-theme")).toBe("win2k");
  expect(document.body.classList.contains("win2k-dark")).toBe(true);
  expect(document.getElementById("active-btn")?.getAttribute("data-w2k-control")).toBe("push");

  // Disposing final host removes stylesheet, theme classes, all markers, and stops observers.
  await secondCleanup();
  await secondCleanup(); // idempotent second call
  expect(styleSheets().length).toBe(0);
  expect(document.body.getAttribute("data-theme")).toBeNull();
  expect(document.body.classList.contains("win2k-dark")).toBe(false);
  expect(document.documentElement.classList.contains("win2k-dark")).toBe(false);
  expect(document.getElementById("active-btn")?.getAttribute("data-w2k-control")).toBeNull();

  add('<button id="late" style="border: 1px solid rgb(128, 128, 128)">Late</button>');
  await settle();
  expect(document.getElementById("late")?.getAttribute("data-w2k-control")).toBeNull();
});
