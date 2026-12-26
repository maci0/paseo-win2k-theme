import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { Window } from "happy-dom";

const window = new Window();
const { document } = window;
Object.assign(globalThis, {
  document,
  getComputedStyle: window.getComputedStyle.bind(window),
  requestAnimationFrame: window.requestAnimationFrame.bind(window),
  cancelAnimationFrame: window.cancelAnimationFrame.bind(window),
  MutationObserver: window.MutationObserver,
});
mock.module("react-native", () => ({ Platform: { OS: "web" } }));
const { default: contribute } = await import("../index.client");

// Marking runs on the animation frame after a DOM change; a few frames cover it.
const FRAMES_TO_SETTLE = 3;
async function settle(): Promise<void> {
  for (let frame = 0; frame < FRAMES_TO_SETTLE; frame += 1) {
    await new Promise<void>((resolve) => window.requestAnimationFrame(() => resolve()));
  }
}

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

const themes: unknown[] = [];
let cleanup: () => void | Promise<void>;

beforeAll(() => {
  cleanup = contribute({
    addTheme(theme) {
      themes.push(theme);
      return () => {};
    },
  });
});

afterAll(() => window.happyDOM.close());

test("registers both Windows 2000 light and dark palettes with Paseo 0.22 surface slots", () => {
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
        ring: "#808080",
        sidebar: "#ffffff",
        sidebarHover: "#d4d0c8",
        sidebarSelected: "#a6caf0",
        surface3: "#d4d0c8",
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
        ring: "#707478",
        sidebar: "#1b1e22",
        sidebarHover: "#33383e",
        sidebarSelected: "#1c4f7c",
        surface3: "#33383e",
        surface4: "#50585f",
      },
    },
  ]);
});

// Its :has() rules make Chrome restyle the whole page on sidebar focus, so it is absent under other themes.
test("adds no stylesheet, data-theme, or win2k-dark while another theme is selected", async () => {
  await settle();
  expect(styleSheets()).toEqual([]);
  expect(document.body.getAttribute("data-theme")).toBeNull();
  expect(document.body.classList.contains("win2k-dark")).toBe(false);
});

test("loads win2kcss and toggles data-theme and win2k-dark across light, dark, and other themes", async () => {
  selectTheme("light");
  await settle();
  const css = styleSheets().join("");
  expect(css).toContain("--win2k-frame");
  expect(css).toContain("--win2k-titlebar");
  expect(css).toContain("--win2k-ititlebar");
  expect(css).toContain("--win2k-select");
  expect(css).toContain("--win2k-select-focus");
  expect(css).toContain("--win2k-select-disabled");
  expect(css).toContain("--win2k-tab");
  expect(css).toContain("--win2k-progress");
  expect(css).toContain("--sys-face:#d4d0c8");
  expect(css).toContain(".win2k-dark");
  expect(css).toContain("style(--colors-surface0: #d4d0c8)");
  expect(css).toContain("style(--colors-surface0: #33383e)");
  expect(document.body.getAttribute("data-theme")).toBe("win2k");
  expect(document.body.classList.contains("win2k-dark")).toBe(false);

  selectTheme("dark");
  await settle();
  expect(styleSheets().length).toBe(1);
  expect(document.body.getAttribute("data-theme")).toBe("win2k");
  expect(document.body.classList.contains("win2k-dark")).toBe(true);

  selectTheme(false);
  await settle();
  expect(styleSheets()).toEqual([]);
  expect(document.body.getAttribute("data-theme")).toBeNull();
  expect(document.body.classList.contains("win2k-dark")).toBe(false);
});

test("marks nothing while another theme is active", async () => {
  add('<button id="idle" style="border: 1px solid rgb(128, 128, 128)">Idle</button>');
  await settle();
  expect(document.getElementById("idle")?.getAttribute("data-w2k-push")).toBeNull();
});

test("marks bordered buttons and menu triggers as push buttons once the theme is active", async () => {
  selectTheme("light");
  add('<button id="push" style="border: 1px solid rgb(128, 128, 128)">OK</button>');
  add('<button id="row" style="border: 0">Row</button>');
  add('<div id="dropdown" aria-haspopup="menu" style="border: 1px solid rgb(128, 128, 128)">One</div>');
  add('<div id="expanded-dropdown" aria-expanded="false" style="border: 1px solid rgb(128, 128, 128)">Two</div>');
  add('<div id="icon-menu" aria-haspopup="menu" style="border: 0">...</div>');
  await settle();
  expect(document.getElementById("push")?.getAttribute("data-w2k-push")).toBe("true");
  expect(document.getElementById("row")?.getAttribute("data-w2k-push")).toBe("false");
  expect(document.getElementById("dropdown")?.getAttribute("data-w2k-push")).toBe("true");
  expect(document.getElementById("expanded-dropdown")?.getAttribute("data-w2k-push")).toBe("true");
  expect(document.getElementById("icon-menu")?.getAttribute("data-w2k-push")).toBe("false");
});

