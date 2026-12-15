// One bar chart per post, drawn from the lab repo's results files (never from numbers typed here).
//
//   node scripts/make-charts.mjs [path/to/ai-engineering-lab]
//
// The default lab path is ../ai-engineering-lab, next to this repo. Each chart is written to
// public/charts/<post slug>.svg. Every value and its text are read from a markdown table in
// topics/<nn>-.../results.md; this file only says which table, column and rows to draw, and
// gives the rows readable names. A missing table, column or row stops the script with an error.
//
// The SVGs are drawn for light mode. In dark mode, CSS in src/styles/typography.css inverts
// them (`.app-prose img[src*="/charts/"]`), which also follows the site's own theme toggle.

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const blogRoot = resolve(here, "..");
const labRoot = resolve(process.argv[2] ?? join(blogRoot, "..", "ai-engineering-lab"));
const outDir = join(blogRoot, "public", "charts");

// ---------------------------------------------------------------------------------------------
// What to draw. `section` is the start of a "## " heading in results.md; `column` names the table
// (the first table in that section with this column); `key` is the column that names each row.
// `rows` lists [row key, label shown on the chart]. `highlight` rows are drawn in teal, the rest in gray.
// Labels follow the names in each topic's results.md (topic 01's come from its README).
// ---------------------------------------------------------------------------------------------
const CHARTS = [
  {
    slug: "prompt-vs-workflow",
    topic: "01-prompt-vs-workflow-claimsflow",
    title: "Harder claims: decisions right, by setup",
    panels: [
      {
        section: "Hard set",
        column: "Decision right",
        key: "Level",
        scale: "percent",
        rows: [
          ["0", "One big prompt"],
          ["1", "Route"],
          ["2", "+ parallel"],
          ["3", "+ chain"],
          ["0+", "One big prompt, bigger model"],
        ],
        highlight: ["0", "0+"],
      },
    ],
  },
  {
    slug: "input-tokens-latency",
    topic: "03-input-tokens-latency-contract-nli",
    title: "Long contract pack: caching off vs on",
    panels: [
      {
        heading: "Cost per chat",
        section: "Test 2",
        column: "$ per chat",
        key: ["Pack", "Variant"],
        scale: "max",
        rows: [
          ["long|cache_off", "Caching off"],
          ["long|cache_on", "Caching on"],
        ],
        highlight: ["long|cache_on"],
      },
      {
        heading: "Seconds to the first word (turns 2–17)",
        section: "Test 2",
        column: "First word, turns 2–17",
        key: ["Pack", "Variant"],
        scale: "max",
        unit: " s",
        rows: [
          ["long|cache_off", "Caching off"],
          ["long|cache_on", "Caching on"],
        ],
        highlight: ["long|cache_on"],
      },
    ],
  },
  {
    slug: "agent-security-review",
    topic: "04-agent-security-review-agentdojo",
    title: "New attack styles: bad sessions caught",
    panels: [
      {
        section: "Held-out set",
        column: "Caught",
        key: "Level",
        scale: "percent",
        rows: [
          ["0 · rules only", "Rules only"],
          ["1 · one prompt", "Model reads every session"],
          ["2 · the article's way", "The article's way"],
          ["2-cheap", "Article's cheap mode (model reads flags only)"],
        ],
        highlight: ["0 · rules only", "2-cheap"],
      },
    ],
  },
  {
    slug: "evaluator-optimizer",
    topic: "05-evaluator-optimizer-text-to-sql",
    title: "Held-out questions: answers right, by setup",
    panels: [
      {
        section: "Held-out set",
        column: "Right",
        key: "Level",
        scale: "percent",
        rows: [
          ["0", "One try"],
          ["1", "AI grader reads the SQL"],
          ["2", "Run it, feed back errors"],
          ["3", "AI grader sees the rows"],
          ["4", "Bigger model grades, reads"],
          ["5", "Bigger model grades, sees rows"],
          ["0+", "One try, bigger model"],
        ],
        highlight: ["0", "0+"],
      },
    ],
  },
  {
    slug: "text-to-sql-table-retrieval",
    topic: "06-text-to-sql-table-retrieval",
    title: "Held-out questions: every needed table found",
    panels: [
      {
        section: "Held-out set",
        column: "All found",
        key: "Level",
        scale: "percent",
        rows: [
          ["0 · Keyword search", "Keyword search"],
          ["1 · Embedding search", "Embedding search"],
          ["2 · Search 20, LLM picks 7", "Search 20, LLM picks 7"],
          ["3 · + descriptions", "+ table descriptions"],
          ["5 · Pinterest summaries", "Pinterest's summaries instead"],
          ["4c · 3 + 3 from search", "Descriptions, + 3 more from search"],
          ["4 · 3 + 3 joined tables", "Descriptions, + 3 joined by foreign key"],
          ["5j · 5 + 3 joined tables", "Summaries, + 3 joined by foreign key"],
        ],
        highlight: ["4 · 3 + 3 joined tables", "5j · 5 + 3 joined tables"],
      },
    ],
  },
  {
    slug: "text-to-sql-where-it-breaks",
    topic: "07-text-to-sql-where-it-breaks",
    title: "Answers right: handing over the right tables barely helps",
    panels: ["Main set", "Held-out set"].map(section => ({
      heading: section,
      section,
      column: "Right",
      key: "Level",
      scale: "percent",
      rows: [
        ["A · whole database", "Writer sees the whole database"],
        ["B · right tables", "Writer gets only the right tables"],
        ["C · table agent, whole warehouse", "A table agent picks first"],
      ],
      highlight: ["B · right tables"],
    })),
  },
  {
    slug: "agentic-patterns-bird",
    topic: "09-agentic-patterns-bird",
    title: "Held-out databases: five workflows vs a free agent",
    panels: [
      ["Answers right", "Right"],
      ["Same answer in all 3 runs", "Same answer 3/3"],
    ].map(([heading, column]) => ({
      heading,
      section: "Held-out set",
      column,
      key: "Level",
      scale: "percent",
      rows: [
        ["0 · one prompt", "One prompt"],
        ["1 · routing", "Routing"],
        ["1h · routing + handoff", "Routing + handoff"],
        ["2 · parallel vote", "Parallel vote"],
        ["3 · orchestrator-worker", "Orchestrator-worker"],
        ["4 · evaluator-optimizer", "Evaluator-optimizer"],
        ["5 · free agent", "Free agent with tools"],
      ],
      highlight: ["5 · free agent"],
    })),
  },
];

