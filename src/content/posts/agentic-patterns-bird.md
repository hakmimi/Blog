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

On 30 October 1935, during the US Army Air Corps' competition for a new bomber, Boeing's Model 299 took off, stalled, and spun into the ground. The command pilot, Major Ployer Peter Hill, and Boeing's chief test pilot, Leslie Tower, both died[^1].

Nothing was wrong with the plane. Its gust lock, the clamp that holds the control surfaces still while a plane is parked, was still on. Two Army pilots and Boeing's own chief test pilot were on board. Any of them could have checked the controls. Nobody did.

The Army didn't decide it needed better pilots. The usual story is that it got a checklist instead: a short card that turns "remember to check" into a step you can't skip[^2]. The plane lost the competition, but the Army ordered more anyway. It became the B-17, and 12,731 were built.

My last experiment found an AI agent making the same kind of mistake.

"Start with a workflow, use a free agent only when you must." I've read that advice so many times that I'd stopped asking for the proof. Safe Software's guide says it plainly: "In most cases, an agentic workflow will provide better reliability and reproducibility than an AI agent"[^3]. It shows no numbers, so I built its five patterns, from a single call to an evaluator-optimizer loop, and a free agent with tools, and ran them all on the same 120 text-to-SQL questions as in my [grader post](/Blog/posts/evaluator-optimizer/)[^4]. The agent got three tools: describe a database, run a SQL query, and answer. It could take up to 10 steps.

The workflows won. On the held-out questions, the ones I ran once without changing anything, every workflow got 57–61% right and the agent got 45%. One question is worth about 1.7 points, and repeat runs moved by up to 7, so a 12–16 point gap is real. The agent was also the least steady. The evaluator-optimizer gave the same answer in all three runs on 92% of held-out questions, the agent on about 61%. The guide was right, on both counts.

![Bar chart of held-out results: every workflow got 57–61% right against the free agent's 45%, and gave the same answer in all 3 runs 78–92% of the time against its 61%.](/Blog/charts/agentic-patterns-bird.svg)

But the agent didn't lose because it was dumb. It had a way to check its work, and it almost never used it.

## One error, 35 times

When I looked at why the agent lost, it was mostly one thing. The table list it started from shows names like `superhero.superhero`, meaning "the superhero table in the superhero database". That's a label, not something SQLite understands. On the held-out set, 35 of the agent's final queries used that form and failed with "no such table".

That was the agent's gust lock. It had a tool that would have shown the error in a second. It answered 77% of held-out questions straight away, without a single check. Only 3% of its answers came after a test query. It used 1.4 steps on average, out of the 10 it was allowed. And of the 35 answers that failed on table names, it had run none before answering.

I re-ran the agent's stored queries offline with those names allowed. 29 of the 35 would have been right, and the agent would have scored 61%, level with the workflows[^5]. That what-if isn't the result. The result is 45%. But it shows where the gap came from.

## The structure was the checklist

No workflow made this mistake, and not because they were smarter. The router only names a database, and the writer only sees real `CREATE TABLE` text, so there was never a fake table name to copy. Their structure didn't leave room for the error, the way a checklist doesn't leave room to skip the controls. The agent had more freedom, and that included the freedom to be careless.

**Freedom to check is not checking.** It's tempting to treat a tool as a safety net: give the agent a way to test its work, and it will. Mostly, it won't. If you build an agent, measure what it actually does with its tools, not just its final answer.

The patterns themselves barely fired: the plain single prompt did as well as any of them, because a pattern only helps if the failure it fixes shows up in your data. And the guide's claim that agents are slower didn't hold, for the same reason. The agent rarely took a second step, so at about 5 seconds a question it was one of the fastest[^6].

So I'd measure "the same answer twice" on its own, next to accuracy. A system that's right 55% of the time, but differently each run, is very hard to trust or debug. The Army didn't fix the Model 299 by finding better pilots, and I wouldn't fix this agent by finding a better model. If I built it again, I'd start where the Army did: make running the query a step it can't skip, then measure whether that closes the gap. The headline gap in this whole experiment came down to one error message, repeated 35 times.

_The full write-up, with every table, the code and the tests, is in the [lab repo](https://github.com/hakmimi/ai-engineering-lab/tree/main/topics/09-agentic-patterns-bird)._

[^1]: The crash and the B-17's story are from Wikipedia's [Boeing B-17 Flying Fortress](https://en.wikipedia.org/wiki/Boeing_B-17_Flying_Fortress) article. The contract went to the Douglas B-18.

[^2]: "The usual story" because it's disputed. Wikipedia's [Checklist](https://en.wikipedia.org/wiki/Checklist) article calls the link widely accepted, but notes the word is far older and that the story's fame may owe a lot to Atul Gawande's _The Checklist Manifesto_.

[^3]: Safe Software's [AI Agentic Workflows: Tutorial & Best Practices](https://fme.safe.com/guides/ai-agent-architecture/ai-agentic-workflows/), with partial LangGraph code. It also says agents "generally increase the latency" and use more tokens.

[^4]: [BIRD](https://bird-bench.github.io/) Mini-Dev (Li et al.), CC BY-SA 4.0: 60 main-set questions on 6 databases, where I wrote the prompts, and 60 held-out questions on 5 other databases, run once with nothing changed. All 11 sat in one warehouse, so every system first had to find the right one. Every role is `gpt-6-luna`. The agent calls tools by writing tags, not with native function calling. The whole topic cost about $1.

[^5]: Same answer in all three runs would have gone from 61% to 83%. The trap is partly my setup: the agent got the `database.table` list so it would start equal with the router. I didn't fix the prompt and run again, since that would be tuning on the held-out set.

[^6]: On the main set, where I wrote the prompts, the workflows got 51–55% and the agent 49%, mostly noise.
