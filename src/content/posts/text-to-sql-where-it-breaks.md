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

Everyone building text-to-SQL seems to agree that the hard part is finding the right tables. Uber even describes the right test: run the bot once finding the tables itself, and once with the right tables handed over[^1]. They just never print the numbers. So I ran it, on a 75-table warehouse[^2]. Three of four wrong answers had every table they needed. The writing was the weak part.

## The tables were rarely the problem

Handing the writer exactly the right tables gave +6 points on the main set and +1 on the held-out set, which is about noise. Even with the right tables, the writer was wrong on 42–43% of questions.

![Bar chart of answers right: handing the writer only the right tables gave 58% against 52% on the main set, and 57% against 56% on the held-out set.](/Blog/charts/text-to-sql-where-it-breaks.svg)

The table agent was good at its job. It picked every right table 87–92% of the time, and never chose a table from the wrong database. Of its wrong answers, 75–80% had every right table. And about 20 questions per set were wrong in every setup and every run, whichever tables the writer saw.

## "It runs" says yes to almost everything

Uber also logs whether the query runs and whether it returns rows. Those said yes to 87–95% of wrong answers. They catch broken SQL and nothing else. An LLM score of how similar a query is to the correct one did much better, but it still passed a quarter to a third of the wrong answers.

None of this means Uber is wrong. In my [last post](/Blog/posts/text-to-sql-table-retrieval/), on 971 tables that all looked alike, search really was the weak link. It depends on the warehouse. Uber's split shows you which one you have, with one extra run. Just don't score it with "the query runs".

*The full write-up, with every table, the code and the tests, is in the [lab repo](https://github.com/hakmimi/ai-engineering-lab/tree/main/topics/07-text-to-sql-where-it-breaks).*

[^1]: Uber's [QueryGPT](https://www.uber.com/lb/en/blog/query-gpt/) write-up.

[^2]: 60 + 60 questions from [BIRD](https://bird-bench.github.io/) Mini-Dev, CC BY-SA 4.0, with all 11 databases in one list. Everything runs on `gpt-6-luna`, 3 times per setup, for $0.41 in total. 75 tables from very different databases is an easy warehouse.
