#!/usr/bin/env node
// Draws every banner, card and badge from repos.json and themes.json: node art/draw.ts
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Mode = "light" | "dark";
type Theme = Record<"name" | "bg" | "surface" | "accent" | "fg" | "muted" | "k" | "s" | "f", string>;
type Repo = { name: string; /** For its banner, if not its name. */ title?: string; group: string; drawing: string; line: string; link?: string };

const read = (file: string) => JSON.parse(readFileSync(join(import.meta.dirname, file), "utf8"));
const { facts, repos }: { facts: { name: string; label: string; message: string }[]; repos: Repo[] } = read("repos.json");
const themes: Record<Mode, Theme[]> = read("themes.json");
const out = join(import.meta.dirname, "..", "profile", "assets");

const SANS = "system-ui,-apple-system,'Segoe UI',sans-serif";
const MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";
const PAGE = {
  light: { line: "#d0d7de", text: "#1f2328", quiet: "#59636e", accent: "#6d69b8", back: "#a59cd8" },
  dark: { line: "#30363d", text: "#e6edf3", quiet: "#9198a1", accent: "#a59cd8", back: "#6d69b8" },
};

const box = (role: string, x: number, y: number, w: number, h: number, r = 3) =>
  `<rect class="${role}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;
const dot = (role: string, x: number, y: number, r: number) => `<circle class="${role}" cx="${x}" cy="${y}" r="${r}"/>`;
const at = (x: number, y: number, inside: string, scale = 1) => `<g transform="translate(${x} ${y}) scale(${scale})">${inside}</g>`;
/** Lines of [role, width], each word after the last. */
const words = (x: number, y: number, step: number, lines: [number, ...[string, number][]][]) =>
  lines.map(([indent, ...line], row) => {
    let left = x + indent;
    return line.map(([role, w]) => {
      const word = box(role, left, y + row * step, w, 5, 2.5);
      left += w + 6;
      return word;
    }).join("");
  }).join("");

const frame = (w: number, h: number) =>
  `<rect class="bg edge" x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="9"/>` +
  dot("muted", 13, 12, 2.5) + dot("muted", 22, 12, 2.5) + dot("muted", 31, 12, 2.5);

const editor = frame(210, 140) + box("surface", 10, 24, 44, 106, 5) +
  words(16, 34, 13, [[0, ["muted", 26]], [0, ["accent", 32]], [0, ["muted", 22]], [0, ["muted", 28]]]) +
  words(66, 32, 13, [
    [0, ["k", 24], ["f", 40], ["fg", 14]], [10, ["k", 16], ["fg", 34]], [10, ["f", 30], ["s", 38]],
    [20, ["fg", 26], ["s", 22]], [20, ["muted", 60]], [10, ["k", 28], ["fg", 20]],
  ]);
const terminal = frame(170, 96) + words(12, 28, 13, [
  [0, ["accent", 8], ["fg", 44]], [0, ["muted", 90]], [0, ["f", 30], ["fg", 52]], [0, ["accent", 8], ["s", 36]],
]) + box("accent", 72, 65, 6, 9, 1);
const browser = frame(200, 130) + box("surface", 44, 6, 146, 12, 6) + box("accent", 14, 32, 84, 9, 4.5) +
  words(14, 50, 11, [[0, ["muted", 100]], [0, ["muted", 78]]]) + box("accent", 14, 78, 42, 15, 7.5) + box("surface", 62, 78, 42, 15, 7.5) +
  box("surface", 124, 32, 62, 61, 7) + dot("s", 155, 62, 14) + box("surface", 14, 103, 172, 16, 5);

/** 72 by 47 each, for a card. */
const window = `<rect class="bg edge" x="0.5" y="0.5" width="71" height="46" rx="5"/>`;
const small: Record<string, string> = {
  browser: window + box("surface", 7, 6, 58, 6, 3) + box("accent", 7, 18, 26, 5, 2.5) + box("muted", 7, 27, 20, 4, 2) + box("accent", 7, 35, 14, 6, 3) + box("surface", 41, 18, 24, 23, 4) + dot("s", 53, 29.5, 6),
  editor: window + `<path class="surface" d="M5.5 1H20V46H5.5A4.5 4.5 0 0 1 1 41.5V5.5A4.5 4.5 0 0 1 5.5 1z"/>` + box("accent", 5, 9, 10, 4, 2) + box("muted", 5, 17, 8, 4, 2) + box("muted", 5, 25, 10, 4, 2) +
    box("k", 27, 9, 10, 4, 2) + box("f", 40, 9, 18, 4, 2) + box("f", 32, 17, 12, 4, 2) + box("s", 47, 17, 16, 4, 2) + box("fg", 32, 25, 22, 4, 2) + box("k", 27, 33, 14, 4, 2),
  page: window + `<path class="accent" d="M36 0.5H67a5 5 0 0 1 5 5V42a5 5 0 0 1-5 5H36z"/>` +
    [12, 21, 30].map((y, i) => box("muted", 8, y, 22 - i * 4, 4, 2) + box("bg", 42, y, 22 - i * 4, 4, 2)).join(""),
  groups: `<rect class="none edge" x="0.5" y="0.5" width="44" height="46" rx="8"/>` + box("accent", 7, 7, 14, 14, 4) + box("accent", 25, 7, 14, 14, 4) +
    box("accent", 7, 26, 14, 14, 4) + `<rect class="none edge" x="50.5" y="0.5" width="21" height="46" rx="8"/>` + box("s", 54, 7, 14, 14, 4) + box("s", 54, 26, 14, 14, 4),
  blocks: box("accent", 24, 0, 22, 22, 5) + box("f", 11, 26, 22, 22, 5) + box("s", 37, 26, 22, 22, 5),
};

const EDGE = { light: "#d0d7de", dark: "#4a515b" };
const roles = ["bg", "surface", "accent", "fg", "muted", "k", "s", "f"] as const;
const still = (mode: Mode) =>
  roles.map((r) => `.${r}{fill:${themes[mode][0][r]}}`).join("") + `.none{fill:none}.edge{stroke:${EDGE[mode]}}`;
/** Every window changes together: that is what ThemeSpace does. */
const changing = (mode: Mode) => {
  const all = themes[mode], part = 100 / all.length;
  const steps = (value: (i: number) => string) =>
    all.map((_, i) => `${i * part}%,${(i + 1) * part - 4}%{${value(i)}}`).join("") + `100%{${value(0)}}`;
  const run = `${all.length * 4}s ease-in-out infinite`;
  return still(mode) + `@media (prefers-reduced-motion:no-preference){` +
    roles.map((r) => `@keyframes ${r}{${steps((i) => `fill:${all[i][r]}`)}}.${r}{animation:${r} ${run}}`).join("") +
    all.map((_, n) => `@keyframes n${n}{${steps((i) => `fill-opacity:${i === n ? 1 : 0}`)}}.n${n}{animation:n${n} ${run}}`).join("") + `}`;
};

const svg = (w: number, h: number, label: string, style: string, inside: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}"><style>${style}</style>${inside}</svg>\n`;
const text = (x: number, y: number, size: number, color: string, words: string, more = "") =>
  `<text x="${x}" y="${y}" font-family="${SANS}" font-size="${size}" fill="${color}" ${more}>${words}</text>`;
