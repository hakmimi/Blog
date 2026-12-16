# AI & Other Variables

My blog, live at https://hakmimi.github.io/Blog/. Built with Astro and the [AstroPaper](https://github.com/satnaing/astro-paper) theme (MIT). Every number in a post comes from the [ai-engineering-lab](https://github.com/hakmimi/ai-engineering-lab) repo.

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
verdict: contradicted              # holds | partly | not-shown | contradicted (src/utils/verdicts.ts)
keyResult: "One prompt 94% vs workflows 70–76%"
series: "text-to-sql"              # optional, keys from src/utils/series.ts
draft: false
---
```

### Style

Posts read like short essays (about 6–7 minutes):

1. A true story from history that has the same shape as the result, with its source in a footnote.
2. A photo with its credit and licence in the caption (`public/images/posts/`, free licences only).
3. One `<p class="pivot">` line that turns from the story to the test.
4. The test in plain first person, what surprised me, and "What I'd take from it".
5. No tables in the text. Exact numbers, models, sizes and costs go in footnotes.
6. End with a link to the topic's full write-up in the lab repo.

Charts live in `public/charts/<slug>.svg`; diagrams in `src/assets/images/<slug>/`.

## Other pages

- **How I test** (`src/pages/how-i-test.astro`): one table row per post. Add a row when you add a post; it shows once the post is live.
- **Series** (`src/utils/series.ts`): title and intro per series.
- **Timeline**: posts ordered by the date of the article they test.
- **About**: `src/content/pages/about.md`.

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
