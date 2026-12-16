---
name: new-post
description: Use when adding a post to this blog or finishing one, e.g. "new post for topic 13", "/new-post context-rot", "the lab topic is done, make the post", or after the lab's publish_post wrote a file in src/content/posts/. Not for editing the site's pages or theme.
---

# New post

Turn one finished lab topic into a live-ready post: right frontmatter, an essay in the blog's voice, "How I test" row, chart, green build, PR. The **owner decides** the verdict, the publish date and the merge.

## Input

A lab topic folder: `C:\Workshop\ai-engineering-lab\topics\NN-<slug>\`, or its worktree `C:\Workshop\ai-engineering-lab-topicNN\topics\NN-<slug>\` if not merged yet. It must have `results.md` and `README.md`. No `results.md` → stop: the lab's `validate-article` skill isn't done. All lab links point to the lab's `main`, so **the lab topic must be merged before this blog PR is merged**.

**A short lab note or an essay with no lab topic:** start from `docs/post-template.md`, leave out `source`, `articles`, `topics`, `verdict` and `keyResult`, and skip steps 2, 5 and 6. Numbers from the author's runs still come from the lab; numbers from others' work get a cited source.

## Steps

1. **Branch** `post-<slug>` from `main`.
2. **Post file.** If `src/content/posts/<slug>.md` doesn't exist, make it with the lab's tool (it converts the README and copies images to `src/assets/images/<slug>/`), run from the lab folder:
   `python -m shared.publish_post topics/NN-<slug> --slug <slug> --title "..." --description "..." --date <YYYY-MM-DDT10:00:00+02:00> --tags a,b --source <keys> --article "Publisher|Title|URL|YYYY-MM-DD"`
   Ask the owner for the date if it isn't in the topic's `design.md`.
3. **Frontmatter.** Add what the tool leaves out: `verdict` (only if the post tests someone's claim and the owner wants one), `keyResult`, `series` (if it fits one in `src/utils/series.ts`). The tool already writes `topics` and `draft: false`: check them in place, never add a second line. Compare with `docs/post-template.md`.
4. **Essay pass.** Read `PHILOSOPHY.md` and `WRITING_GUIDELINES.md` first. They are principles, not a template: pick the shape that fits this result, and don't copy the previous post's moves. A true history story (footnoted), a free-licence photo with credit and a `<p class="pivot">` line are welcome when they help, not required. Check: the conclusion is sized to what was tested; the key limit sits next to the result it affects; exploratory parts are called that; AI help is mentioned only if it shaped the research; the post links to its lab topic. **A full post: 6–7 minutes = 1,101–1,540 words**: the site counts 220 words a minute, rounded up, without URLs, figures or HTML (`src/utils/readingTime.ts`). Aim for 1,200–1,500. A lab note can be much shorter.
5. **Chart:** add the post to `scripts/make-charts.mjs`, run `npm run charts` (topic only in a worktree: `npm run charts -- C:\Workshop\ai-engineering-lab-topicNN`), embed `/Blog/charts/<slug>.svg` with alt text that states the numbers.
6. **"How I test" row:** add `{ slug, data, size, runs, topics }` to `rows` in `src/pages/how-i-test.astro`, in post order, with counts from `results.md`.
7. **Check:** `npm run build` passes, and the body word count is in range. Then commit, push and open a PR. If the lab topic isn't merged yet, say in the PR: "merge the lab topic first, or its links 404". **Never merge.**

## Rules

- **Every number from the experiment** comes from the topic's `results.md` or README; a number from others' work cites its source. Re-check each one before the PR.
- **Never invent** a hook, quote, date or photo credit. Not sure → `TODO(yitzhak): ...` and say so in the PR.
- `verdict` and `keyResult` get `# TODO(yitzhak): confirm` until the owner says yes.
- Article `url` must be a real page: open it to check (the build only checks the format). `source` keys must exist in `src/utils/sources.ts`.

## Gotchas

- `docs/post-template.md` is a light skeleton: every part is optional. Live posts use topic-specific headings.
- `publish_post` refuses to overwrite an existing post. Use `--force` only if the owner asks: it throws away the essay edits.
- A future `pubDatetime` hides the post until the daily 08:15 UTC rebuild. `draft: true` hides it everywhere, including the "How I test" row.
- Run scripts with `npm run` (pnpm isn't on PATH). Never `npm install`.
- If the lab notes say "spot check not done by the author", say so in the post, next to the result it affects.
