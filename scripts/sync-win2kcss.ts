/**
 * Extracts only the tokens, cursors, selection, scrollbars, and dark scheme from the built
 * win2kcss bundle into client/win2kcss.ts, and simplifies theme-scoped selectors because
 * client/web.ts only mounts the stylesheet while a Windows 2000 palette is active.
 * This removes ~58 KB of unused .win2k-* component rules, every :has() selector, and every
 * [class*=win2k-] substring matcher so Chromium style recalculation stays fast.
 */
import path from "node:path";

const pluginRoot = path.resolve(import.meta.dir, "..");
const win2kRoot = path.resolve(process.env.WIN2KCSS_DIR ?? path.resolve(pluginRoot, "../win2kcss"));

function extractRule(css: string, marker: string, startNeedle: string): string {
  const markerIdx = css.indexOf(marker);
  if (markerIdx === -1) throw new Error(`Missing marker in win2kcss: ${marker}`);
  const start = css.lastIndexOf(startNeedle, markerIdx);
  if (start === -1) throw new Error(`Missing rule start "${startNeedle}" before ${marker}`);
  let depth = 0;
  let end = -1;
  for (let i = start; i < css.length; i += 1) {
    const ch = css[i];
    if (ch === "{") depth += 1;
    else if (ch === "}") {
      depth -= 1;
      if (depth === 0) {
        end = i + 1;
        break;
      }
    }
  }
  if (end === -1) throw new Error(`Unclosed CSS block for ${marker}`);
  return css.slice(start, end);
}

const stripBanner = (css: string) => css.replace(/^\/\*![\s\S]*?\*\/\s*/, "").trim();

const pkg = (await Bun.file(path.join(win2kRoot, "package.json")).json()) as { version: string };
const tokens = stripBanner(await Bun.file(path.join(win2kRoot, "dist/css/tokens.min.css")).text());
const rawCursors = stripBanner(await Bun.file(path.join(win2kRoot, "dist/css/cursors.min.css")).text());
const core = stripBanner(await Bun.file(path.join(win2kRoot, "dist/css/core.min.css")).text());
const controls = stripBanner(await Bun.file(path.join(win2kRoot, "dist/css/controls.min.css")).text());
const rawDark = (await Bun.file(path.join(win2kRoot, "dist/css/dark.min.css")).text()).trim();

const selectTokens = extractRule(core, "--win2k-select:", ":where(:root");
const tabAndProgressTokens = extractRule(controls, "--win2k-tab:", ":where(:root");

// Simplify selection, scrollbar, cursor, and dark-mode selectors since the <style> element
// is only attached to document.head while a Windows 2000 theme is selected.
const rawSelection = extractRule(core, "::selection{", ":is(.win2k");
const selectionRule = rawSelection.replace(
  ":is(.win2k,[data-theme=win2k]) ::selection,[class*=win2k-]::selection",
  "::selection",
);

const rawFirefoxScrollbar = extractRule(core, "scrollbar-color:var(--sys-face)", "@supports not selector");
const firefoxScrollbar = rawFirefoxScrollbar.replace(".win2k,[data-theme=win2k],[class*=win2k-]", ":root");

// Flatten the WebKit scrollbar rules from `:is(.win2k,...){&::-webkit-scrollbar...}` into
// direct pseudo-element selectors so Chromium renders real 16px Win2K scrollbars without
// running a 5-branch universal/substring selector on every DOM node.
const webkitScrollStart = core.indexOf("@supports selector(::-webkit-scrollbar)");
const webkitScrollEnd = core.indexOf("@supports not selector(::-webkit-scrollbar)");
if (webkitScrollStart === -1 || webkitScrollEnd === -1) {
  throw new Error("Missing scrollbar rules in win2kcss core.min.css");
}
const rawWebkitScrollbars = core.slice(webkitScrollStart, webkitScrollEnd);
const scopeSel = ":is(.win2k,.win2k *,[data-theme=win2k],[data-theme=win2k] *,[class*=win2k-])";
const scrollbarReset = `${scopeSel}{scrollbar-width:auto;scrollbar-color:auto}`;
if (!rawWebkitScrollbars.includes(scrollbarReset)) {
  throw new Error("Unexpected scrollbar reset selector in win2kcss core.min.css");
}
const nestedPrefix = `${scopeSel}{`;
const nestedStart = rawWebkitScrollbars.indexOf(
  nestedPrefix,
  rawWebkitScrollbars.indexOf(scrollbarReset) + scrollbarReset.length,
);
if (nestedStart === -1) {
  throw new Error("Unexpected nested scrollbar block in win2kcss core.min.css");
}
const nestedBlock = extractRule(rawWebkitScrollbars, "&::-webkit-scrollbar{", nestedPrefix);
const flattenedNested = nestedBlock
  .slice(nestedPrefix.length, -1)
  .replaceAll("&::-webkit-scrollbar", "::-webkit-scrollbar");
const webkitScrollbars = `@media (forced-colors:none){${rawWebkitScrollbars
  .replace(scrollbarReset, "*{scrollbar-width:auto!important;scrollbar-color:auto!important}")
  .replace(nestedBlock, flattenedNested)}`;

const cursors = rawCursors
  .replace(".win2k,[data-theme=win2k]{cursor:var(--win2k-cursor-arrow)}", "body{cursor:var(--win2k-cursor-arrow)}")
  .replace(":is(.win2k,[data-theme=win2k]) :any-link{", ":any-link{")
  .replace(":is(.win2k,[data-theme=win2k]) [aria-busy=true]{", "[aria-busy=true]{");

// Strip the unused `.win2k-dark [class*=win2k-]:is(...:has(>:disabled))` rule from dark.min.css.
const dark = rawDark.replace(/\.win2k-dark \[class\*=win2k-\][^{]*\{[^}]*\}/g, "");

const banner = `/*! win2kcss ${pkg.version} | MIT | https://github.com/maci0/win2kcss */\n`;
const base = `${banner}${tokens}${selectTokens}${tabAndProgressTokens}${selectionRule}${webkitScrollbars}${firefoxScrollbar}${cursors}`;

for (const [label, css] of [
  ["base", base],
  ["dark", dark],
] as const) {
  if (css.includes(":has(")) {
    throw new Error(`Extracted win2kcss ${label} unexpectedly contains :has() selector`);
  }
  if (css.includes("[class*=")) {
    throw new Error(`Extracted win2kcss ${label} unexpectedly contains [class*=] selector`);
  }
}

const output = `// Generated by scripts/sync-win2kcss.ts from win2kcss ${pkg.version}. Do not edit by hand.
export const WIN2KCSS_VERSION = ${JSON.stringify(pkg.version)};
export const WIN2KCSS_BASE = ${JSON.stringify(base)};
export const WIN2KCSS_DARK = ${JSON.stringify(dark)};
`;

await Bun.write(path.join(pluginRoot, "client/win2kcss.ts"), output);
console.log(`Synced win2kcss ${pkg.version} (base ${base.length} B, dark ${dark.length} B) -> client/win2kcss.ts`);
