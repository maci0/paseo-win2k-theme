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

function skipStringOrComment(css: string, i: number): number {
  const ch = css[i];
  if (ch === '"' || ch === "'") {
    for (let j = i + 1; j < css.length; j += 1) {
      if (css[j] === "\\") {
        j += 1;
        continue;
      }
      if (css[j] === ch) return j;
    }
    throw new Error(`Unterminated string starting at offset ${i}`);
  }
  if (ch === "/" && css[i + 1] === "*") {
    const close = css.indexOf("*/", i + 2);
    if (close === -1) throw new Error(`Unterminated comment starting at offset ${i}`);
    return close + 1;
  }
  return i;
}

function findBlockEnd(css: string, openBraceIdx: number, label: string): number {
  let depth = 0;
  for (let i = openBraceIdx; i < css.length; i += 1) {
    const skipped = skipStringOrComment(css, i);
    if (skipped !== i) {
      i = skipped;
      continue;
    }
    const ch = css[i];
    if (ch === "{") depth += 1;
    else if (ch === "}") {
      depth -= 1;
      if (depth < 0) throw new Error(`Negative brace depth while scanning ${label}`);
      if (depth === 0) return i + 1;
    }
  }
  throw new Error(`Unclosed CSS block for ${label}`);
}

function extractRule(css: string, marker: string, startNeedle: string): string {
  const markerIdx = css.indexOf(marker);
  if (markerIdx === -1) throw new Error(`Missing marker in win2kcss: ${marker}`);
  const start = css.lastIndexOf(startNeedle, markerIdx);
  if (start === -1) throw new Error(`Missing rule start "${startNeedle}" before ${marker}`);
  const openBrace = css.indexOf("{", start);
  if (openBrace === -1) {
    throw new Error(`Missing opening brace for "${startNeedle}" before ${marker}`);
  }
  const end = findBlockEnd(css, openBrace, marker);
  if (end <= markerIdx) {
    throw new Error(`Extracted rule for "${startNeedle}" ended before marker "${marker}"`);
  }
  return css.slice(start, end);
}

function replaceAllExact(css: string, needle: string, replacement: string, label: string): string {
  if (!css.includes(needle)) {
    throw new Error(`Expected selector/snippet not found during ${label}: ${needle}`);
  }
  return css.replaceAll(needle, replacement);
}

function stripRuleByPrefix(css: string, prefix: string): string {
  let out = css;
  let idx = out.indexOf(prefix);
  while (idx !== -1) {
    const openBrace = out.indexOf("{", idx);
    if (openBrace === -1) throw new Error(`Missing opening brace while stripping "${prefix}"`);
    const end = findBlockEnd(out, openBrace, prefix);
    out = out.slice(0, idx) + out.slice(end);
    idx = out.indexOf(prefix);
  }
  return out;
}

function assertBalancedCss(label: string, css: string): void {
  let braces = 0;
  let parens = 0;
  let brackets = 0;
  for (let i = 0; i < css.length; i += 1) {
    const skipped = skipStringOrComment(css, i);
    if (skipped !== i) {
      i = skipped;
      continue;
    }
    const ch = css[i];
    if (ch === "{") braces += 1;
    else if (ch === "}") braces -= 1;
    else if (ch === "(") parens += 1;
    else if (ch === ")") parens -= 1;
    else if (ch === "[") brackets += 1;
    else if (ch === "]") brackets -= 1;
    if (braces < 0 || parens < 0 || brackets < 0) {
      throw new Error(`Unbalanced delimiter in extracted win2kcss ${label} at offset ${i}`);
    }
  }
  if (braces !== 0 || parens !== 0 || brackets !== 0) {
    throw new Error(
      `Unclosed delimiters in extracted win2kcss ${label}: braces=${braces}, parens=${parens}, brackets=${brackets}`,
    );
  }
  if (css.includes(":has(")) {
    throw new Error(`Extracted win2kcss ${label} unexpectedly contains :has() selector`);
  }
  if (css.includes("[class*=")) {
    throw new Error(`Extracted win2kcss ${label} unexpectedly contains [class*=] selector`);
  }
  if (/:where\([^)]*,/.test(css)) {
    throw new Error(`Extracted win2kcss ${label} unexpectedly contains multi-argument :where() selector`);
  }
}

