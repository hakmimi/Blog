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

Before a data bot writes a single line of SQL, it has to answer a harder question: out of hundreds of tables, which ones hold the answer? LinkedIn and Pinterest both solve it the same way. Search for the 20 closest tables, then let an LLM pick the 7 a query needs[^1]. Neither shows how often that works on questions anyone else can check. I tested it on 971 tables and 332 questions with a public answer key. The LLM step is worth a lot. But the LLM was never the weak link. Search was. And the cheapest fix was following the foreign keys.

## The test

I used LiveSQLBench-Large from the BIRD team: 18 company-style databases, 971 tables with messy names on purpose, and 332 analyst questions. In the archaeology database, `fundflux` is where the money came from. Snowflake had already listed which tables each question needs, so I never wrote the answers myself[^2].

I put all 971 tables in one pool, like one big warehouse. A question counts as **found** only if *every* table it needs was handed over. One missing table means the SQL can't be right.

## What the tests found

| Setup (held-out set) | All tables found |
|---|---|
| Embedding search, 7 closest tables | 22% |
| Search 20, LLM picks 7 | 45% |
| + column descriptions on each table | 55% |
| + Pinterest's LLM summaries instead | 61% |
| Descriptions + 3 tables joined by foreign key | 75% |
| Summaries + 3 tables joined by foreign key | 78% |
| Control: descriptions + next 3 tables from search | 58% |

![Bar chart of held-out questions where every needed table was found: keyword search 1%, embedding search 22%, LLM picks 45%, with descriptions 55%, and 75–78% after adding 3 tables joined by foreign key.](/Blog/charts/text-to-sql-table-retrieval.svg)

The main set showed the same steps, a few points lower.

**LinkedIn's claim holds.** Letting an LLM pick doubled the result, and it costs well under a tenth of a cent per question. Pinterest's summaries are a nice bonus. They make shorter cards than full descriptions, so the pick costs half as much and does better. Writing all 971 summaries cost $0.19, once.

## The LLM keeps what it's shown

The surprise was how little the LLM lost. When all the needed tables were in the 20 it was shown, it nearly always kept them in its 7. On the held-out set, 49% of questions had every table in the 20, and 45% still had them after the pick. With descriptions, it was 55% and 55%.

So the limit was search. In about 4 questions out of 10, at least one needed table never made it into the 20. A smarter picker can't fix that. The table isn't there to pick.

It's easy to see which tables go missing. Questions that need one table were found 100% of the time once the LLM picks. Questions that need three or more, which is most of the held-out set, only 30%. The extra tables are usually there for a join. A table that links scans to sites doesn't look anything like "which dig sites have the best scan quality?", so search never ranks it.

## The schema knows what search doesn't

But the schema knows. So I added one step after the pick: hand over 3 more tables that are joined to the picked ones by a foreign key. No extra call, no extra cost. That took "all found" from 55% to 75%, and to 78% on top of the summaries[^3].

To check it was the joins and not just "more tables", the control added the next 3 tables from search instead. That got 58%. Three tables chosen by the schema were worth seven times as much as three chosen by similarity.

## Measure the whole set, not the share

One more thing I'd change in how people report this. With descriptions, recall on the held-out set was 80%, which sounds great. But only 55% of questions got every table they needed. Recall tells you how much of the answer you found. "All found" tells you how often you can write the query. Only one of those matters to the person asking.

## What I'd do

If I were building a SQL bot, I'd keep the "search, then LLM picks" step. I'd spend my effort on search, not the picker, and let the schema add the join tables that search will never find. Embeddings are good at finding tables that look like the question. They're bad at finding the tables that hold the question together.

*The full write-up, with every table, the code and the tests, is in the [lab repo](https://github.com/hakmimi/ai-engineering-lab/tree/main/topics/06-text-to-sql-table-retrieval).*

[^1]: LinkedIn's [Practical text-to-SQL for data analytics](https://www.linkedin.com/blog/engineering/ai/practical-text-to-sql-for-data-analytics) and Pinterest's [How we built Text-to-SQL at Pinterest](https://medium.com/pinterest-engineering/how-we-built-text-to-sql-at-pinterest-30bad30dabff). LinkedIn's recall graph has no numbers on it, and its test set is about 130 private questions.

[^2]: [LiveSQLBench-Large](https://huggingface.co/datasets/birdsql/livesqlbench-large-v1) (BIRD team, CC BY 4.0) and Snowflake's [SQL-Schema-Retrieval](https://huggingface.co/datasets/Snowflake/SQL-Schema-Retrieval). Main set: 173 questions from 9 databases, which I could tune on. Held-out set: 159 from the other 9. The picker is `gpt-6-luna`, the embeddings `text-embedding-3-small`. The whole topic cost $2.21.

[^3]: 75% and 78% are within about 5 questions, so I'd call them a tie. The summaries-plus-joins run came after I'd seen the other results. Also, 971 tables isn't millions, and every column here has a good description. A real warehouse could do worse.