const mark = (mode: Mode, cut: string) =>
  `<rect width="28" height="28" rx="9" fill="${PAGE[mode].back}"/><rect x="10" y="10" width="28" height="28" rx="9" fill="${PAGE[mode].accent}" stroke="${cut}" stroke-width="3"/>`;

const PANEL = { light: "#f6f8fa", dark: "#161b22" };
const panel = (mode: Mode, w: number, h: number) =>
  `<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="12" fill="${PANEL[mode]}" stroke="${PAGE[mode].line}"/>`;

function front(mode: Mode) {
  const p = PAGE[mode];
  const names = themes[mode].map((t, i) => `<g class="n${i}"${i ? ' fill-opacity="0"' : ""}>${text(67, 194, 13, p.quiet, t.name)}</g>`).join("");
  return svg(880, 240, "ThemeSpace: make a theme once, use it in every app", changing(mode),
    panel(mode, 880, 240) + at(44, 48, mark(mode, PANEL[mode])) +
    text(96, 79, 34, p.text, "ThemeSpace", 'font-weight="700" letter-spacing="-1"') +
    text(44, 126, 18, p.quiet, "Make a theme once.") + text(44, 151, 18, p.quiet, "Use it in every app.") +
    dot("accent", 51, 189, 6) + names +
    at(404, 24, browser) + at(626, 36, editor) +
    `<rect x="516" y="122" width="178" height="104" rx="12" fill="${PANEL[mode]}"/>` + at(520, 126, terminal));
}
function banner(mode: Mode, repo: Repo) {
  const p = PAGE[mode];
  return svg(880, 120, `ThemeSpace ${repo.title ?? repo.name}: ${repo.line}`, still(mode),
    panel(mode, 880, 120) + at(36, 41, mark(mode, PANEL[mode])) + text(92, 57, 26, p.quiet, `ThemeSpace <tspan fill="${p.text}">${repo.title ?? repo.name}</tspan>`, 'font-weight="700" letter-spacing="-0.5"') +
    text(92, 82, 15, p.quiet, repo.line) + at(744, 27, small[repo.drawing], 1.4));
}
function card(mode: Mode, repo: Repo) {
  const p = PAGE[mode];
  const soon = repo.link ? "" : text(384, 39, 13, p.quiet, "soon", 'text-anchor="end"');
  return svg(412, 96, `${repo.name}: ${repo.line}${repo.link ? "" : " (coming soon)"}`, still(mode),
    `<rect x="0.5" y="0.5" width="403" height="87" rx="10" fill="none" stroke="${p.line}"/>` +
    at(18, 20, small[repo.drawing]) + text(108, 39, 16, repo.link ? p.accent : p.text, repo.name, 'font-weight="600"') + text(108, 61, 13, p.quiet, repo.line) + soon);
}
function badge(mode: Mode, { label, message }: { label: string; message: string }) {
  const p = PAGE[mode], x = 24 + label.length * 6.7 + 8, w = Math.round(x + message.length * 6.7 + 10);
  const type = `font-family="${MONO}" font-size="11"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="22" viewBox="0 0 ${w} 22" role="img" aria-label="${label}: ${message}">` +
    `<rect x="0.5" y="0.5" width="${w - 1}" height="21" rx="10.5" fill="none" stroke="${p.line}"/><circle cx="13.5" cy="11" r="3.5" fill="${p.accent}"/>` +
    `<text x="24" y="15" ${type} fill="${p.quiet}">${label}</text><text x="${x}" y="15" ${type} font-weight="600" fill="${p.accent}">${message}</text></svg>\n`;
}