const stripBanner = (css: string) => css.replace(/^\/\*![\s\S]*?\*\/\s*/, "").trim();

const pkg = (await Bun.file(path.join(win2kRoot, "package.json")).json()) as { version?: unknown };
if (typeof pkg?.version !== "string" || pkg.version.length === 0) {
  throw new Error(`Invalid package.json version in ${win2kRoot}`);
}

const rawTokens = stripBanner(await Bun.file(path.join(win2kRoot, "dist/css/tokens.min.css")).text());
const rawCursors = stripBanner(await Bun.file(path.join(win2kRoot, "dist/css/cursors.min.css")).text());
const core = stripBanner(await Bun.file(path.join(win2kRoot, "dist/css/core.min.css")).text());
const controls = stripBanner(await Bun.file(path.join(win2kRoot, "dist/css/controls.min.css")).text());
const rawDark = (await Bun.file(path.join(win2kRoot, "dist/css/dark.min.css")).text()).trim();

// Simplify multi-argument :where(:root,...) selectors to single-selector :where(:root) so
// Blink never drops token blocks into universal_rules_ or duplicates custom properties on <body>.
// Strip unused .win2k-accessible and .win2k-accurate modifier blocks that Paseo never toggles.
let tokens = rawTokens;
tokens = stripRuleByPrefix(tokens, "@media (hover:none),(pointer:coarse){:where(.win2k-accessible){");
tokens = stripRuleByPrefix(tokens, "@media (pointer:coarse){:where(.win2k-accessible){");
tokens = stripRuleByPrefix(tokens, ":where(.win2k-accessible){");
tokens = stripRuleByPrefix(tokens, ":where(.win2k-accurate){");
tokens = replaceAllExact(
  tokens,
  ":where(:root,.win2k-accessible,.win2k-accurate){",
  ":where(:root){",
  "tokens forced-colors",
);
tokens = replaceAllExact(tokens, ":where(:root,.win2k,[data-theme=win2k]){", ":where(:root){", "tokens composites");

const selectTokens = replaceAllExact(
  extractRule(core, "--win2k-select:", ":where(:root"),
  ":where(:root,.win2k,[data-theme=win2k]){",
  ":where(:root){",
  "selectTokens",
);
const tabAndProgressTokens = replaceAllExact(
  extractRule(controls, "--win2k-tab:", ":where(:root"),
  ":where(:root,.win2k,[data-theme=win2k]){",
  ":where(:root){",
  "tabAndProgressTokens",
);
const walkKeyframes = extractRule(controls, "background-position-x:", "@keyframes win2k-walk{");

// Simplify selection, scrollbar, cursor, and dark-mode selectors since the <style> element
// is only attached to document.head while a Windows 2000 theme is selected.
const rawSelection = extractRule(core, "::selection{", ":is(.win2k");
const selectionRule = replaceAllExact(
  rawSelection,
  ":is(.win2k,[data-theme=win2k]) ::selection,[class*=win2k-]::selection",
  "::selection",
  "selectionRule",
);

const rawFirefoxScrollbar = extractRule(core, "scrollbar-color:var(--sys-", "@supports not selector");
// Target body[data-theme=win2k] so dark-mode scrollbars in Firefox resolve .win2k-dark tokens.
const firefoxScrollbar = replaceAllExact(
  rawFirefoxScrollbar,
  ".win2k,[data-theme=win2k],[class*=win2k-]",
  "body[data-theme=win2k]",
  "firefoxScrollbar",
);

