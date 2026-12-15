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

Anthropic's evaluator-optimizer pattern is simple: one model writes an answer, a second model grades it, and the first one rewrites until the grade is PASS[^1]. The cookbook shows it running, but never checks whether the grade is right. So I tested it on 120 text-to-SQL questions with known answers. The grader said PASS to almost every wrong query, and the loop added nothing. If you can run the output, run it.

## The grader agrees with almost everything

SQL is a good test, because "right" isn't a matter of taste. You run the query and compare its rows with those of a known-correct query[^2]. One try got 54% on the main set and 59% on the held-out set. The grading loops landed within two points of that, which is noise.

![Bar chart of held-out answers right: one try 59%, every grading loop 58–61%, and one try with the bigger model 71%.](/Blog/charts/evaluator-optimizer.svg)

The reason is that the grader almost never disagreed. Reading the SQL, it said PASS to 87–94% of wrong queries. Seeing the result rows too, it was 81–82%. So a PASS meant the answer was right only 53–59% of the time, which is just the writer's own hit rate. And the loop took twice the time and money to tell me that.

## Reading can't see the data

One question shows why. The hint said `race = 'human'`, but the database stores `Human`. In one run the writer got it right. The grader compared the query with the hint, asked for `'human'`, and the writer obeyed. Right became wrong, and then the grader said PASS.

Most of the right answers the loop broke were like this. The grader wasn't careless. It just had its own idea of right. So the loop pulls answers toward what the grader thinks, not toward the truth.

## Pay the big model to write

A bigger model as the grader didn't help either. It said PASS to wrong queries 85–94% of the time, usually in a single word. But the same model writing alone beat the small one by 12 points on the held-out set (71% against 59%), still for under a fifth of a cent a question.

The only feedback that helped for free came from the database itself: an error, a timeout or "no rows". That added two points and never broke a right answer. A model's grade is a second opinion, not a check. When you can run, test or compare the output, do that instead.

*The full write-up, with every table, the code and the tests, is in the [lab repo](https://github.com/hakmimi/ai-engineering-lab/tree/main/topics/05-evaluator-optimizer-text-to-sql).*

[^1]: Anthropic's cookbook page [Evaluator-optimizer](https://platform.claude.com/cookbook/patterns-agents-evaluator-optimizer). Its example is a small Python class, and the grader only reads the code.

[^2]: 60 + 60 questions from BIRD Mini-Dev (CC BY-SA 4.0): a main set I could tune on, and a held-out set on other databases. Models are `gpt-6-luna` and `gpt-6.1-sol`, not Claude. Each setup ran 3 times, for $3.83 in total.
