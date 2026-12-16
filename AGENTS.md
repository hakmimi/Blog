# AI & Other Variables: guide for agents

The personal research notebook of a curious data scientist, backed by a serious lab. **Easy to read. Hard to dismiss.** Live at https://hakmimi.github.io/Blog/ (Astro + AstroPaper).

**Before changing posts or site text, read:** [PHILOSOPHY.md](PHILOSOPHY.md) (who the blog is; canonical, also rendered at `/Blog/philosophy/`), then [WRITING_GUIDELINES.md](WRITING_GUIDELINES.md) (how posts are written), then [README.md](README.md) (frontmatter and publishing). Open questions per post: [docs/editorial-review.md](docs/editorial-review.md).

## Two repos, two jobs

- **This blog** tells the story: conversational, personal, light. Three directions, none required: testing claims, understanding AI behavior, exploring original questions.
- **The lab** ([hakmimi/ai-engineering-lab](https://github.com/hakmimi/ai-engineering-lab)) holds the method, code, results and statistics. **Never modify it from here.**

## Hard rules

- Every number in a post comes from the lab (`topics/<nn>-<slug>/results.md` or README). Never invent numbers, statistics, intervals, quotes or history. Missing source → leave a `TODO(yitzhak)` and ask.
- Never change a published result, verdict or conclusion without the author. Substantive fixes get a dated `corrections:` entry; never a silent edit.
- Don't strengthen a claim by rewording, and don't generalize past the model, data and task tested.
- Verdicts, `keyResult`, independence or funding statements: the author confirms them. Keep the `TODO(yitzhak): confirm` until they do.
- An article `url` must be a real page: open it. The build only checks the format.
- Edit the philosophy only in `PHILOSOPHY.md`; never copy its text into other files.
- Keep existing URLs (file name = URL). Don't add site features unless asked.

## Workflow

- Branch + PR to `main`; never push to `main`. Merging publishes; a future `pubDatetime` appears at the daily 08:15 UTC rebuild; `draft: true` hides a post.
- Run `npm run build` before every PR (astro check + build + search index). Also `npm run lint`.
- pnpm isn't on this PC's PATH: run scripts with `npm run`, install with `npx pnpm@11.3.0 install` (never `npm install`).
- Never commit `dist/` or `node_modules/`.

## Where things live

- Posts `src/content/posts/<slug>.md` (start from `docs/post-template.md`). Allowed values: `src/utils/sources.ts`, `verdicts.ts`, `series.ts`. A new post also needs a row in `src/pages/how-i-test.astro`.
- Site pages: `src/pages/` (home, how-i-test, philosophy, timeline); About text `src/content/pages/about.md`; settings `astro-paper.config.ts`.
- Photos `public/images/posts/` (free licence, credit in caption); charts `public/charts/<slug>.svg` (`npm run charts`); diagrams `src/assets/images/<slug>/`.
