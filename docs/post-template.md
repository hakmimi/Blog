---
# Template for a new post. Copy this file to src/content/posts/<slug>.md (the file name becomes
# the URL: /Blog/posts/<slug>/) and fill in every <...>. In VS Code, typing "claim-post" in an
# empty .md file inserts the same thing. The "#" lines are notes and can stay or go.
title: "<A finding, not a topic: what the test showed>"
description: "<The claim, who made it, and whether it showed numbers. Then the test and the result, with numbers. 2–3 sentences.>"
# The day *you* publish. A future date keeps the post hidden until that day.
pubDatetime: 2027-01-01T10:00:00+02:00
tags: ["<tag>", "<tag>"]
# Company logo(s) next to the title; keys are in src/utils/sources.ts.
source: ["<anthropic | linkedin | pinterest | uber | safe>"]
articles:
  - publisher: "<Company>"
    title: "<Article title>"
    url: "<https://...>" # must be a real URL, or the build stops
    date: 2026-01-01 # the source article's own date; the Timeline orders by it
# The lab repo folder(s) under topics/ that hold the code.
topics: ["<nn>-<topic-folder>"]
# holds | partly | not-shown | contradicted. The rules are on /Blog/how-i-test/.
verdict: partly
# One short line with the headline number, shown in bold on the card. Use only numbers that
# are in the post and in the lab repo's results.md.
keyResult: "<One line with the headline number>"
# lastRerun: 2027-01-01 # the day the experiment was last re-run
# series: "<series key>" # from src/utils/series.ts, e.g. "text-to-sql"
draft: true
---

<Intro, 4–6 sentences: who claims what, and why it matters to someone building with LLMs. Then the one-line answer.>

## The claim

<Quote or paraphrase the claim, with a footnote to the source[^1]. Say what the source does and doesn't show.>

## How I tested it

<The data with known answers, the main and held-out sets, the setups compared, the models, how many runs[^2].>

## What happened

<The main result, with the numbers.>

<The chart: add the post to scripts/make-charts.mjs, run `npm run charts`, then:>
![<Alt text that states the finding, with its numbers>](/Blog/charts/<slug>.svg)

## What surprised me

<The thing you didn't expect, ideally one concrete example.>

## What I'd do

<The practical rule a reader can take away.>

## Limits

> [!limits]
> <Sample size, model versions, environment, and anything that might not carry over to the reader's setup.>

*The full write-up, with every table, the code and the tests, is in the [lab repo](https://github.com/hakmimi/ai-engineering-lab/tree/main/topics/<nn>-<topic-folder>).*

[^1]: <Source article, linked.>

[^2]: <Dataset name and license, models, runs per setting, total cost.>
