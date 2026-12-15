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

"Start with a workflow, use a free agent only when you must." I've read that advice so many times that I'd stopped asking for the proof. Safe Software's guide says it plainly: "In most cases, an agentic workflow will provide better reliability and reproducibility than an AI agent"[^1]. It shows no numbers, so I built its five patterns and a free agent with tools, and ran them all on the same text-to-SQL questions. The workflows won. But not because the agent was dumb. It had a tool to test its queries, and it almost never used it.

## The test

The guide's five patterns are a single call, routing (with an optional handoff to a person), parallel calls with a vote, an orchestrator that splits the task between workers, and an evaluator-optimizer loop. Against them it sets the AI agent, a model with tools that decides its own steps.

I used the same 120 BIRD questions as in my [grader post](/Blog/posts/evaluator-optimizer/), with all 11 databases in one warehouse, so every pattern first has to find the right database[^2]. Every workflow used the same SQL writer. The agent got three tools: describe a database, run a SQL query, and answer. It could take up to 10 steps, and it started with the same table list as the router.

## What the tests found

| | Right, main set | Right, held-out set | Same answer in all 3 runs |
|---|---|---|---|
| The five workflow patterns | 51–55% | 57–61% | 70–92% |
| Free agent with tools | 49% | 45% | 61–62% |

![Bar chart of held-out results: every workflow got 57–61% right against the free agent's 45%, and gave the same answer in all 3 runs 78–92% of the time against its 61%.](/Blog/charts/agentic-patterns-bird.svg)

**On new data, the workflows won.** One question is about 1.7 points, and repeats moved by up to 7, so the 12–16 point gap on the held-out set is real. On the main set, the gap was mostly noise.

**The agent was also the least steady.** The evaluator-optimizer gave the same answer on 92% of held-out questions, the agent on about 61%. So the guide's rule held, on both counts.

## One error, 35 times

When I looked at why the agent lost, it was mostly one thing. The table list shows names like `superhero.superhero`, meaning "the superhero table in the superhero database". That's a label, not something SQLite understands. On the held-out set, 35 of the agent's final queries used that form and failed with "no such table". No workflow ever did this, because the router only names a database and the writer only sees real `CREATE TABLE` text.

The agent could have caught every one of those. It had a tool for exactly that. But:

- 77% of its held-out answers came straight away, without a single check.
- Only 3% ran a test query first.
- It used 1.4 steps on average, out of 10 allowed.
- Of the 35 answers that failed on table names, it had run none before answering.

Out of curiosity, I re-ran the agent's stored queries offline with those names allowed. 29 of the 35 would have been right, and the agent would have scored 61%, level with the workflows[^3]. That what-if isn't the result. The result is 45%. But it shows where the gap came from.

## Structure kept the workflows safe

I think this is the real reason the guide's advice works, at least here. The workflows weren't smarter. Their structure just didn't leave room for that mistake. The agent had more freedom, and that included the freedom to be careless.

It's tempting to think of a tool as a safety net: give the agent a way to test its work, and it will. Mostly, it won't. If you build an agent, measure what it actually does with its tools, not just its final answer.

## The patterns barely fired

The other surprise was how little the patterns themselves did. The router never handed off to a person. The orchestrator kept every question whole. The evaluator passed the first query most of the time. Three parallel writers mostly gave one answer. And the plain single prompt did as well as any of them. A pattern only helps if the failure it fixes actually shows up in your data.

The guide's other claim, that agents are slower, didn't hold either, for the same reason. The agent rarely took a second step, so it was one of the fastest, at about 5 seconds a question. Everything cost less than a tenth of a cent per question.

## What I'd do

I'd measure "the same answer twice" on its own, next to accuracy. A system that's right 55% of the time, but differently each run, is very hard to trust or debug. And I'd look at the failures, not just the score. The headline gap in this whole experiment came down to one error message, repeated 35 times.

*The full write-up, with every table, the code and the tests, is in the [lab repo](https://github.com/hakmimi/ai-engineering-lab/tree/main/topics/09-agentic-patterns-bird).*

[^1]: Safe Software's [AI Agentic Workflows: Tutorial & Best Practices](https://fme.safe.com/guides/ai-agent-architecture/ai-agentic-workflows/), with partial LangGraph code. It also says agents "generally increase the latency" and use more tokens.

[^2]: [BIRD](https://bird-bench.github.io/) Mini-Dev (Li et al.), CC BY-SA 4.0: 60 main-set questions on 6 databases, where I wrote the prompts, and 60 held-out questions on 5 other databases, run once with nothing changed. Every role is `gpt-6-luna`. The agent calls tools by writing tags, not with native function calling. The whole topic cost about $1.

[^3]: Same answer in all three runs would have gone from 61% to 83%. The trap is partly my setup: the agent got the `database.table` list so it would start equal with the router. I didn't fix the prompt and run again, since that would be tuning on the held-out set.