// Extract the two WebKit scrollbar blocks individually with balanced braces and wrap them
// explicitly in `@media (forced-colors:none){...}` so brace balance never depends on core.min.css layout.
const scopeSel = ":is(.win2k,.win2k *,[data-theme=win2k],[data-theme=win2k] *,[class*=win2k-])";
const scrollbarReset = `${scopeSel}{scrollbar-width:auto;scrollbar-color:auto}`;
const rawScrollbarSupports = extractRule(core, scrollbarReset, "@supports selector(::-webkit-scrollbar){");
const scrollbarSupports = replaceAllExact(
  rawScrollbarSupports,
  scrollbarReset,
  "*{scrollbar-width:auto!important;scrollbar-color:auto!important}",
  "scrollbarReset",
);
const nestedPrefix = `${scopeSel}{`;
const nestedBlock = extractRule(core, "&::-webkit-scrollbar{", nestedPrefix);
const flattenedNested = nestedBlock
  .slice(nestedPrefix.length, -1)
  .replaceAll("&::-webkit-scrollbar", "::-webkit-scrollbar");
const webkitScrollbars = `@media (forced-colors:none){${scrollbarSupports}${flattenedNested}}`;

const cursorsSplit = ".win2k,[data-theme=win2k]{cursor:var(--win2k-cursor-arrow)}";
const cursorsRuleIdx = rawCursors.indexOf(cursorsSplit);
if (cursorsRuleIdx === -1) {
  throw new Error(`Expected cursor rules start not found in cursors.min.css: ${cursorsSplit}`);
}
const cursorTokens = rawCursors.slice(0, cursorsRuleIdx);
const rawCursorRules = rawCursors.slice(cursorsRuleIdx);
const simplifiedCursorRules = replaceAllExact(
  replaceAllExact(
    replaceAllExact(
      rawCursorRules,
      ".win2k,[data-theme=win2k]{cursor:var(--win2k-cursor-arrow)}",
      "body{cursor:var(--win2k-cursor-arrow)}",
      "cursors body",
    ),
    ":where(.win2k,[data-theme=win2k]) :where(:any-link){",
    ":any-link{",
    "cursors link",
  ),
  ":is(.win2k,[data-theme=win2k])[aria-busy=true],:is(.win2k,[data-theme=win2k])[aria-busy=true] *,:is(.win2k,[data-theme=win2k]) [aria-busy=true],:is(.win2k,[data-theme=win2k]) [aria-busy=true] *{",
  "[aria-busy=true]{",
  "cursors busy",
);
const cursors = `${cursorTokens}@media (forced-colors:none) and (prefers-contrast:no-preference){${simplifiedCursorRules}}`;

// Extract only the dark token block and color-scheme rule from dark.min.css so component-only
// rules (.win2k-titlebar-btn, .win2k-spin-*, [class*=win2k-], :has()) are never imported.
const darkTokens = extractRule(rawDark, "--sys-face:", ":where(.win2k-dark){");
const darkColorScheme = extractRule(rawDark, "color-scheme:dark", ".win2k-dark{");
const banner = `/*! win2kcss ${pkg.version} | MIT | https://github.com/maci0/win2kcss */\n`;
const dark = `${banner}@media (forced-colors:none){${darkTokens}${darkColorScheme}}`;
const base = `${banner}${tokens}${selectTokens}${tabAndProgressTokens}${walkKeyframes}${selectionRule}${webkitScrollbars}${firefoxScrollbar}${cursors}`;

assertBalancedCss("base", base);
assertBalancedCss("dark", dark);

const output = `// Generated by scripts/sync-win2kcss.ts from win2kcss ${pkg.version}. Do not edit by hand.
export const WIN2KCSS_VERSION = ${JSON.stringify(pkg.version)};
export const WIN2KCSS_BASE = ${JSON.stringify(base)};
export const WIN2KCSS_DARK = ${JSON.stringify(dark)};
`;

await Bun.write(path.join(pluginRoot, "client/win2kcss.ts"), output);
console.log(`Synced win2kcss ${pkg.version} (base ${base.length} B, dark ${dark.length} B) -> client/win2kcss.ts`);
