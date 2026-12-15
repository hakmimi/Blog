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

In 1931, a draughtsman named Harry Beck, recently laid off from the London Underground's signals office, sat down and redrew the Tube map[^1].

The old maps tried to be accurate. They showed where the stations really were, how far apart, how the lines really bent. Beck thought passengers didn't care about any of that. Underground, you can't see the distances anyway. What you need to know is which line goes where, and where you can change.

So he drew it like an electrical circuit. Straight lines, 45-degree angles, stations spaced more or less evenly. Connections, not geography. The Underground's publicity department first turned it down as too radical, because it didn't show the real distances. A trial run of 500 copies went out in 1932. In 1933 it went out in the hundreds of thousands, and it was reprinted within a month.

<figure>
  <img src="/Blog/images/posts/harry-beck-plaque.jpg" alt="A round blue plaque on a white wall reading: Harry Beck, designer of the 1933 London Underground map, lived here 1936 to 1960" width="1024" height="684" loading="lazy" />
  <figcaption>Harry Beck's blue plaque in Finchley, London. Photo: <a href="https://commons.wikimedia.org/wiki/File:Harry_Beck_blue_plaque_-_geograph.org.uk_-_7929822.jpg">N Chadwick</a>, <a href="https://creativecommons.org/licenses/by-sa/2.0/">CC BY-SA 2.0</a>.</figcaption>
</figure>

<p class="pivot">My table search had a map of looks. The database had a map of links.</p>

## The first question a SQL bot has to answer

Before a data bot writes a single line of SQL, it has to answer a harder question: out of hundreds of tables, which ones hold the answer?

LinkedIn and Pinterest both solve it the same way. Search for the 20 tables closest to the question, then let an LLM pick the 7 a query needs[^2]. It's a sensible design, and neither of them shows how often it works on questions anyone else can check.

So I tested it. LiveSQLBench-Large, from the BIRD team, has 18 company-style databases, 971 tables with messy names on purpose, and 332 analyst questions. In the archaeology database, `fundflux` is where the money came from. Snowflake had already listed which tables each question needs, so I never wrote the answers myself[^3].

I put all 971 tables in one pool, like one big warehouse. And I set a strict rule: a question counts as **found** only if _every_ table it needs gets handed over. One missing table means the SQL can't be right.

## The LLM step works

LinkedIn's idea holds up. On the held-out databases, plain embedding search, taking the 7 closest tables, found everything for **22%** of questions. Searching for 20 and letting the LLM pick 7 doubled that, to **45%**. Adding column descriptions to each table took it to **55%**. Pinterest's trick of using LLM-written table summaries instead got **61%**.

![Bar chart of held-out questions where every needed table was found: keyword search 1%, embedding search 22%, LLM picks 45%, with descriptions 55%, and 75–78% after adding 3 tables joined by foreign key.](/Blog/charts/text-to-sql-table-retrieval.svg)

The LLM step costs well under a tenth of a cent per question. Pinterest's summaries are a nice bonus: they make shorter cards than full descriptions, so the pick costs half as much and does better. Writing all 971 summaries cost $0.19, once. The main set showed the same steps, a few points lower.

## The LLM was never the weak link

The surprise was how little the LLM lost. When all the needed tables were in the 20 it was shown, it nearly always kept them in its 7. On the held-out set, 49% of questions had every table in the 20, and 45% still had them after the pick. With descriptions, it was 55% and 55%.

So the limit was search. In about 4 questions out of 10, at least one needed table never made it into the 20. A smarter picker can't fix that. The table isn't there to pick.

And it's easy to see which tables go missing. Questions that need one table were found 100% of the time once the LLM picks. Questions that need three or more, which is most of the held-out set, only 30%. The extra tables are usually there for a join. A table that links scans to dig sites doesn't look anything like "which dig sites have the best scan quality?", so search never ranks it.

That's the old Tube map problem. Search ranks tables by how much they look like the question. It's a map of looks. But the tables that hold a query together are the junctions, and junctions don't look like anything.

## The schema knows what search doesn't

The database already has Beck's map. Foreign keys are exactly that: a record of which tables connect to which.

So I added one step after the pick: hand over 3 more tables that are joined to the picked ones by a foreign key. No extra call, no extra cost. That took "all found" from 55% to **75%**, and to **78%** on top of Pinterest's summaries[^4].

I wanted to be sure it was the joins and not just "more tables". So a control added the next 3 tables from search instead. That got **58%**. Three tables chosen by the schema were worth seven times as much as three chosen by similarity. Honestly, I didn't expect a gap that big from something so cheap. It was the best result of the whole test, and it cost nothing.

## Measure the whole set, not the share

One more thing I'd change in how people report this. With descriptions, recall on the held-out set was 80%, which sounds great. But only 55% of questions got every table they needed.

Recall tells you how much of the answer you found. "All found" tells you how often you can actually write the query. Only one of those matters to the person asking. An 80% recall is a map with one station in five missing. You can't get home on it.

## What I'd take from it

**Keep the "search, then LLM picks" step.** It doubled the result, for a fraction of a cent.

**Spend your effort on search, not the picker.** The picker kept almost everything it was shown. The tables it missed were never shown to it.

**Let the schema add the join tables.** Foreign keys found the tables search never would, at no cost, and beat the same number of tables from search by 17 points.

**Report "all found", not recall.** Recall hides the one missing table that makes the query impossible.

This is 971 tables, not millions, and every column here has a good description. A real warehouse could do worse. And the summaries-plus-joins run came after I'd seen the other results, so treat 78% as a tie with 75%.

Embeddings are good at finding tables that look like the question. They're bad at finding the tables that hold the question together. Beck would have understood. When you need to get from here to there, the shape of the city doesn't matter much. The connections do.

_The full write-up, with every table, the code and the tests, is in the [lab repo](https://github.com/hakmimi/ai-engineering-lab/tree/main/topics/06-text-to-sql-table-retrieval)._

[^1]: From Wikipedia's [Harry Beck](https://en.wikipedia.org/wiki/Harry_Beck) article. It notes that by some accounts Beck was never formally commissioned for the map, and some writers think earlier maps by George Dow partly inspired it.

[^2]: LinkedIn's [Practical text-to-SQL for data analytics](https://www.linkedin.com/blog/engineering/ai/practical-text-to-sql-for-data-analytics) and Pinterest's [How we built Text-to-SQL at Pinterest](https://medium.com/pinterest-engineering/how-we-built-text-to-sql-at-pinterest-30bad30dabff). LinkedIn's recall graph has no numbers on it, and its test set is about 130 private questions.

[^3]: [LiveSQLBench-Large](https://huggingface.co/datasets/birdsql/livesqlbench-large-v1) (BIRD team, CC BY 4.0) and Snowflake's [SQL-Schema-Retrieval](https://huggingface.co/datasets/Snowflake/SQL-Schema-Retrieval). Main set: 173 questions from 9 databases, which I could tune on. Held-out set: 159 from the other 9. The picker is `gpt-6-luna`, the embeddings `text-embedding-3-small`. The whole topic cost $2.21.

[^4]: 75% and 78% are within about 5 questions, so I'd call them a tie. The summaries-plus-joins run came after I'd seen the other results. Also, 971 tables isn't millions, and every column here has a good description. A real warehouse could do worse.
