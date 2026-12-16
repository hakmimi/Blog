# Editorial review inventory

**Preliminary.** Questions and observations from a first pass (2026-12-16), based on each post's summary and frontmatter. Nothing here has been checked against the lab yet, and nothing here is a verdict on the experiments. Each post gets its own review with the author: source, design, results, limits, follow-ups.

Rules for the reviews: [PHILOSOPHY.md](../PHILOSOPHY.md), [WRITING_GUIDELINES.md](../WRITING_GUIDELINES.md). Post text, numbers, charts, URLs and verdicts stay as they are until a review decides otherwise.

## Across all posts

- **Verdicts and key results are unconfirmed.** All 13 still carry `TODO(yitzhak): confirm`. They stay as they are until each review.
- **Mostly one model.** Most tests ran on `gpt-6-luna`; some titles read as general rules. Check each title against the conditions tested.
- **Vendor mismatch.** Some Anthropic claims were tested on OpenAI models (How I test discloses it). Check whether the caveat sits close enough to each verdict.
- **Small samples.** Sets of about 60 questions. The posts don't show intervals; that is lab work, not editing.
- **Limits in footnotes.** The philosophy wants the important limit next to the result, not only in a footnote. Check each post.

## Waiting for the author

- **Independence sentence**, removed from About and How I test until confirmed: "I'm not paid by any of the companies I test, and I don't test claims I can't reproduce."
- **New site wording drafted for you** (homepage sidebar, How I test sections 6–8): check it is in your voice and accurate. The About page is now your own text.
- **Profile details**, empty until you supply them (an empty one is hidden): LinkedIn, email, photo, newsletter (`profile` in `astro-paper.config.ts`). The sidebar tagline still says "15 years building and validating risk models in insurance and banking"; your new About is broader. Keep it or change it.

## Needs lab work (not writing)

- Intervals or a stated noise band for headline gaps, computed in the lab.
- Re-runs on a second model where a title generalizes.
- Raw outputs are **not public** (see below). No post or page may say they are; publishing them is a lab decision.

## Philosophy vs the evidence in the lab (checked 2026-12-16)

A read-only look at the public lab repo, to see which promises on the site the evidence already backs. Nothing in the lab was changed.

| Promise on the site | What the lab shows | Status |
| --- | --- | --- |
| Code, design and results are on GitHub | All 14 topic folders have `README.md`, `results.md` and `design/design.md` | Backed |
| Cost and time next to accuracy | Results tables checked (topics 04, 07, 09, 16) have $ and seconds per question | Backed where checked |
| Repeated runs | Some tables show the lowest–highest repeat (09, 16); not checked for every topic | Partly checked |
| Raw outputs / "the work you can check" | `topics/*/runs/` is git-ignored; raw data for 05, 06 and 16 and topic 06's `key.json` are too | **Not public** |
| Predictions written before the paid runs | Design files mention expectations; git alone doesn't show they came before each run | **Not verified** |
| Hand spot checks of answer keys | `spot-check.md` in 7 of 14 topics (04, 06, 11, 13, 14, 15, 16) | Per post: check the post says so when missing |
| How sure a result is | No confidence intervals in the results files | Posts must speak in plain "noise" terms; intervals are lab work |

## Per post

| Post | Status | Question | Main finding (as the post states it) | Possible alignment issue | May need evidence | Later question |
| --- | --- | --- | --- | --- | --- | --- |
| Start with one big prompt | live 2026-11-01 | Do chain, parallel and route beat one prompt? | One prompt 94% vs workflows 70–76% | "Contradicted": did the source claim workflows beat one prompt? | The source's exact claim | Harder task, other model |
| Prompt caching saves money, not time | live 2026-11-04 | Do fewer input tokens give a faster first word? | Bill −85%, no faster | Title generalizes; OpenAI models, home network | Vendor-side latency | Same test on Anthropic's API |
| Rules catch the attacks you already know | live 2026-11-08 | Can a model review finished agent sessions? | Model caught 100%; rules 63% of new attacks | "Every one" from 90 sessions | How sure is 100% on 90? | Harder, adaptive attacks |
| Don't let a model grade what you can run | live 2026-11-10 | Does the evaluator-optimizer loop help? | Grader passed 87–94% of wrong queries | One grader setup may stand in for the whole pattern | Other grader prompts or models | When does a model grader work? |
| To find the right tables, follow the foreign keys | live 2026-11-15 | Search 20, pick 7: where does it fail? | Foreign-key step → 75–78% | Low | Noise band | Other schemas |
| Text-to-SQL usually fails at the writing | live 2026-11-18 | Tables or writing? | 3 of 4 wrong answers had every table | "Usually" from 120 BIRD questions | Other benchmarks | Why runnable queries pass as right |
| Freedom to check is not checking | live 2026-11-25 | Workflows vs a free agent | 57–61% vs 45% on new databases | One agent design vs "agents" | Noise band; other agent prompts | Why the agent skips running queries |
| Put the spring in the dish | scheduled 2026-12-21 | Do mistake-proof tools help? | 55% → 67% | Gap is about 7 questions | Noise band | Why the agent still doesn't check |
| Where the light is | scheduled 2026-12-24 | Is 20 the right list size? | 30 lifts 55% → 63% | Hybrid search was skipped: exploratory part | Noise band | The curve past 30 |
| Say its name | scheduled 2026-12-28 | Does context rot hit contract questions? | 80% at every size | One model, up to 80K tokens | Longer inputs, other models | Why a named target resists rot |
| First or last? | scheduled 2026-12-31 | Question before or after the documents? | 80.9% vs 80.7%, a tie | OpenAI model on Anthropic's claim | A Claude run | Why one layout was 4–5× cheaper |
| The line that stopped working | scheduled 2027-01-04 | Does "think step by step" still help? | 59.9% vs 58.2%, a tie | Low | Noise band | Other reasoning budgets |
| 109 years old | scheduled 2027-01-07 | Does JSON output hurt reasoning? | Strict reader 36–52%, lenient 93% | A "what moved?" story; a verdict may fit poorly | Scorer details in the lab | How often do scorers mislead? |

## Scheduled posts

**Decision (2026-12-16): the six scheduled posts publish on their planned dates.** They are not paused, and their review in this inventory can happen after they go live.

Six posts are merged to `main` with future dates: 2026-12-21, 12-24, 12-28, 12-31, 2027-01-04 and 01-07. Each goes live at the first daily rebuild on or after its date. GitHub runs scheduled rebuilds on a best-effort basis and sometimes skips a day, so a post can appear one day late. If that happens, run the "Deploy site to GitHub Pages" workflow by hand from the Actions tab.

If a pause is ever needed: set `draft: true` in a post's frontmatter (one line, in its own PR), and set it back to `false` to undo.
