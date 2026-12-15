---
title: "Where the light is"
description: "LinkedIn's text-to-SQL searches for 20 tables and lets an LLM pick 7, and calls the list size worth tuning without giving a number. On 971 tables, showing the LLM 30 instead of 20 raised the questions that got every table from 55% to 63% on held-out databases. Hybrid keyword-plus-embedding search found less than embeddings alone, so I never paid to run it."
pubDatetime: 2026-12-24T10:00:00+02:00
tags: ["evals", "retrieval", "sql"]
source: ["linkedin"]
articles:
  - publisher: "LinkedIn"
    title: "Practical text-to-SQL for data analytics"
    url: "https://www.linkedin.com/blog/engineering/ai/practical-text-to-sql-for-data-analytics"
    date: 2024-12-09
topics: ["12-table-search-livesql"]
verdict: holds # TODO(yitzhak): confirm verdict
keyResult: "Search 30 instead of 20: 55% → 63% of questions got every table" # TODO(yitzhak): confirm
series: "text-to-sql"
draft: false
---

There's an old joke. A policeman finds a drunk man on his hands and knees under a streetlight, looking for his keys. The policeman helps for a while, finds nothing, and asks if he's sure he lost them here. "No," says the man. "I lost them in the park." So why look here? "Because this is where the light is."

The joke goes back at least to the 1920s, and there's an older version where the folk hero Nasreddin hunts for a lost ring in his yard, because there's more light out there than in the house[^1]. Scientists borrowed it for a real habit: we look where it's easy to look, not where the answer is. One philosopher called it "the principle of the drunkard's search."

It's a joke about people. But it describes some AI systems really well.

<figure>
  <img src="/Blog/images/posts/streetlights-fog.jpg" alt="A foggy street at night, where streetlights light up a parked car and a patch of road and leave the rest in darkness" width="1280" height="854" loading="lazy" />
  <figcaption>Light where the lamps are, darkness everywhere else. Photo: <a href="https://commons.wikimedia.org/wiki/File:Street_parking_at_night_in_fog_with_illuminated_lampposts_creating_a_mysterious_atmosphere.jpg">Shixart1985</a>, <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a>.</figcaption>
</figure>

<p class="pivot">My table search had been looking under the streetlight.</p>

## The model was fine. The list wasn't.

In November I [tested how text-to-SQL bots find tables](/Blog/posts/text-to-sql-table-retrieval/). Before a bot can write a query, it has to pick the right tables out of hundreds. LinkedIn does it in two steps: search for the 20 tables closest to the question, then let an LLM pick the 7 the query needs[^2].

The LLM step was good. It almost always kept the right tables when they were in front of it. The trouble was that often they weren't. On databases I hadn't tuned anything on, all the needed tables were in the search's top 20 for only **55%** of questions. The model was searching under the light, and the light was too small.

LinkedIn's own write-up names "how many items to retrieve" as something to tune. It doesn't say what number it landed on, or how much it mattered. So I tried the two obvious fixes:

- **A bigger light.** Show the LLM 30 tables instead of 20. Same model, same prompt, one number changed.
- **A second light.** Search two ways at once: by meaning, with embeddings, and by keyword, with a classic method called BM25. Then mix the two rankings. This is called hybrid search, and it sounds like it can't hurt.

Everything else stayed the same as last time: 971 tables from 18 databases, and the same 332 questions, split into a main set and a held-out set on different databases[^3]. A question counts as a win only if every table it needs gets handed over.

![The levels: search, a longer list, hybrid search, and a control for the foreign-key trick.](../../assets/images/table-search-livesql/process-diagram.png)

## Measure the light before you pay for the search

Here's the step I'm most glad I did. Before spending anything, I checked how often each search's list held every needed table at all. No LLM, no cost, just counting. I call it the search ceiling, because no picker can beat it. If the table isn't in the list, the model can't choose it.

On the held-out databases:

| Search | Top 20 | Top 30 | Top 40 |
|---|---|---|---|
| Embeddings | 55% | 65% | 74% |
| Hybrid | 45% | 56% | 62% |
| Keywords alone | 18% | 23% | 27% |