// ---------------------------------------------------------------------------------------------
// Reading the results tables
// ---------------------------------------------------------------------------------------------

/** The lines of the "## <section>..." part of a markdown file, up to the next "## " heading. */
function sectionLines(markdown, section, file) {
  const lines = markdown.split(/\r?\n/);
  const start = lines.findIndex(l => l.startsWith(`## ${section}`));
  if (start === -1) throw new Error(`${file}: no "## ${section}" heading`);
  const end = lines.findIndex((l, i) => i > start && l.startsWith("## "));
  return { heading: lines[start].slice(3).trim(), lines: lines.slice(start + 1, end === -1 ? undefined : end) };
}

const cells = line => line.trim().replace(/^\||\|$/g, "").split("|").map(c => c.trim());

/** Every markdown table in some lines, as { header, rows } with rows as objects keyed by header. */
function tables(lines) {
  const found = [];
  for (let i = 0; i < lines.length; i++) {
    if (!lines[i].trim().startsWith("|") || !/^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1] ?? "")) continue;
    const header = cells(lines[i]);
    const rows = [];
    let j = i + 2;
    for (; j < lines.length && lines[j].trim().startsWith("|"); j++) {
      const values = cells(lines[j]);
      rows.push(Object.fromEntries(header.map((h, k) => [h, values[k] ?? ""])));
    }
    found.push({ header, rows });
    i = j;
  }
  return found;
}

/** "63%" → 63, "$0.1354" → 0.1354, "1.20" → 1.2. Fails loudly on anything else. */
function toNumber(text, where) {
  const n = Number(text.replace(/[$%,\s]/g, ""));
  if (text === "" || Number.isNaN(n)) throw new Error(`${where}: "${text}" is not a number`);
  return n;
}

