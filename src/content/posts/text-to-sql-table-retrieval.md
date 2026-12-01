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
draft: false
---

Before a data bot writes a single line of SQL, it has to answer a harder question: out of hundreds of tables, which ones hold the answer? LinkedIn and Pinterest both solve this the same way. Search for the 20 closest tables, then let an LLM pick the 7 a query needs[^1]. I tested it on 971 tables and 332 questions with a public answer key. It works, and the LLM step is worth a lot. But the LLM was never the weak link. Search was. And the cheapest fix wasn't a better search at all. It was following the foreign keys.

LinkedIn's post describes SQL Bot, their tool for asking data questions in plain English over a warehouse with millions of tables. They say finding the right tables is harder than writing the query. Their graph shows recall going up as they add an LLM pick, table descriptions and example queries, but it has no numbers on it, and the test set is about 130 private questions. Pinterest adds one twist: an LLM first writes a short summary of every table, and the search runs on those. Neither company shows how often the whole thing works on questions anyone else can check.

So I used LiveSQLBench-Large from the BIRD team: 18 company-style databases, 971 tables with messy names on purpose (in the archaeology database, `fundflux` is where the money came from), and 332 analyst questions. Snowflake had already turned the benchmark's correct queries into a list of which tables each question needs, so I never wrote the answers myself[^2]. I put all 971 tables in one pool, like one big warehouse, and counted a question as found only if *every* table it needs was handed over. One missing table means the SQL can't be right.

## The LLM pick doubles it

Plain embedding search, taking the 7 closest tables, found every needed table for only 22% of the held-out questions. Letting an LLM pick 7 out of the closest 20 doubled that to 45%. Adding column descriptions to each table's card took it to 55%, and Pinterest's summaries to 61%. The main set showed the same steps, a few points lower.

So LinkedIn's claim holds on public data, and it's cheap. The LLM step costs well under a tenth of a cent per question. Pinterest's summaries are a nice bonus: they make shorter cards than full descriptions, so the pick costs half as much and does better. Writing all 971 summaries cost $0.19, once.

## The LLM keeps what it's shown

The surprise was how little the LLM lost. When all the needed tables were in the 20 it was shown, it nearly always kept them all in its 7. On the held-out set, 49% of questions had every table in the 20, and 45% still had them after the pick. With descriptions, it was 55% and 55%.

So the limit was search. In about 4 questions out of 10, at least one needed table never made it into the 20. You can't improve that by making the picker smarter. The table isn't there to pick.

It's easy to see which tables go missing. Questions that need one table were easy: 100% once the LLM picks. Questions that need three or more, which is most of the held-out set, were found only 30% of the time. The extra tables in those questions are usually there for a join. A table that links scans to sites doesn't look anything like "which dig sites have the best scan quality?", so search never ranks it.

## The schema knows what search doesn't

But the schema knows. So I added one step after the pick: hand over 3 more tables that are joined to the picked ones by a foreign key. No extra call, no extra cost. On the held-out set that took "all found" from 55% to 75%. On top of Pinterest's summaries, it reached 78%, the best of anything I tried[^3].

To check it was the joins and not just "more tables", I ran a control that added the next 3 tables from search instead. That got 58%. Three tables chosen by the schema were worth seven times as much as three chosen by similarity.

I'd known this might help before I built it, since I'd checked how often the needed tables were linked by a foreign key. That's exactly why the control was there. Still, I was surprised by how big the gap was.

## Measure the whole set, not the share

One more thing I'd change in how people report this. With descriptions, recall on the held-out set was 80%, which sounds great. But only 55% of questions got every table they needed. Recall tells you how much of the answer you found. "All found" tells you how often you can write the query. Only one of those matters to the person asking.

If I were building a SQL bot, I'd keep the "search, then LLM picks" step, spend my effort on search instead of the picker, and let the schema add the join tables that search will never find. Embeddings are good at finding tables that look like the question. They're bad at finding the tables that hold the question together.

*The full write-up, with every table, the code and the tests, is in the [lab repo](https://github.com/hakmimi/ai-engineering-lab/tree/main/topics/06-text-to-sql-table-retrieval).*

[^1]: LinkedIn's [Practical text-to-SQL for data analytics](https://www.linkedin.com/blog/engineering/ai/practical-text-to-sql-for-data-analytics) and Pinterest's [How we built Text-to-SQL at Pinterest](https://medium.com/pinterest-engineering/how-we-built-text-to-sql-at-pinterest-30bad30dabff). Pinterest says its table search hit rate was 40% before adding table documentation, but doesn't give the final number.

[^2]: [LiveSQLBench-Large](https://huggingface.co/datasets/birdsql/livesqlbench-large-v1) (BIRD team, CC BY 4.0) and Snowflake's [SQL-Schema-Retrieval](https://huggingface.co/datasets/Snowflake/SQL-Schema-Retrieval). The main set was 173 questions from 9 databases, which I could tune on, and the held-out set 159 from the other 9. The held-out questions need more tables on average (3.1 against 2.3), so I compare levels within a set. The picker is `gpt-6-luna`, the embeddings are `text-embedding-3-small`. The whole topic cost $2.21.

[^3]: The two are within 3 points, about 5 questions, so I'd call them a tie. The summaries-plus-joins version came after I'd seen the other results and has no control of its own. Also worth saying: 971 tables isn't millions, every column here has a good description written by the BIRD team, and there were no example queries to help search. A real warehouse could do worse on all three counts.