![How often each search's top 20, 30 and 40 hold every needed table, held-out set. Embeddings 55/65/74%, hybrid 45/56/62%, keywords 18/23/27%.](../../assets/images/table-search-livesql/ceiling-by-list-size.svg)

That table surprised me. Hybrid search was worse than embeddings alone, at every list size, on both sets. Keyword search found so little on these table names that mixing it in pushed good results further down the list. A second light, it turned out, can make the first one dimmer.

So I didn't run the hybrid versions. Hybrid top 20 held every needed table for only 45% of held-out questions. That's below the 55% the old setup actually got, so it couldn't win, however good the picker. I'd planned to spend money finding that out. A free count told me first.

## Thirty beat twenty

The bigger light worked. On the held-out databases, the questions that got every table went from **55%** to **63%**. On the main set, from **52%** to **60%**. Eight points on both, about 13 questions each[^4].

![Share of questions that got every needed table, by setup, on the main and held-out sets.](../../assets/images/table-search-livesql/all-found-by-level.svg)

And the picker didn't waste the extra room. The 30-table list held everything for 65% of held-out questions, and the LLM handed all of it over for 63%. It almost never made up a table name. The bottleneck really was the list, not the model.

The gain was biggest on the hardest questions, the ones that need three tables or more. Those went from 38% to 51%. That makes sense: the more tables a question needs, the more chances one of them sits at position 25.

It isn't free. A longer list means a longer prompt. On held-out, a question cost $0.00209 instead of $0.00149, and took 11.4 seconds instead of 10.5. That's 40% more money, but on a fraction of a cent.

## The extra slots weren't the trick

Last time, my best result came from following foreign keys, the links a database keeps between related tables. After the LLM picked its tables, I added 3 more that were joined to them. That took held-out results to 78%.

But that version handed over 10 tables, not 7. So was it the joins, or just having 3 more slots? I'd wondered about that ever since. This time I tested it: the same picks, plus the next 3 tables from search instead.

The answer was clear. Three joined tables: **78%**. Three more from search: **64%**. Without either: 61%. The extra slots added 2 or 3 points. The joins added 11 to 17[^5]. On the questions that need three tables or more, it was 70% against 52%.

The joins don't widen the light. They follow a map. Search guesses which tables look like the question. A foreign key says which tables are actually connected to the ones you already found.

## What I'd do before building table search

**Measure the ceiling first.** It's free, and it sets the limit for everything that comes after. Here it told me hybrid search couldn't win before I'd spent a cent on it.

**Try a bigger list before a cleverer search.** I changed one number, from 20 to 30, and gained 8 points. The picker kept almost all of it. That's the cheapest upgrade in this whole series.

**Don't assume hybrid is better.** Mixing in keyword search sounds safe. On cryptic table names, it found too little to help, and it dragged good results down.

**Use the links the database already has.** Foreign keys beat the same number of extra tables from search, by a wide margin, on the questions that span several tables.

## What this doesn't show

I want to be upfront about one thing. These are the same 332 questions as last time, and I came up with these ideas after seeing last time's results. There was no fresh held-out set. Every setting was fixed before any run, and nothing was tuned, but the held-out questions weren't unseen.

The old numbers are last time's saved runs from November, and the new ones ran in December, with the same model, prompt and code. I didn't check the answer key by hand, and neither did the earlier post, so nobody has. And this is only about finding tables. No SQL was written or run. LinkedIn's own setup, models and test questions are private, so this is a public benchmark standing in for it.

Back to the man under the streetlight. The joke works because he knows the keys aren't there. My model didn't. It did a good job with the light it had, every time, and that's what made the problem easy to miss. If your picker looks perfect, check what it was never shown. Sometimes the fix is just a bigger light.

_The full write-up, with every table, the code and the tests, is in the [lab repo](https://github.com/hakmimi/ai-engineering-lab/tree/main/topics/12-table-search-livesql)._

[^1]: From Wikipedia's [Streetlight effect](https://en.wikipedia.org/wiki/Streetlight_effect) article. The phrase "the principle of the drunkard's search" is Abraham Kaplan's, from _The Conduct of Inquiry_ (1964).

[^2]: LinkedIn, [Practical text-to-SQL for data analytics](https://www.linkedin.com/blog/engineering/ai/practical-text-to-sql-for-data-analytics). Its words: "After retrieving the top 20 tables via EBR, we employ a LLM re-ranker to select the top 7 tables for query writing." It uses embedding search only and shows no numbers for the list size.

[^3]: Tables from [LiveSQLBench-Large](https://huggingface.co/datasets/birdsql/livesqlbench-large-v1) (BIRD team). The answer key, which tables each question needs, is Snowflake's [SQL-Schema-Retrieval](https://huggingface.co/datasets/Snowflake/SQL-Schema-Retrieval). Main set: 173 questions on 9 databases. Held-out: 159 questions on the other 9. The model is `gpt-6-luna` with `text-embedding-3-small` embeddings, as last time. Each paid version ran 3 times. The hybrid mix is reciprocal rank fusion with k = 60; other keyword setups might do better.

[^4]: One question is worth 0.6 points. The share of needed tables found rose from 80% to 84% on held-out and from 68% to 74% on main. Before the runs, Claude, the AI I build these with, guessed 60% for the longer list on held-out; it got 63%. The new runs cost $1.13 in total.

[^5]: Held-out: 61% plain, 64% with 3 from search, 78% with 3 joined. Main: 57%, 59%, 68%. The joined version still beats the longer list, though it hands over 10 tables, not 7.
