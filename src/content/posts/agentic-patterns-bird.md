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

My last experiment found an AI agent making the same mistake.

You've heard the advice: start with a fixed workflow, and only reach for a free agent when you have to. Safe Software's guide puts it plainly: "In most cases, an agentic workflow will provide better reliability and reproducibility than an AI agent"[^3]. I've read that line so many times that I stopped noticing it never comes with numbers. So I went and got some.

I built the guide's five patterns, from a single prompt up to a loop where one model grades another's work. Then I built a free agent and gave it three tools: look at a database, run a SQL query, and give an answer. Everyone got the same 120 questions from my [grader post](/Blog/posts/evaluator-optimizer/)[^4].

The guide was right. On questions none of them had seen before, every workflow got 57 to 61% right. The agent got 45%. That's too big a gap to be luck[^5]. The agent was also the least steady: ask it the same question three times, and you often got different answers.

![Bar chart of held-out results: every workflow got 57–61% right against the free agent's 45%, and gave the same answer in all 3 runs 78–92% of the time against its 61%.](/Blog/charts/agentic-patterns-bird.svg)

But the agent didn't lose because it was dumb. It had a way to check its work, and it almost never used it.

## One error, 35 times

Most of its failures were the same failure. The table list it started from shows names like `superhero.superhero`, meaning "the superhero table in the superhero database". That's a label, not a real table name. The agent copied it into its queries anyway, and 35 of its answers broke with "no such table".

That was the agent's gust lock, and honestly, it surprised me. I gave it a tool to run its queries exactly so it could catch this kind of thing. It was allowed ten steps and used fewer than two on average. Three times out of four it answered straight away. Of the 35 broken answers, it had tested none[^6]. It didn't try and fail. It never looked.

With those table names fixed, 29 of the 35 would have been right, putting the agent level with the workflows. That's a what-if, not the score. The score is 45%.

And to be frank, part of the blame is mine. I gave the agent those `database.table` names so it would start on equal terms with the workflows. I helped set the trap, and it walked straight in.

## The structure was the checklist

None of the workflows made this mistake, and not because they were smarter. One step picked the database, and the next one saw the real table definitions. The workflow left no room for the error, the same way a checklist leaves no room to skip the controls. The agent had more freedom, and that included the freedom to be careless.

**Freedom to check is not checking.** If you build an agent, don't just grade its final answers. Watch what it actually does with its tools[^7].

So has the AI world learned what the Army learned in 1935? Anthropic, at least, wrote it down. Its guide to building agents says an agent should get "ground truth" from its environment at each step, like the result of running code[^8]. In one case, its team changed a tool to always require full file paths, and the model then "used this method flawlessly". They fixed the tool, not the model.

The Army didn't fix the Model 299 by finding better pilots either. If I built my agent again, I'd do the same: make running the query a step it can't skip. I haven't tested that yet. But the biggest gap in this experiment came down to one error message, repeated 35 times.

_The full write-up, with every table, the code and the tests, is in the [lab repo](https://github.com/hakmimi/ai-engineering-lab/tree/main/topics/09-agentic-patterns-bird)._

[^1]: The crash and the B-17's story are from Wikipedia's [Boeing B-17 Flying Fortress](https://en.wikipedia.org/wiki/Boeing_B-17_Flying_Fortress) article.

[^2]: "The usual story" because it's disputed. Wikipedia's [Checklist](https://en.wikipedia.org/wiki/Checklist) article calls the link widely accepted, but notes the story's fame may owe a lot to Atul Gawande's _The Checklist Manifesto_.

[^3]: Safe Software's [AI Agentic Workflows: Tutorial & Best Practices](https://fme.safe.com/guides/ai-agent-architecture/ai-agentic-workflows/).

[^4]: [BIRD](https://bird-bench.github.io/) Mini-Dev (Li et al.), CC BY-SA 4.0: 60 main-set questions on 6 databases, where I wrote the prompts, and 60 held-out questions on 5 other databases, run once with nothing changed. All 11 sat in one warehouse, so every system first had to find the right one. Every role is `gpt-6-luna`. The agent could take up to 10 steps.

[^5]: One question is worth about 1.7 points, and repeat runs moved by up to 7, so a 12–16 point gap is real. Same answer in all three runs: 92% of held-out questions for the evaluator-optimizer, about 61% for the agent.

[^6]: 77% of held-out answers came with no check at all, only 3% came after a test query, and the agent used 1.4 steps on average. With the table names allowed, it would have scored 61%, and "same answer in all three runs" would have gone from 61% to 83%. I didn't fix the prompt and run again, since that would be tuning on the held-out set.

[^7]: The guide also says agents "generally increase the latency". Mine was one of the fastest, at about 5 seconds a question, because it rarely took a second step. And the patterns barely helped: the plain single prompt did as well as any of them. On the main set, where I wrote the prompts, the workflows got 51–55% and the agent 49%, mostly noise.

[^8]: Anthropic, [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents), December 2024. My agent wasn't Claude, but the advice is about agents in general.
