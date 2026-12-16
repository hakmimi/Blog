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
