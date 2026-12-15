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

During the Second World War, a statistician named Abraham Wald worked with the Statistical Research Group at Columbia University. One of the problems he took on sounds simple. Planes came back from missions full of bullet holes. Where should the armour go[^1]?

The obvious answer is: where the holes are. Count the damage on the planes that came back, and reinforce the places that get hit most.

Wald's point was that those planes were the wrong sample. They were the ones that made it home. The places where they had holes were places a plane could be hit and survive. The planes hit somewhere else didn't come back to be counted. So if you only look at the damage you can see, you'll armour the parts that were never the problem.

It's called survivorship bias now. I like the story because it's not really about planes. It's about checking where things actually break, before deciding where to spend.

<figure>
  <img src="/Blog/images/posts/survivorship-bias-plane.png" alt="A drawing of a twin-engine bomber seen from above, with red dots marking bullet holes on the wings, tail and middle of the body, but none on the engines or cockpit" width="1280" height="954" loading="lazy" />
  <figcaption>An illustration of the damage on planes that came back, loosely based on Wald's report. Image: <a href="https://commons.wikimedia.org/wiki/File:Survivorship-bias.svg">Martin Grandjean, McGeddon, US Air Force</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.</figcaption>
</figure>

<p class="pivot">Everyone was armouring the table search. I wanted to see where text-to-SQL actually gets hit.</p>

## The part everyone builds

Everyone building text-to-SQL seems to agree that the hard part is finding the right tables. Uber, LinkedIn and Pinterest all built a step just for that. It makes sense: if the query needs a table the bot never saw, it can't be right.

Uber's QueryGPT is a chain of small agents. One picks a business area, one proposes tables, one trims wide tables, and only then is the query written[^2]. And Uber even describes the right test for it: run the bot once finding the tables itself, and once with the right tables handed over. The gap between the two is what table search costs you.

They just never print the numbers. So I ran the test.

## Three ways to see the tables

I used the same 120 BIRD questions as in my [grader post](/Blog/posts/evaluator-optimizer/), with all 75 tables of its 11 databases in one list[^3]. Then I gave the same writer three different views:

- every table of the question's own database;
- only the tables the correct query reads, which is Uber's "handed over" flow;
- only the tables a table agent picked from all 75, which is Uber's real flow.

If table-finding is where it breaks, handing over the right tables should make a big difference.

## It barely moved

With every table of its database, the writer got **52%** right on the main set and **56%** on held-out. Handed exactly the right tables: **58%** and **57%**. With the agent's picks: **53%** and **58%**.

![Bar chart of answers right: handing the writer only the right tables gave 58% against 52% on the main set, and 57% against 56% on the held-out set.](/Blog/charts/text-to-sql-where-it-breaks.svg)

Handing over the perfect tables bought 6 points on the main set and 1 on held-out. One question is about 1.7 points, and repeats of the same setup moved by up to 7. So neither gain is a clear effect. Even with the right tables in hand, the writer was wrong on 42–43% of questions.

The table agent was good at its job, too. Reading one-line cards for all 75 tables in a single call, it picked every right table for **87%** of main-set questions and **92%** of held-out ones. It never picked a table from the wrong database, and never made one up. Its version landed level with the other two. The extra step didn't hurt. It just added a call and about three seconds.

## The holes were in the writing

Here's the number that settles it. Of the wrong answers, **75%** on the main set and **80%** on held-out had every table they needed. Three out of four times, the writer had everything in front of it and still wrote the wrong SQL.

About 20 questions per set were wrong at every level, in every repeat. For those, which tables the writer saw made no difference at all. That's where the plane was actually getting hit.

Even the agent's misses were fuzzy. For a Formula 1 question about drivers "and the lap number", it picked `lapTimes`, while the correct query gets the lap from `results`. For a question about hemoglobin "at the time of the examination", it added the `Examination` table, the writer used it, and the answer went wrong. Both are picks a person might make from reading the question.

## The checks that look at survivors

The other half of Uber's write-up is the signals it logs to judge its queries: does the query run, does it return rows, and an LLM score of how similar it is to the correct query. None of those is "the answer is right", so I checked them against the answer key.

This was the part that genuinely surprised me. "The query runs" passed **94–95%** of wrong answers. "It returns rows" passed **87–88%**. Nearly every wrong query ran and returned rows. Those two checks catch broken SQL and nothing else. A wrong query looks perfectly healthy.

The LLM similarity score did much better. On the held-out set it let through only 26% of wrong answers and kept 88% of the right ones[^4]. But it still called 60 wrong answers out of 233 "the same as the correct query". It's a decent cheap filter. It isn't a replacement for running the query and comparing rows with a known answer.

## What I'd take from it

**Find out where it breaks before you decide where to build.** Uber's own split, "given the right tables" next to "find them yourself", took one extra run and answered the question directly. Any team can run it on their own data.

**On a small, clean warehouse, the writing is the hard part.** Here, 3 of 4 wrong answers had every table they needed. The effort belongs in the writer.

**Don't score with "it runs".** Most wrong queries run and return rows. Compare rows with a known answer, or at least use a similarity check, and know how much it lets through.

**It depends on the warehouse.** In my [last post](/Blog/posts/text-to-sql-table-retrieval/), on 971 tables that all looked alike, search really was the weak link. Here, on 75 tables from 11 very different databases, with clean names like `formula_1.races`, the right area was easy to spot. At Uber's scale of many thousands of tables, finding them may well be the hard part.

I don't think Uber and the others are wrong to build table search. I think they're armouring where they've seen damage. The only way to know where your planes are going down is to look at the ones that didn't come back: the wrong answers, checked against a key, one by one.

_The full write-up, with every table, the code and the tests, is in the [lab repo](https://github.com/hakmimi/ai-engineering-lab/tree/main/topics/07-text-to-sql-where-it-breaks)._

[^1]: From Wikipedia's [Survivorship bias](https://en.wikipedia.org/wiki/Survivorship_bias) article. Wald's memo estimated how vulnerable each part of an aircraft was from the damage on planes that returned. Its sources include a paper titled "The Legend of Abraham Wald", a hint that the popular telling may be tidier than what happened.

[^2]: Uber's [QueryGPT](https://www.uber.com/lb/en/blog/query-gpt/) write-up. I tested a similar step from LinkedIn and Pinterest in [my last post](/Blog/posts/text-to-sql-table-retrieval/).

[^3]: [BIRD](https://bird-bench.github.io/) Mini-Dev (the BIRD-SQL team), CC BY-SA 4.0. Main set: 60 questions from 6 databases, where I looked and set things. Held-out set: 60 from the other 5, run once with nothing changed. Writer, agent and judge are all `gpt-6-luna`, so a stronger writer might shift the balance toward tables. Each level ran 3 times, and the whole topic cost $0.41.

[^4]: I counted a score of 0.9 or more as "good". That line was picked on the main set and kept for the held-out set. On the main set it let through 35% of wrong answers.
