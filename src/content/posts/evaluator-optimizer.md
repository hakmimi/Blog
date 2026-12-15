---
title: "Don't let a model grade what you can run"
description: "Anthropic's evaluator-optimizer loop has one model grade another until it says PASS. On 120 text-to-SQL questions with known answers, the grader said PASS to almost every wrong query and the loop added nothing. Running the query helped a little. A bigger writer helped a lot."
pubDatetime: 2026-11-10T08:00:00+02:00
tags: ["evals", "workflows", "sql"]
source: ["anthropic"]
articles:
  - publisher: "Anthropic"
    title: "Evaluator-optimizer"
    url: "https://platform.claude.com/cookbook/patterns-agents-evaluator-optimizer"
    date: 2024-12-19
topics: ["05-evaluator-optimizer-text-to-sql"]
verdict: contradicted # TODO(yitzhak): confirm verdict
keyResult: "The grader said PASS to 87–94% of wrong queries" # TODO(yitzhak): confirm
draft: false
---

Anthropic's evaluator-optimizer pattern says you get better answers if one model grades another model's work and sends it back until it passes[^1]. The cookbook shows the loop running on one small Python class, but never checks whether the grade was right. I tested it on 120 text-to-SQL questions where the right answer is known. The grader said PASS to almost every wrong query, and the loop added nothing. If you can run the output, run it. Don't ask a model what it thinks of it.

## The test

SQL is a good place to check a grader, because "right" isn't a matter of taste. You run the query and compare its rows with the rows of a known-correct query. I took 120 questions from BIRD, a public text-to-SQL benchmark with real databases and answer keys written by its authors[^2]. Half were a main set I could tune on, half a held-out set I never touched.

Then I compared one try against three loops. The **cookbook loop**, where the grader reads the SQL. A **run loop**, where code just runs the query and reports errors. And a **rows loop**, where the grader also sees the rows the query returned.

## What the tests found

| Setup | Main set | Held-out set | Cost and time |
|---|---|---|---|
| One try (small model) | 54% | 59% | 1× |
| Grading loops (cookbook, rows) | 52–58% | 52–58% | about 2× |
| Run loop (database errors only) | +2 points | +2 points | almost nothing extra |
| Big model writes alone | 57% | 71% | about 10× |

![Bar chart of held-out answers right: one try 59%, every grading loop 58–61%, and one try with the bigger model 71%.](/Blog/charts/evaluator-optimizer.svg)

**The grading loops did nothing.** One question is about 1.7 points, so a two-point move is noise. The reason is that the grader almost never disagreed. Reading only the SQL, it said PASS to 87% of wrong queries on the main set and 94% on the held-out set. Seeing the rows, it was still 81–82%. So a PASS meant "right" only 53–59% of the time, which is just the writer's own hit rate. The grade carried no information.

**Sometimes it did harm.** The grader asked to change an answer that was already right on 3–7% of right answers on the main set, and 11–14% on the held-out set.

## Reading can't see the data

One question shows why. Q758 asks for the hair colour of the human superhero who is 185 cm tall. The hint says `race = 'human'`. The database stores `Human`, and SQLite cares about case.

In one run, the writer used `'Human'`, which was right. The grader compared it with the hint, asked for `'human'`, and the writer obeyed. Right became wrong, and then the grader said PASS. In the run loop, the opposite happened. The writer used `'human'`, the query returned no rows, and that empty result alone made it try a case-blind match. Wrong became right.

A grader that only reads can check the query against the text, not against the data. When the text is wrong, it enforces the mistake. And most of the answers it broke weren't silly. The grader pushed a reasonable reading that the answer key didn't share[^3]. So the loop doesn't pull answers toward the truth. It pulls them toward what the grader thinks is true.

## A smarter grader didn't help

The obvious fix is a teacher: let the small model write and a big model grade. I tried it after seeing the first results[^4]. The big model said PASS to wrong queries 85–94% of the time, about as often as the small one. Its typical review was five output tokens, usually just the word `PASS`.

That same big model was the one thing that clearly worked, but as a writer. Alone, it beat the small model by 12 points on the held-out set[^5]. It costs about ten times more per question, still under a fifth of a cent. If you pay for the smart model, pay it to write.

## What I'd do

The only feedback that helped for free came from the database itself: an error, a timeout, or "no rows". It added two points on both sets, cost almost nothing, and never broke a right answer. A database can't be talked out of the facts.

So a model's grade is a second opinion, not a check. When the output is something you can run, test or compare against data, do that instead. I'd keep the model grader for jobs where there's nothing to run, like style. Even there, I'd want to see it disagree with the writer a few times before I trusted its PASS.

*The full write-up, with every table, the code and the tests, is in the [lab repo](https://github.com/hakmimi/ai-engineering-lab/tree/main/topics/05-evaluator-optimizer-text-to-sql).*

[^1]: Anthropic's cookbook page [Evaluator-optimizer](https://platform.claude.com/cookbook/patterns-agents-evaluator-optimizer), with [code](https://github.com/anthropics/claude-cookbooks/blob/main/patterns/agents/evaluator_optimizer.ipynb). The cookbook's loop has no round limit. Mine stops after three writes, which almost never mattered.

[^2]: BIRD Mini-Dev, CC BY-SA 4.0: a main set of 60 questions from 6 databases and a held-out set of 60 from the other 5. Writer and grader are `gpt-6-luna`, the big model is `gpt-6.1-sol`, not Claude. Each setup ran 3 times, and the whole thing cost $3.83.

[^3]: Asked "how many students are enrolled at the State Special School in Fremont?", the correct query returns two rows, one per school. The grader said "how many" wants one number, and the writer added them up. Fair point, but wrong by the benchmark's rule.

[^4]: Same prompts and code; only the grader model changed. I didn't push the teacher to think harder, or to write its own query first and compare. That might do better.

[^5]: On the main set it was close to a tie. Part of that is BIRD's strict rule: a query that returns one extra column counts as wrong, and the small model writes more of those.
