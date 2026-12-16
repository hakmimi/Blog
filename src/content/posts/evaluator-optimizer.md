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
corrections:
  - date: 2026-12-16
    note: "Reworded two sentences and the takeaway \"Spend on the writer, not the critic\" to stay closer to the evidence: the bigger writer gained 12 points on the held-out set and only 3 on the main set. No numbers changed."
draft: false
---

In the early 1900s, a horse named Hans could do arithmetic. Ask him to add, subtract or work out fractions, and he'd tap the answer with his hoof. He could tell the time and read a calendar. Asked what date the eighth of the month would be if it fell on a Tuesday, he tapped eleven times[^1].

People checked. In 1904 a commission of thirteen people watched Hans and found no trick. His owner, a maths teacher named Wilhelm von Osten, didn't even charge admission. He believed it.

Then, in 1907, Oskar Pfungst changed one thing. He made sure the person asking didn't know the answer. When Hans could see someone who knew, he got 89% right. When he couldn't, he got 6%.

Hans wasn't doing maths. He was watching the questioner. As his taps got close to the right number, the person asking tensed up, and on the last tap they relaxed. Hans stopped when they did. The commission had asked Hans and believed him. Pfungst tested him.

<figure>
  <img src="/Blog/images/posts/clever-hans-1904.jpg" alt="A black-and-white photo of a horse standing in a courtyard, surrounded by a crowd of men in straw hats" width="730" height="490" loading="lazy" />
  <figcaption>Clever Hans in front of a crowd, 1904. Photo: Karl Krall, <a href="https://commons.wikimedia.org/wiki/File:CleverHans.jpg">public domain</a>.</figcaption>
</figure>

<p class="pivot">I asked a model to grade another model's work. It was a commission, not a Pfungst.</p>

## The pattern

Anthropic's evaluator-optimizer pattern says you get better answers if one model grades another model's work and sends it back until it passes[^2]. A writer, a grader and a loop. The cookbook shows the loop running on one small Python class, but it never checks whether the grade was right.

That's the question I care about. A grader is only useful if its "pass" means something. So I tested it on SQL, where "right" isn't a matter of taste. You run the query and compare its rows with the rows of a query you know is correct.

I took 120 questions from BIRD, a public text-to-SQL benchmark with real databases and answer keys written by its authors[^3]. Half were a main set I could tune on, half a held-out set I never touched. Then I compared one try with three loops:

- the **cookbook loop**, where the grader reads the SQL;
- a **run loop**, where code just runs the query and reports errors;
- a **rows loop**, where the grader also sees the rows the query returned.

## The grader said yes to almost everything

The grading loops did nothing. One try with the small model got **54%** right on the main set and **59%** on held-out. The grading loops got 52–58%, at about twice the cost. With 60 questions per set, a gap this small is well within noise.

![Bar chart of held-out answers right: one try 59%, every grading loop 58–61%, and one try with the bigger model 71%.](/Blog/charts/evaluator-optimizer.svg)

The reason was simple, and it surprised me more than anything else in this series so far. The grader almost never disagreed. Reading only the SQL, it said PASS to **87%** of wrong queries on the main set and **94%** on held-out. Even seeing the rows, it was still 81–82%.

So a PASS meant "right" only 53–59% of the time, which is just the writer's own hit rate. On these questions, a PASS told me almost nothing I didn't already know. It was a horse tapping until somebody looked pleased.

And sometimes it did harm. The grader asked to change an answer that was already right on 3–7% of right answers on the main set, and 11–14% on held-out.

## Reading can't see the data

One question shows why. Q758 asks for the hair colour of the human superhero who is 185 cm tall. The hint says `race = 'human'`. The database stores `Human`, and SQLite cares about case.

In one run, the writer used `'Human'`, which was right. The grader compared it with the hint, asked for `'human'`, and the writer obeyed. Right became wrong, and then the grader said PASS.

In the run loop, the opposite happened. The writer used `'human'`, the query came back with no rows, and that empty result alone made it try a case-blind match. Wrong became right. Nobody had to be clever. The database just answered honestly.

A grader that only reads can check the query against the text, not against the data. When the text is wrong, it enforces the mistake. And most of the answers it broke weren't silly. The grader pushed a reasonable reading that the answer key didn't share[^4]. The loop doesn't pull answers toward the truth. It pulls them toward what the grader thinks is true.

## A smarter grader didn't help

The obvious fix is a better teacher: let the small model write and a big model grade. I tried it after seeing the first results[^5]. The big model said PASS to wrong queries 85–94% of the time, about as often as the small one. Its typical review was five output tokens, usually just the word `PASS`.

That same big model was the one thing that clearly worked, but as a writer. Alone, it got **71%** on held-out, 12 points ahead of the small one[^6]. It costs about ten times more per question, still under a fifth of a cent. If you're going to pay for the smart model, pay it to write.

## What I'd take from it

**If you can run it, run it.** The only feedback that helped for free came from the database itself: an error, a timeout, or "no rows". It added two points on both sets, cost almost nothing, and never broke a right answer. A database can't be talked out of the facts.

**A model's grade is a second opinion, not a check.** Before you trust a grader's PASS, find out how often it says PASS to wrong answers. Mine did it nearly nine times out of ten.

**Make the grader disagree before you believe it agrees.** A grader that never pushes back isn't checking anything. I'd keep model graders for jobs where there's nothing to run, like style, but I'd want to see them say no a few times first.

**Try a better writer first.** The big model as a grader added nothing. The big model as a writer added 12 points on the held-out set, and only 3 on the main set.

Pfungst didn't need a smarter horse, or a smarter commission. He needed one test where the answer couldn't leak through the person asking. For SQL, that test already exists. You run the query.

_The full write-up, with every table, the code and the tests, is in the [lab repo](https://github.com/hakmimi/ai-engineering-lab/tree/main/topics/05-evaluator-optimizer-text-to-sql)._

[^1]: From Wikipedia's [Clever Hans](https://en.wikipedia.org/wiki/Clever_Hans) article, including the 1904 commission, Pfungst's 1907 study and its numbers: 50 of 56 right when Hans could see a questioner who knew the answer, 2 of 35 when he couldn't. Some critics note Pfungst never reproduced wrong answers on demand, and von Osten was never persuaded.

[^2]: Anthropic's cookbook page [Evaluator-optimizer](https://platform.claude.com/cookbook/patterns-agents-evaluator-optimizer), with [code](https://github.com/anthropics/claude-cookbooks/blob/main/patterns/agents/evaluator_optimizer.ipynb). The cookbook's loop has no round limit. Mine stops after three writes, which almost never mattered.

[^3]: BIRD Mini-Dev, CC BY-SA 4.0: a main set of 60 questions from 6 databases and a held-out set of 60 from the other 5. Writer and grader are `gpt-6-luna`, the big model is `gpt-6.1-sol`, not Claude. Each setup ran 3 times, and the whole thing cost $3.83.

[^4]: Asked "how many students are enrolled at the State Special School in Fremont?", the correct query returns two rows, one per school. The grader said "how many" wants one number, and the writer added them up. Fair point, but wrong by the benchmark's rule.

[^5]: Same prompts and code; only the grader model changed. I didn't push the teacher to think harder, or to write its own query first and compare. That might do better.

[^6]: On the main set it was close to a tie, 57% against 54%. Part of that is BIRD's strict rule: a query that returns one extra column counts as wrong, and the small model writes more of those.