rmSync(out, { recursive: true, force: true });
for (const folder of ["banners", "cards", "badges"]) mkdirSync(join(out, folder), { recursive: true });
for (const mode of ["light", "dark"] as const) {
  const save = (name: string, drawing: string) => writeFileSync(join(out, `${name}-${mode}.svg`), drawing);
  save("themespace", front(mode));
  for (const repo of repos) save(`banners/${repo.name}`, banner(mode, repo)), save(`cards/${repo.name}`, card(mode, repo));
  for (const fact of facts) save(`badges/${fact.name}`, badge(mode, fact));
}

// The front page itself, so a repo is added in one place.
const RAW = "https://raw.githubusercontent.com/themespace-app/.github/main/profile/assets";
const picture = (name: string, alt: string, size: string) =>
  `<picture><source media="(prefers-color-scheme: dark)" srcset="${RAW}/${name}-dark.svg"><img src="${RAW}/${name}-light.svg" ${size} alt="${alt}"></picture>`;
const link = (to: string | undefined, inside: string) => (to ? `<a href="${to}">${inside}</a>` : inside);
const HOME: Record<string, string> = {
  license: "https://github.com/themespace-app/website/blob/main/LICENSE",
  themes: "https://themespace.app/explore",
  exports: "https://github.com/themespace-app/website#exports",
};
const groups = [...new Set(repos.map((r) => r.group))].map((group) =>
  `### ${group}\n\n<p>\n` + repos.filter((r) => r.group === group)
    .map((r) => `  ${link(r.link, picture(`cards/${r.name}`, `${r.name}: ${r.line}${r.link ? "" : " (coming soon)"}`, 'width="412"'))}`).join("\n") + `\n</p>\n`);
writeFileSync(join(out, "..", "README.md"), [
  `<!-- Written by art/draw.ts: change art/repos.json, then run it. -->`,
  link("https://themespace.app", picture("themespace", "ThemeSpace: make a theme once, use it in every app", 'width="100%"')) + "\n",
  `<p>\n${facts.map((f) => "  " + link(HOME[f.name], picture(`badges/${f.name}`, `${f.label}: ${f.message}`, 'height="22"'))).join("\n")}\n</p>\n`,
  `**[Make a theme](https://themespace.app)** · [Explore themes](https://themespace.app/explore) · [Chrome](https://chromewebstore.google.com/detail/bkhigolhjhhjfohjplegkgiaeplnigbk) · [Firefox](https://addons.mozilla.org/en-US/firefox/addon/themespace-companion/)\n`,
  ...groups,
  `### More apps\n\nThe hub adds a theme picker to each of these. Each gets its own repo, soon.\n\n` +
    `Claude Code · kitty · Lazygit · micro · Obsidian · OpenCode · Rofi · Sublime Text · tmux · Vim · WezTerm · Yazi · Zellij\n`,
].join("\n"));
