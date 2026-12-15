---
title: "Text-to-SQL usually fails at the writing, not the tables"
description: "Uber's QueryGPT scores its text-to-SQL two ways, finding the tables itself or being handed the right ones, but never prints the gap. On 120 BIRD questions over a 75-table warehouse, a table agent found every table 87-92% of the time, and 3 of 4 wrong answers had every table they needed. And 'the query runs' said yes to 95% of wrong answers."
pubDatetime: 2026-11-18T10:00:00+02:00
tags: ["evals", "sql", "agents"]
source: ["uber"]
articles:
  - publisher: "Uber"
    title: "QueryGPT"
    url: "https://www.uber.com/lb/en/blog/query-gpt/"
    date: 2024-09-19
topics: ["07-text-to-sql-where-it-breaks"]
verdict: not-shown # TODO(yitzhak): confirm verdict
keyResult: "3 of 4 wrong answers had every table they needed" # TODO(yitzhak): confirm
series: "text-to-sql"
draft: false
---

Everyone building text-to-SQL seems to agree that the hard part is finding the right tables. Uber, LinkedIn and Pinterest all built a step just for that. Uber even describes the right test for it: run the bot once finding the tables itself, and once with the right tables handed over. The gap is what table search costs you[^1]. They just never print the numbers. So I ran it. On a 75-table warehouse, the table finder was rarely the problem. Three of four wrong answers had every table they needed, and the writer got them wrong anyway.

## The test

Uber's QueryGPT is a chain of small agents. One picks a business area, one proposes tables, one trims wide tables, and only then is the query written. To check it, Uber logs whether each query runs, whether it returns rows, and an LLM score of how similar it is to the correct query. None of those is "the answer is right", so I checked that too.

I used the same 120 BIRD questions as in my [grader post](/Blog/posts/evaluator-optimizer/), with all 75 tables of its 11 databases in one list[^2]. Then I showed the same writer three things:

- every table of the question's own database,
- only the tables the correct query reads (Uber's "handed over" flow),
- only the tables a table agent picked from all 75 (Uber's real flow).

## What the tests found

| The writer is shown | Right, main set | Right, held-out set |
|---|---|---|
| Every table of its database | 52% | 56% |
| Only the right tables (handed over) | 58% | 57% |
| The tables the agent picked | 53% | 58% |

![Bar chart of answers right: handing the writer only the right tables gave 58% against 52% on the main set, and 57% against 56% on the held-out set.](/Blog/charts/text-to-sql-where-it-breaks.svg)

| Check | Main set | Held-out set |
|---|---|---|
| Agent picked every right table | 87% | 92% |
| Wrong answers that still had every table | 75% | 80% |
| "The query runs" passes a wrong answer | 94% | 95% |
| "It returns rows" passes a wrong answer | 87% | 88% |
| LLM similarity score passes a wrong answer | 35% | 26% |

**Handing over the right tables barely helped:** +6 points on the main set, +1 on the held-out set. One question is about 1.7 points, and repeats of the same setup moved by up to 7. So neither gain is a clear effect. Even with the right tables in hand, the writer was wrong on 42–43% of questions.

**The table agent was good at its job.** Reading one-line cards for all 75 tables in a single call, it never picked a table from the wrong database, and never made one up. Its version landed level with the other two. The extra step didn't hurt. It just added a call and about three seconds.

## Most wrong answers had every table

That's really the answer. The mistakes were in the SQL, not in the search. About 20 questions per set were wrong at every level, in every repeat. For those, which tables the writer saw made no difference at all.

Even the agent's misses were fuzzy. For a Formula 1 question about drivers "and the lap number", it picked `lapTimes`, while the correct query gets the lap from `results`. For a question about hemoglobin "at the time of the examination", it added the `Examination` table, the writer used it, and the answer went wrong. Both are picks a person might make from reading the question.

## "It runs" says yes to almost everything

The other half of Uber's eval is the signals they log, and these were the bigger surprise. Nearly every wrong query ran and returned rows. Those two checks catch broken SQL and nothing else. A wrong query looks perfectly healthy.

The LLM similarity score did much better. On the held-out set, it flagged three of four wrong answers and kept 88% of the right ones[^3]. But it still called 60 wrong answers out of 233 "the same as the correct query". It's a decent cheap filter. It isn't a replacement for running the query and comparing rows with a known answer.

## What I'd do

I don't think this means Uber and the others are wrong. In my [last post](/Blog/posts/text-to-sql-table-retrieval/), on 971 tables that all looked alike, search really was the weak link. Here, on 75 tables from 11 very different databases, with clean names like `formula_1.races`, the right area was easy to spot. At Uber's scale of many thousands of tables, finding them may well be the hard part.

But it depends on the warehouse, and you don't have to guess. Uber's split, "given the right tables" next to "find them yourself", took one extra run and answered the question directly. Any team can run it on their own data before deciding where to spend their effort. Just don't score it with "the query runs", or most of your wrong answers will look fine.

*The full write-up, with every table, the code and the tests, is in the [lab repo](https://github.com/hakmimi/ai-engineering-lab/tree/main/topics/07-text-to-sql-where-it-breaks).*

[^1]: Uber's [QueryGPT](https://www.uber.com/lb/en/blog/query-gpt/) write-up. I tested a similar step from LinkedIn and Pinterest in [my last post](/Blog/posts/text-to-sql-table-retrieval/).

[^2]: [BIRD](https://bird-bench.github.io/) Mini-Dev (the BIRD-SQL team), CC BY-SA 4.0. Main set: 60 questions from 6 databases, where I looked and set things. Held-out set: 60 from the other 5, run once with nothing changed. Writer, agent and judge are all `gpt-6-luna`, so a stronger writer might shift the balance toward tables. Each level ran 3 times, and the whole topic cost $0.41.

[^3]: I counted a score of 0.9 or more as "good". That line was picked on the main set and kept for the held-out set.
