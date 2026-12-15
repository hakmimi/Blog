---
title: "To find the right tables, follow the foreign keys"
description: "LinkedIn and Pinterest find tables for text-to-SQL the same way: search for 20, let an LLM pick 7. On 971 tables and 332 questions with a public answer key, the LLM step doubled the questions that got every table, and following foreign keys took it to 75-78%. The LLM was never the weak link; search was."
pubDatetime: 2026-11-15T10:00:00+02:00
tags: ["evals", "retrieval", "sql"]
source: ["linkedin", "pinterest"]
articles:
  - publisher: "LinkedIn"
    title: "Practical text-to-SQL for data analytics"
    url: "https://www.linkedin.com/blog/engineering/ai/practical-text-to-sql-for-data-analytics"
    date: 2024-12-09
  - publisher: "Pinterest"
    title: "How we built Text-to-SQL at Pinterest"
    url: "https://medium.com/pinterest-engineering/how-we-built-text-to-sql-at-pinterest-30bad30dabff"
    date: 2024-04-02
topics: ["06-text-to-sql-table-retrieval"]
verdict: partly # TODO(yitzhak): confirm verdict
keyResult: "Following foreign keys: 55% → 75% of questions got every table" # TODO(yitzhak): confirm
series: "text-to-sql"
draft: false
---

Before a data bot writes any SQL, it has to find the right tables. LinkedIn and Pinterest do it the same way: search for the 20 closest tables, then let an LLM pick the 7 a query needs[^1]. Neither shows how often that works on questions anyone else can check. So I tested it on 971 tables and 332 questions with a public answer key[^2]. The LLM step works well. Search was the weak link, and the best fix was following the foreign keys.

## The LLM keeps what it's shown

Plain search found every needed table for only 22% of held-out questions. Letting an LLM pick 7 of the closest 20 doubled that to 45%, and adding table descriptions or Pinterest's summaries took it to 55–61%. That costs well under a tenth of a cent per question.

![Bar chart of held-out questions where every needed table was found: keyword search 1%, embedding search 22%, LLM picks 45%, with descriptions 55%, and 75–78% after adding 3 tables joined by foreign key.](/Blog/charts/text-to-sql-table-retrieval.svg)

The surprise was how little the LLM lost. When all the needed tables were in the 20 it was shown, it nearly always kept them. In about 4 questions out of 10, at least one needed table never made it into the 20. A smarter picker can't fix that.

## The schema knows what search doesn't

The tables search misses are usually the ones that are only there for a join. A table that links scans to sites doesn't look anything like "which dig sites have the best scan quality?". But the schema knows they're linked.

So after the pick, I added 3 tables joined to the picked ones by a foreign key. That took the held-out set from 55% to 75%, and to 78% with Pinterest's summaries. Adding the next 3 tables from search instead only got 58%.

Search is good at finding tables that look like the question. The schema finds the tables that hold the question together. I'd use both.

*The full write-up, with every table, the code and the tests, is in the [lab repo](https://github.com/hakmimi/ai-engineering-lab/tree/main/topics/06-text-to-sql-table-retrieval).*

[^1]: LinkedIn's [Practical text-to-SQL for data analytics](https://www.linkedin.com/blog/engineering/ai/practical-text-to-sql-for-data-analytics) and Pinterest's [How we built Text-to-SQL at Pinterest](https://medium.com/pinterest-engineering/how-we-built-text-to-sql-at-pinterest-30bad30dabff).

[^2]: [LiveSQLBench-Large](https://huggingface.co/datasets/birdsql/livesqlbench-large-v1) (BIRD team, CC BY 4.0), with Snowflake's [SQL-Schema-Retrieval](https://huggingface.co/datasets/Snowflake/SQL-Schema-Retrieval) as the answer key. The picker is `gpt-6-luna`. 971 tables isn't millions, and these have good descriptions, so a real warehouse could do worse. The whole thing cost $2.21.
