# AI & Other Variables: guide for agents

The personal research notebook of a curious data scientist, supported by a serious research laboratory. **Easy to read. Hard to dismiss.** The question behind it: **what moved?** Live at https://hakmimi.github.io/Blog/ (Astro + AstroPaper).

**Before changing posts or site text, read:** [PHILOSOPHY.md](PHILOSOPHY.md) (who the blog is; canonical, also rendered at `/Blog/philosophy/`), then [WRITING_GUIDELINES.md](WRITING_GUIDELINES.md) (how posts are written), then [README.md](README.md) (frontmatter and publishing). Open questions per post: [docs/editorial-review.md](docs/editorial-review.md).

## Two repos, two jobs

- **This blog** tells the story: conversational, personal, light. It has room for testing industry claims, understanding AI behavior, original research questions, short lab notes and unexpected observations, and essays connecting AI, ML, statistics, science and decision-making. These are possible formats, not categories: no post has to be one, and there is no field for them.
- **The lab** ([hakmimi/ai-engineering-lab](https://github.com/hakmimi/ai-engineering-lab)) holds the method, code, results and statistics. **Never modify it from here.**

## Hard rules

- Every number from the author's experiments comes from the lab (`topics/<nn>-<slug>/results.md` or README). A number from someone else's work gets a cited source. Never invent numbers, statistics, intervals, research artifacts, quotes, history or author details. Missing source → leave a `TODO(yitzhak)` and ask.
- Describe only what exists. Don't present plans as done, and don't call something public unless it is: raw run outputs (`topics/*/runs/`) and some raw datasets are not in the public lab repo.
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

- Posts `src/content/posts/<slug>.md` (start from `docs/post-template.md`). Allowed values: `src/utils/sources.ts`, `verdicts.ts`, `series.ts`. A post that reports a lab experiment also needs a row in `src/pages/how-i-test.astro`; a lab note or essay without one doesn't.
- Site pages: `src/pages/` (home, how-i-test, philosophy, timeline); About text `src/content/pages/about.md` (the author's own words: edit only when asked); author name, links and settings `astro-paper.config.ts` (an empty link is hidden, so unconfirmed details stay empty).
- Photos `public/images/posts/` (free licence, credit in caption); charts `public/charts/<slug>.svg` (`npm run charts`); diagrams `src/assets/images/<slug>/`.

For a research closeout, use the [investigation map and stopping guidance](CLAUDE.md#investigation-maps-and-stopping) when it clarifies how the conclusion changed.
