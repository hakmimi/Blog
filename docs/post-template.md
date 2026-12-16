---
# Template for a new post. Copy this file to src/content/posts/<slug>.md (the file name becomes
# the URL: /Blog/posts/<slug>/) and fill in every <...>. In VS Code, typing "claim-post" in an
# empty .md file inserts the same thing. The "#" lines are notes and can stay or go.
# Read PHILOSOPHY.md and WRITING_GUIDELINES.md first. Below the frontmatter, every part is
# optional and the order is yours: pick the shape that fits this result.
# A short lab note or an essay: leave out source, articles, topics, verdict and keyResult.
title: "<A finding, not a topic: what the test showed>"
description: "<The claim, who made it, and whether it showed numbers. Then the test and the result, with numbers. 2–3 sentences.>"
# The day *you* publish. A future date keeps the post hidden until that day.
pubDatetime: 2027-01-01T10:00:00+02:00
tags: ["<tag>", "<tag>"]
# Company logo(s) next to the title; keys are in src/utils/sources.ts. Leave out if none.
source: ["<anthropic | linkedin | pinterest | uber | safe>"]
# The article(s) the post tests. Leave out for an original question (it then skips the Timeline).
articles:
  - publisher: "<Company>"
    title: "<Article title>"
    url: "<https://...>" # must be a real URL, or the build stops
    date: 2026-01-01 # the source article's own date; the Timeline orders by it
# The lab repo folder(s) under topics/ that hold the code.
topics: ["<nn>-<topic-folder>"]
# Optional: only when the post tests someone's claim. holds | partly | not-shown | contradicted.
# The rules are on /Blog/how-i-test/.
verdict: partly
# One short line with the headline number, shown in bold on the card. Use only numbers that
# are in the post and in the lab repo's results.md.
keyResult: "<One line with the headline number>"
# lastRerun: 2027-01-01 # the day the experiment was last re-run
# series: "<series key>" # from src/utils/series.ts, e.g. "text-to-sql"
# corrections: # only for substantive fixes after publishing; shown on the post
#   - date: 2027-01-15
#     note: "<What was wrong, what it is now, and whether the conclusion changed.>"
draft: true
---

<Open however fits this result: a true story with the same shape (source in a footnote[^1]), the failure that started it, or the question itself.>

<What was claimed or wondered, by whom, and why it matters to someone building with AI. Link the source.>

## <A heading about this test, not "Method">

<What I ran, in plain words: the data with known answers, what I compared against the simplest option, the model. Details go in a footnote[^2] and the lab.>

## <A heading about what happened>

<The main result with its numbers, and the limit that matters for reading it, right here, next to the number. What I expected before the runs, and whether I was wrong.>

<Optional chart: add the post to scripts/make-charts.mjs, run `npm run charts`, then:>
![<Alt text that states the finding, with its numbers>](/Blog/charts/<slug>.svg)

<Optional: what surprised me; what I'd take from it; what I'd test next.>

*The full write-up, with the code and every number, is in the [lab repo](https://github.com/hakmimi/ai-engineering-lab/tree/main/topics/<nn>-<topic-folder>).*

[^1]: <Source, linked.>

[^2]: <Dataset name and license, models, runs per setting, total cost.>
