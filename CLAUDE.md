# AI & Other Variables (blog)

Astro + AstroPaper blog, live at https://hakmimi.github.io/Blog/. **Read README.md before writing or editing a post**: it has the frontmatter, the essay style and the publishing rules.

## Commands

Packages are installed with pnpm (CI: pnpm 11.3.0, Node 24), but pnpm is not on this PC's PATH: run scripts with `npm run`, and install with `npx pnpm@11.3.0 install` (same version as CI; never `npm install`: it would mix lock files).

- `npm run dev`: http://localhost:4321/Blog/
- `npm run build`: astro check + build + search index. **Run it before every PR**; it is what GitHub Pages runs.
- `npm run lint`, `npm run format:check` (`npm run format` to fix)
- `npm run charts`: rebuilds `public/charts/*.svg`

## Where things live

- Posts: `src/content/posts/<slug>.md` (file name = URL). Start from `docs/post-template.md`.
- Allowed values: `src/utils/sources.ts`, `verdicts.ts`, `series.ts`.
- New post also needs a row in `src/pages/how-i-test.astro`.
- Photos `public/images/posts/` (free licence, credit in caption); charts `public/charts/<slug>.svg`; diagrams `src/assets/images/<slug>/`.
- Site name and settings: `astro-paper.config.ts`. About page: `src/content/pages/about.md`.

## Rules

- New post or finishing one: use the `/new-post` skill (`.claude/skills/new-post/`).

- Every number in a post comes from the lab repo (hakmimi/ai-engineering-lab). Never invent numbers, quotes or history hooks; if a source is missing, leave a TODO and ask.
- An article `url` must be a real page: open it to check. The build only checks that it looks like a URL.
- Work on a branch and open a PR to `main`. Merging to `main` publishes; a future `pubDatetime` shows up at the daily 08:15 UTC rebuild.
- Never commit `dist/` or `node_modules/`.


## Investigation maps and stopping

For a study with competing explanations, use a lightweight investigation map when it helps a reader follow the evidence. Show the original question, expectations, observations, explanations, tests, and how the conclusion changed. Preserve chronology and distinguish exploratory findings from planned tests. Use neutral gray for research steps and label judgments in words as well as color. Green means supported by positive evidence, red means contradicted by evidence, amber means partially supported, and blue means unresolved or future work.

Identify which questions are essential to the main conclusion, which are useful but optional, and which belong to future research. Stop when the consequential alternatives have been examined, the key evidence is inspectable, and the claim reflects the remaining limitations. Narrow the claim if stronger evidence would cost more than the question warrants. Short observations can stand without a map.