function readPanel(topic, panel) {
  const file = `topics/${topic}/results.md`;
  const markdown = readFileSync(join(labRoot, file), "utf8");
  const { heading, lines } = sectionLines(markdown, panel.section, file);
  const table = tables(lines).find(t => t.header.includes(panel.column));
  if (!table) throw new Error(`${file} § ${heading}: no table with a "${panel.column}" column`);
  const keyCols = [panel.key].flat();
  const rowKey = row => keyCols.map(c => row[c]).join("|");
  const bars = panel.rows.map(([key, label]) => {
    const row = table.rows.find(r => rowKey(r) === key);
    if (!row) throw new Error(`${file} § ${heading}: no row "${key}" in the "${panel.column}" table`);
    const text = row[panel.column];
    const value = toNumber(text, `${file} § ${heading}, ${key}, ${panel.column}`);
    return { label, text: text + (panel.unit ?? ""), value, highlight: (panel.highlight ?? []).includes(key) };
  });
  return { heading: panel.heading, section: heading, bars, scale: panel.scale, file };
}

// ---------------------------------------------------------------------------------------------
// Drawing
// ---------------------------------------------------------------------------------------------

const C = {
  text: "#0f172a", // the site's foreground
  muted: "#64748b",
  teal: "#0d9488", // the site's accent
  gray: "#94a3b8",
  track: "#f1f5f9",
};
const W = 720;
const LABEL_W = 290;
const BAR_X = LABEL_W + 10;
const BAR_MAX = W - BAR_X - 70;
const ROW_H = 30;
const BAR_H = 18;

const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function svgFor(chart, panels) {
  const parts = [];
  let y = 30;
  parts.push(`<text x="0" y="${y}" font-size="19" font-weight="700" fill="${C.text}">${esc(chart.title)}</text>`);
  y += 12;
  for (const p of panels) {
    y += 26;
    const heading = p.heading && !p.section.startsWith(p.heading) ? `${p.heading} · ${p.section}` : p.section;
    parts.push(`<text x="0" y="${y}" font-size="13.5" font-weight="600" fill="${C.muted}">${esc(heading)}</text>`);
    y += 12;
    const max = p.scale === "percent" ? 100 : Math.max(...p.bars.map(b => b.value)) * 1.1;
    for (const b of p.bars) {
      const w = Math.max(2, (b.value / max) * BAR_MAX);
      const mid = y + ROW_H / 2;
      parts.push(
        `<text x="${LABEL_W}" y="${mid + 5}" font-size="14" text-anchor="end" fill="${C.text}">${esc(b.label)}</text>`,
        `<rect x="${BAR_X}" y="${mid - BAR_H / 2}" width="${BAR_MAX}" height="${BAR_H}" rx="3" fill="${C.track}"/>`,
        `<rect x="${BAR_X}" y="${mid - BAR_H / 2}" width="${w.toFixed(1)}" height="${BAR_H}" rx="3" fill="${b.highlight ? C.teal : C.gray}"/>`,
        `<text x="${(BAR_X + w + 8).toFixed(1)}" y="${mid + 5}" font-size="14" font-weight="${b.highlight ? 700 : 400}" fill="${C.text}">${esc(b.text)}</text>`
      );
      y += ROW_H;
    }
  }
  y += 26;
  parts.push(
    `<text x="0" y="${y}" font-size="12" fill="${C.muted}">Source: github.com/hakmimi/ai-engineering-lab · ${esc(panels[0].file)}</text>`
  );
  const h = y + 10;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${h}" width="${W}" height="${h}" font-family="Inter, system-ui, -apple-system, 'Segoe UI', sans-serif" role="img" aria-label="${esc(chart.title)}">
<title>${esc(chart.title)}</title>
${parts.join("\n")}
</svg>
`;
}

mkdirSync(outDir, { recursive: true });
for (const chart of CHARTS) {
  const panels = chart.panels.map(p => readPanel(chart.topic, p));
  writeFileSync(join(outDir, `${chart.slug}.svg`), svgFor(chart, panels));
  const summary = panels.map(p => p.bars.map(b => `${b.label} ${b.text}`).join(", ")).join(" | ");
  process.stdout.write(`${chart.slug}.svg  ←  ${panels[0].file}\n    ${summary}\n`);
}
