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

<figure>
  <img src="/Blog/images/posts/b17-in-flight.jpg" alt="A silver B-17 bomber in flight against dark storm clouds" width="1280" height="853" loading="lazy" />
  <figcaption>A B-17, the plane the Model 299 became, at an airshow in Midland, Texas, in 1997. Photo: <a href="https://commons.wikimedia.org/wiki/File:B-17_Flying_Fortress_-_Flickr_-_Triple-green.jpg">Thomas Vogt</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</figcaption>
</figure>

<p class="pivot">My last experiment found an AI agent making the same mistake.</p>

You've heard the advice: start with a fixed workflow, and only reach for a free agent when you have to. Safe Software's guide puts it plainly: "In most cases, an agentic workflow will provide better reliability and reproducibility than an AI agent"[^3]. I've read that line so many times that I stopped noticing it never comes with numbers. So I went and got some.

First, the difference, since the words get mixed up. In a workflow, you decide the steps in code, and the model fills in each one. In an agent, the model decides its own steps: what to look at, what to try, and when it's done. A workflow is a recipe. An agent is a cook you trust to figure it out.

I built the guide's five patterns, from a single prompt up to a loop where one model grades another's work. In between, one sends each question to the right database, one has three writers vote on an answer, and one has a manager split it into parts. Then I built a free agent and gave it three tools: look at a database, run a SQL query, and give an answer. Everyone got the same 120 questions from my [grader post](/Blog/posts/evaluator-optimizer/): plain-English questions about real databases, where the job is to write the SQL that answers them[^4].

The guide was right. On questions none of them had seen before, every workflow got 57 to 61% right. The agent got 45%. That's too big a gap to be luck[^5]. The agent was also the least steady: ask it the same question three times, and you often got different answers.

That second number matters more than it looks. Most people test an AI system once and read the score. But a system that's right half the time, and a different half each run, is very hard to trust. You can't even tell whether a fix worked, or you just got a luckier run. So I count "same answer three times in a row" next to accuracy, and I'd suggest you do too.

![Bar chart of held-out results: every workflow got 57–61% right against the free agent's 45%, and gave the same answer in all 3 runs 78–92% of the time against its 61%.](/Blog/charts/agentic-patterns-bird.svg)

But the agent didn't lose because it was dumb. It had a way to check its work, and it almost never used it.

## One error, 35 times

Most of its failures were the same failure. The table list it started from shows names like `superhero.superhero`, meaning "the superhero table in the superhero database". That's a label, not a real table name. The agent copied it into its queries anyway, and 35 of its answers broke with "no such table". You can see it in the error rate: a fifth of the agent's answers were queries that didn't even run. No workflow went above 3%.

That was the agent's gust lock, and honestly, it surprised me. I gave it a tool to run its queries so it could catch this kind of thing. It was allowed ten steps and used fewer than two on average. Three times out of four it answered straight away. Of the 35 broken answers, it had tested none[^6]. It didn't try and fail. It never looked.

With those table names fixed, 29 of the 35 would have been right, putting the agent level with the workflows. That's a what-if, not the score. The score is 45%. But this kind of what-if is worth doing every time: before you blame the model, find out how much of the gap one mistake explains.

And to be frank, part of the blame is mine. I gave the agent those `database.table` names so it would start on equal terms with the workflows. I helped set the trap, and it walked straight in. I could have fixed the prompt and run it again, and the score would probably have gone up. I didn't, because questions you hold back only tell the truth if you never tune on them.

## The structure was the checklist

None of the workflows made this mistake, and not because they were smarter. One step picked the database, and the next one saw the real table definitions. The workflow left no room for the error, the same way a checklist leaves no room to skip the controls. The agent had more freedom, and that included the freedom to be careless.

**Freedom to check is not checking.** It's tempting to think of a tool as a safety net: give the agent a way to test its work, and it will. Mostly, it won't. If you build an agent, don't just grade its final answers. Watch what it actually does with its tools.

The fancy patterns taught me something too: they barely did anything. The three voters almost always agreed. The manager hardly split anything: on average, one part per question. The grader almost always accepted the first answer[^7]. So the plain single prompt scored as well as any of them, at 61%, while the grader loop took more than twice as long: 11.7 seconds a question against 4.5. A pattern is a fix for a specific failure. If that failure doesn't show up in your data, you're paying for a fix you don't need.

And the guide's warning that agents are slow? Mine was one of the fastest, at 4.9 seconds a question, for the same reason it was wrong: it hardly ever took a second step.

So has the AI world learned what the Army learned in 1935? Anthropic, at least, wrote it down. Its guide to building agents says an agent should get "ground truth" from its environment at each step, like the result of running code[^8]. It even borrows a word from Japanese factories, poka-yoke: design your tools so mistakes are hard to make. In one case, its team changed a tool to always require full file paths, and the model then "used this method flawlessly". They fixed the tool, not the model.

The Army didn't fix the Model 299 by finding better pilots either. If I built my agent again, I'd do what both of them did: make running the query a step it can't skip, and stop handing it names that look real but aren't. I haven't tested that yet. But the biggest gap in this experiment came down to one error message, repeated 35 times. Nobody had to be smarter to catch it. Somebody just had to look.

_The full write-up, with every table, the code and the tests, is in the [lab repo](https://github.com/hakmimi/ai-engineering-lab/tree/main/topics/09-agentic-patterns-bird)._

[^1]: The crash and the B-17's story are from Wikipedia's [Boeing B-17 Flying Fortress](https://en.wikipedia.org/wiki/Boeing_B-17_Flying_Fortress) article.

[^2]: "The usual story" because it's disputed. Wikipedia's [Checklist](https://en.wikipedia.org/wiki/Checklist) article calls the link widely accepted, but notes the story's fame may owe a lot to Atul Gawande's _The Checklist Manifesto_.

[^3]: Safe Software's [AI Agentic Workflows: Tutorial & Best Practices](https://fme.safe.com/guides/ai-agent-architecture/ai-agentic-workflows/). It also says agents "generally increase the latency" and use more tokens.

[^4]: [BIRD](https://bird-bench.github.io/) Mini-Dev (Li et al.), CC BY-SA 4.0: 60 main-set questions on 6 databases, where I wrote the prompts, and 60 held-out questions on 5 other databases, run once with nothing changed. All 11 sat in one warehouse, so every system first had to find the right one. Every role is `gpt-6-luna`. The agent could take up to 10 steps.

[^5]: One question is worth about 1.7 points, and repeat runs moved by up to 7, so a 12–16 point gap is real. Same answer in all three runs: 92% of held-out questions for the evaluator-optimizer, 61% for the agent. On the main set, where I wrote the prompts, the workflows got 51–55% and the agent 49%, mostly noise.

[^6]: 20% of the agent's held-out answers were SQL errors, against 0–3% for the workflows. 77% of its answers came with no check, only 3% came after a test query, and it used 1.4 steps on average. With the table names allowed, it would have scored 61%, and "same answer in all three runs" would have gone from 61% to 83%.

[^7]: The three voters agreed with the winning answer 2.8 times out of 3, the manager made 1.0 parts per question, and the grader ran 1.16 rounds on average.

[^8]: Anthropic, [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents), December 2024. My agent wasn't Claude, but the advice is about agents in general.