test("frames the first opaque panel of a dialog whose role is set after mount", async () => {
  add(
    '<div id="dialog"><div style="background-color: rgba(0, 0, 0, 0.5)"></div>' +
      '<div id="panel" style="background-color: rgb(212, 208, 200)"></div></div>',
  );
  await settle();
  document.getElementById("dialog")?.setAttribute("role", "dialog");
  await settle();
  expect(document.getElementById("panel")?.hasAttribute("data-w2k-dialog-panel")).toBe(true);
});

test("skips double-marking dialog wrappers around command center and workspace switcher", async () => {
  add(
    '<div role="dialog" id="cc-dialog">' +
      '<div data-testid="command-center-panel" id="cc-panel" style="background-color: rgb(212, 208, 200)"></div>' +
      "</div>",
  );
  await settle();
  expect(document.getElementById("cc-dialog")?.hasAttribute("data-w2k-dialog-scanned")).toBe(true);
  expect(document.getElementById("cc-panel")?.hasAttribute("data-w2k-dialog-panel")).toBe(false);
});

test("retries a transparent dialog when its opaque panel arrives later", async () => {
  add('<div role="dialog" id="late-dialog"><div id="wrapper"></div></div>');
  await settle();
  const dialog = document.getElementById("late-dialog");
  expect(dialog?.hasAttribute("data-w2k-dialog-scanned")).toBe(false);
  document
    .getElementById("wrapper")
    ?.insertAdjacentHTML("beforeend", '<div id="late-panel" style="background-color: rgb(212, 208, 200)"></div>');
  await settle();
  expect(document.getElementById("late-panel")?.hasAttribute("data-w2k-dialog-panel")).toBe(true);
});

test("tracks highlight-colored rows inside settings sidebar and command center in light and dark schemes", async () => {
  add(
    '<div data-testid="settings-sidebar">' +
      '<button id="sec-a" style="background-color: rgb(10, 36, 106)">Appearance</button>' +
      '<button id="sec-b" style="background-color: rgb(255, 255, 255)">General</button>' +
      "</div>",
  );
  await settle();
  expect(document.getElementById("sec-a")?.getAttribute("data-w2k-selected")).toBe("true");
  expect(document.getElementById("sec-b")?.getAttribute("data-w2k-selected")).toBeNull();

  // Switching selection swaps styles without adding nodes.
  document.getElementById("sec-a")?.setAttribute("style", "background-color: rgb(255, 255, 255)");
  document.getElementById("sec-b")?.setAttribute("style", "background-color: rgb(10, 36, 106)");
  await settle();
  expect(document.getElementById("sec-a")?.getAttribute("data-w2k-selected")).toBeNull();
  expect(document.getElementById("sec-b")?.getAttribute("data-w2k-selected")).toBe("true");

  // Dark scheme tracks dark Highlight blue rgb(28, 79, 124).
  selectTheme("dark");
  document.getElementById("sec-a")?.setAttribute("style", "background-color: rgb(28, 79, 124)");
  document.getElementById("sec-b")?.setAttribute("style", "background-color: rgb(27, 30, 34)");
  await settle();
  expect(document.getElementById("sec-a")?.getAttribute("data-w2k-selected")).toBe("true");
  expect(document.getElementById("sec-b")?.getAttribute("data-w2k-selected")).toBeNull();

  // Switching to another theme clears stale selection markers.
  selectTheme(false);
  await settle();
  expect(document.getElementById("sec-a")?.getAttribute("data-w2k-selected")).toBeNull();
  selectTheme("dark");
  await settle();
  expect(document.getElementById("sec-a")?.getAttribute("data-w2k-selected")).toBe("true");
});

test("cleanup removes the stylesheet, clears data-theme and win2k-dark, and stops marking", async () => {
  await cleanup();
  expect(document.head.querySelectorAll("style").length).toBe(0);
  expect(document.body.getAttribute("data-theme")).toBeNull();
  expect(document.body.classList.contains("win2k-dark")).toBe(false);
  add('<button id="late" style="border: 1px solid rgb(128, 128, 128)">Late</button>');
  await settle();
  expect(document.getElementById("late")?.getAttribute("data-w2k-push")).toBeNull();
});
