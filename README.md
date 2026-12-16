# AI & Other Variables

My blog, live at https://hakmimi.github.io/Blog/. Built with Astro and the [AstroPaper](https://github.com/satnaing/astro-paper) theme (MIT). Every number from my experiments comes from the [ai-engineering-lab](https://github.com/hakmimi/ai-engineering-lab) repo.

## Publishing

GitHub Pages rebuilds the site on every push to `main` and once a day (08:15 UTC). A post with a future `pubDatetime` stays hidden until the first rebuild on or after that date, so posts can be scheduled by merging them early. `draft: true` hides a post everywhere.

## Write a post

Add a Markdown file in `src/content/posts/`. The file name is the URL. Frontmatter:

```yaml
---
title: "Start with one big prompt"
description: "One or two lines: the claim, the test, the result."
pubDatetime: 2026-11-01T10:00:00+02:00
tags: ["workflows", "evals"]
source: ["anthropic"]              # keys from src/utils/sources.ts
articles:                          # the article(s) the post tests; date shows as month/year
  - publisher: "Anthropic"
    title: "Basic workflows"
    url: "https://..."
    date: 2024-12-19
topics: ["01-prompt-vs-workflow-claimsflow"]   # folder(s) under topics/ in the lab repo
verdict: contradicted              # optional: holds | partly | not-shown | contradicted (src/utils/verdicts.ts)
keyResult: "One prompt 94% vs workflows 70–76%"
series: "text-to-sql"              # optional, keys from src/utils/series.ts
draft: false
---
```

### Style

Read [PHILOSOPHY.md](PHILOSOPHY.md) and [WRITING_GUIDELINES.md](WRITING_GUIDELINES.md). They are principles, not a template: posts are personal essays of about 6–7 minutes, with the structure chosen per post. A history story, a photo, a verdict or a limits note are welcome when they help, never required. End with a link to the topic's write-up in the lab repo.

Charts live in `public/charts/<slug>.svg`; diagrams in `src/assets/images/<slug>/`.

`verdict` is optional: use it when a post tests someone's claim. A substantive fix to a published finding gets a dated entry (it shows on the post; spelling fixes don't need one):

```yaml
corrections:
  - date: 2027-01-15
    note: "The held-out score was 63%, not 67%: a scoring bug. The conclusion still holds."
```

## Other pages

- **How I test** (`src/pages/how-i-test.astro`): one table row per post. Add a row when you add a post; it shows once the post is live.
- **Series** (`src/utils/series.ts`): title and intro per series.
- **Timeline**: posts ordered by the date of the article they test.
- **About**: `src/content/pages/about.md`.
- **Philosophy** (`/philosophy/`): rendered from [PHILOSOPHY.md](PHILOSOPHY.md), the only copy. Edit it there.

## Preview locally

```powershell
npm install
npm run dev      # http://localhost:4321/Blog/
npm run build    # what Pages runs
```

## Settings

Site name, author, links and features: `astro-paper.config.ts`.

## Research investigations

Use an [investigation map](CLAUDE.md#investigation-maps-and-stopping) when it helps readers see how competing explanations were tested and why the study stopped. Keep detailed evidence in the lab and use the article to tell the story.
