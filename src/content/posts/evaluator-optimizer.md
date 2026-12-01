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
draft: false
---

Anthropic's evaluator-optimizer pattern says you get better answers if one model grades another model's work and sends it back until it passes. I tested it on 120 text-to-SQL questions where the right answer is known. The grader said PASS to almost every wrong query, and the loop added nothing. If you can run the output, run it. Don't ask a model what it thinks of it.

The pattern is simple[^1]. A writer model produces an answer. A grader model reads it and says PASS, NEEDS_IMPROVEMENT or FAIL, with feedback. If it isn't PASS, the writer tries again with the feedback. The cookbook shows this on one example, a small Python class, and the grader only reads the code. We see the loop run. We never see whether the grade was right.

That's the part I wanted to check. SQL is a good place to do it, because "right" isn't a matter of taste: you run the query and compare its rows with the rows of a known-correct query. I took 120 questions from BIRD, a public text-to-SQL benchmark with real databases and answer keys written by its authors[^2]. Then I compared one try against three loops: the cookbook's loop, a loop where code just runs the query and reports errors, and a loop where the grader also sees the rows the query returned.

## The grader agrees with almost everything

None of the grading loops moved accuracy by more than two points. One try got 54% on the main set and 59% on the held-out set. The grading loops landed between 52% and 58%. With 60 questions per set, one question is about 1.7 points, so that's noise.

The reason is that the grader almost never disagreed. When it only read the SQL, it said PASS to 87% of wrong queries on the main set and 94% on the held-out set. When it also saw the rows, it was 81–82%. So a PASS meant the answer was right only 53–59% of the time, which is the writer's own hit rate. The grade carried no information at all.

It wasn't free, either. The grading loops took twice as long and cost twice as much as one try. And sometimes they did harm: the grader asked to change a query that was already right on 3–7% of right answers on the main set, and 11–14% on the held-out set.

## Reading can't see the data

One question shows why. Q758 asks for the hair colour of the human superhero who is 185 cm tall. The hint says `race = 'human'`. The database stores `Human`, and SQLite cares about case.

In one run, the writer used `'Human'`, which was right. The grader compared the query with the hint, asked for `'human'`, and the writer obeyed. Right became wrong, and then the grader said PASS. In the loop that just runs the query, the opposite happened. The writer used `'human'`, the query returned no rows, and that empty result alone made it try a case-blind match. Wrong became right.

A grader that only reads can check the query against the text. It can't check it against the data. When the text is wrong, it will enforce the mistake.

## The grader has opinions, not answers

I read every answer the loops broke, expecting silly mistakes. Mostly they weren't. The grader was enforcing a reasonable reading of the question that the answer key didn't share. Asked "how many students are enrolled at the State Special School in Fremont?", the correct query returns two rows, one per school. The grader said "how many" wants one number, and the writer added them up[^3]. That's a fair point. It's also wrong by the benchmark's rule.

So the loop doesn't pull answers toward the truth. It pulls them toward what the grader thinks is true. Those are only the same thing if the grader is better than the writer, which is the whole question.

## What about a smarter grader?

The obvious fix is a teacher: let the small model write and a big model grade. I tried that after seeing the first results[^4], and it didn't help. The big model said PASS to wrong queries 85–94% of the time, about as often as the small one. Its typical review was five output tokens, usually just the word `PASS`. The same model that gets 71% on the held-out set when it writes the query barely looked at someone else's.

That big model was the one thing that clearly worked. Writing alone, it beat the small model by 12 points on the held-out set, 71% against 59%[^5]. It costs about ten times more per question, which is still under a fifth of a cent. As a grader, it cost three-quarters as much and added nothing. If you're going to pay for the smart model, pay it to write.

## Run it, don't grade it

The only feedback that helped for free came from the database itself: an error, a timeout, or "no rows". That loop added two points on both sets, cost almost nothing extra, and never broke a right answer. It's not much, but it's real, because a database can't be talked out of the facts.

The cookbook names two signs that the pattern fits: answers clearly get better with feedback, and the model can give useful feedback. Neither held here. I think the general lesson is that a model's grade is a second opinion, not a check. When the output is something you can run, test, or compare against data, do that instead. I'd save the model grader for jobs where there's nothing to run, like style, and even there I'd want to see it disagree with the writer a few times before I trusted its PASS.

*The full write-up, with every table, the code and the tests, is in the [lab repo](https://github.com/hakmimi/ai-engineering-lab/tree/main/topics/05-evaluator-optimizer-text-to-sql).*

[^1]: Anthropic's cookbook page [Evaluator-optimizer](https://platform.claude.com/cookbook/patterns-agents-evaluator-optimizer), with [code](https://github.com/anthropics/claude-cookbooks/blob/main/patterns/agents/evaluator_optimizer.ipynb). The cookbook's loop has no round limit. Mine stops after three writes, which almost never mattered: nearly every question ended with a PASS.

[^2]: BIRD Mini-Dev, CC BY-SA 4.0. I drew a main set of 60 questions from 6 databases, which I was allowed to tune on, and a held-out set of 60 from the other 5, which I never tuned on. The writer and grader are `gpt-6-luna` and the bigger model is `gpt-6.1-sol`, not Claude. Each setup ran 3 times, and the whole thing cost $3.83. The setup, code, tests and full tables are in the [lab repo](https://github.com/hakmimi/ai-engineering-lab/tree/main/topics/05-evaluator-optimizer-text-to-sql).

[^3]: The other broken answers were similar. In Q604 the grader insisted on the hint's formula, `SUM(UpVotes) / COUNT(UserId)`, where the answer key used `AVG()`, which skips empty values. In Q412 it asked for a wider match on card types than the key used. BIRD's answer key has real quirks, and they hurt a grader that trusts the hint most of all.

[^4]: Same prompts and code as the first loops; only the grader model changed. Still, they weren't in the original plan. I also didn't push the teacher to think harder, or to write its own query first and then compare. That might well do better.

[^5]: On the main set it was close to a tie, 57% against 54%. Part of that is BIRD's strict rule: a query that returns one extra column counts as wrong, and the small model writes more of those. With extra columns forgiven, the grading loops still stayed within three points of one try.
