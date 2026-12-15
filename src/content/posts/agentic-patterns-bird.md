---
title: "Freedom to check is not checking"
description: "Safe Software's guide says fixed agentic workflows are more reliable and reproducible than a free AI agent, but shows no numbers. On 120 BIRD text-to-SQL questions, every workflow beat the agent on new databases (57-61% right vs 45%) and gave the same answer more often. Most of the gap came from queries the agent never ran before answering."
pubDatetime: 2026-11-25T10:00:00+02:00
tags: ["agents", "workflows", "sql"]
source: ["safe"]
articles:
  - publisher: "Safe Software"
    title: "AI Agentic Workflows: Tutorial & Best Practices"
    url: "https://fme.safe.com/guides/ai-agent-architecture/ai-agentic-workflows/"
    date: 2025-05-14
topics: ["09-agentic-patterns-bird"]
verdict: holds # TODO(yitzhak): confirm verdict
keyResult: "Workflows 57–61% vs agent 45% on new databases" # TODO(yitzhak): confirm
series: "text-to-sql"
draft: false
---

"Start with a workflow, use a free agent only when you must." Safe Software's guide says fixed workflows are more reliable and give the same answer more often than an agent[^1]. It shows no numbers. So I built its five patterns and a free agent with tools, on the same text-to-SQL questions[^2]. The workflows won. But not because the agent was dumb. It had a tool to test its queries, and it almost never used it.

## One error, 35 times

On the held-out set, the agent was right 45% of the time and every workflow 57–61%. The agent was also the least steady: it gave the same answer in all three runs for 61% of questions, against 78–92% for the workflows.

![Bar chart of held-out results: every workflow got 57–61% right against the free agent's 45%, and gave the same answer in all 3 runs 78–92% of the time against its 61%.](/Blog/charts/agentic-patterns-bird.svg)

Most of the gap came from one mistake. The agent wrote table names like `superhero.superhero`, which SQLite doesn't understand, and 35 of its queries failed on them. It had a tool to run a query first, and it ran none of those 35. Three times out of four it answered straight away.

## Structure kept the workflows safe

The workflows weren't smarter. Their structure just left no room for that mistake, since the writer only ever saw real table definitions. The agent had more freedom, including the freedom to be careless.

The patterns themselves barely did anything. The router never handed off, the planner never split a question, and a single plain prompt did as well as any of them.

So if you build an agent, measure what it actually does with its tools, not just its final answer. And measure whether it gives the same answer twice. That moved more than accuracy did here.

*The full write-up, with every table, the code and the tests, is in the [lab repo](https://github.com/hakmimi/ai-engineering-lab/tree/main/topics/09-agentic-patterns-bird).*

[^1]: Safe Software's [AI Agentic Workflows: Tutorial & Best Practices](https://fme.safe.com/guides/ai-agent-architecture/ai-agentic-workflows/).

[^2]: 60 + 60 questions from [BIRD](https://bird-bench.github.io/) Mini-Dev, CC BY-SA 4.0, on `gpt-6-luna`, 3 runs each, for about $1. The agent's table-name trap is partly my setup, since it got the same table list as the router. I didn't fix it and re-run, because that would be tuning on the held-out set.
