---
title: "Put the spring in the dish"
description: "Anthropic says to mistake-proof an agent's tools, poka-yoke style, but shows no numbers. I changed only my SQL agent's tools. On 60 new BIRD questions, making the answer tool run the query first took it from 55% to 67% right and cut broken queries from 21% to 0%. The agent itself still almost never checked, and one plain prompt still scored 68%."
pubDatetime: 2026-12-17T09:00:00+02:00
tags: ["agents", "tools", "sql"]
source: ["anthropic"]
articles:
  - publisher: "Anthropic"
    title: "Building effective agents"
    url: "https://www.anthropic.com/engineering/building-effective-agents"
    date: 2024-12-19
topics: ["11-poka-yoke-agent-bird"]
verdict: holds
keyResult: "Run check on the answer tool: 55% → 67% on new databases"
series: "text-to-sql"
draft: false
---

I was reading Anthropic's guide to building AI agents, and somewhere near the end I hit a strange Japanese phrase: "Poka-yoke your tools."

Like a lot of words from Japan, this one comes from the factory floor. There's _kaizen_, there's _kanban_, and now there's _poka-yoke_. It also sounds a bit funny.

So I went to find out where it came from. It turns out that an engineer named Shigeo Shingo came across a line where workers put together a small switch with two buttons and two springs. Every so often, someone forgot a spring[^1]. Shingo didn't ask them to be more careful. He asked them to put two springs in a small dish first, and build the switch from the dish. A spring still in the dish? You forgot one.

At first this was called _baka-yoke_, "fool-proofing". That isn't very kind to the person on the line, so it became _poka-yoke_: mistake-proofing.

That got me curious. If a little dish works for springs, would something like it work for an **AI agent**? Mine already had a known problem: it sent in answers without checking them. So...

<figure>
  <img src="/Blog/images/posts/pile-of-switches.jpg" alt="A huge heap of white wall light switches filling a bright workshop with tall windows" width="1050" height="788" loading="lazy" />
  <figcaption>A mountain of switches, each one a chance to forget something. Illustration generated with ChatGPT.</figcaption>
</figure>

<p class="pivot">My last agent needed a dish, not a lecture.</p>

## Where I left off

In my [last post](/Blog/posts/agentic-patterns-bird/), I gave a SQL agent a tool to run its queries, so it could test its work before answering. It almost never did. Most of its broken answers used table names that looked real but weren't, and it had tested none of them. I ended that post with an idea I hadn't tried: stop begging the agent to check itself, and make the check part of the tool. Makes sense, really...

Broadly, that's what Anthropic was getting at[^2]. Their example is a coding agent that kept getting file paths wrong. The team changed the tool to require full paths, and the problem went away. It's a nice story, and it made me wonder: is it really that simple?

So this time I left the model alone. Same model, same prompts, same questions. I changed only the tools.

## Four agents, one setup: who wins?

![The setup. Agent 001, the original, sees look-alike table names and its answer is accepted as is. 002 sees real names. 003 has its answer run first, and errors go back. 007 has both changes. Outside the race: one prompt to the model with no agent. Scored on right, broken and steady answers.](../../assets/images/poka-yoke-agent-bird/setup.png)

The run check is my dish: a query that doesn't run goes back to the agent. A wrong answer that runs still gets through.

**What did I expect?** It was clear to me that 001 would be the weakest and 007 would go far. What I didn't know: **which helps more, real names (002) or a check (003)?** My bet was the check. (I didn't write this down before the runs.)

The questions come from BIRD, a public set of questions about real databases, each with a correct query[^3]. An answer is right if it returns the same rows.

I was strict about one thing. I found the names problem on last time's test questions. Testing the fix on them would be like giving a student an exam they've already seen. So I drew **60 new questions** that nobody had read before the runs. Every agent ran them three times.

## The dish worked

### 001 vs 003: what does the run check do?

The run check doesn't know whether a query is right. Before the answer is accepted, it only runs it. If there's an error, the query goes back to the agent. On the new questions, 21% of 001's final queries didn't run at all. With 003 it was 0%, which was quite impressive.

001 knew how to answer quite a few questions, but you couldn't rely on it. Ask it the same question three times, and one time it's right, and another time it probably writes a table name that doesn't exist. Only on one question in three was it right all three times.

With 003, a query that doesn't run comes back: "try again". On almost two questions in three it was right all three times. It didn't get any smarter. You can just rely on it more.

It's like a bouncer at the door who only checks tickets. In practice there are fewer fights too. He didn't check anyone's behavior, but that can still come out of the check.

**And is it just luck?** The same answer on all three runs went up a lot on both sets of questions: from 50% to 84% on the new ones, and from 48% to 73% on the first ones. That looks real. Accuracy went up 12 points on the new questions, from 55% to 67%, but only 5 on the first ones, and there it could be chance[^4].

![Bar chart of right answers by version. New questions: 001 55%, 002 62%, 003 67%, 007 67%, one prompt 68%. First questions: 001 46%, agents 002, 003 and 007 51–52%, one prompt 54%.](../../assets/images/poka-yoke-agent-bird/right-by-level.svg)

![Bar chart of how often each version gave the same answer in all 3 runs. New questions: 001 50%, 003 84%, 002 79%, 007 77%, one prompt 83%.](../../assets/images/poka-yoke-agent-bird/same-answer-by-level.svg)

### 002 vs 003: names or a check?

This is the question I was most curious about, and my bet was the check. 003 did come out ahead: 67% against 62%. But the gap is about 3 questions, too small to name a winner. On the first set of questions they were almost even (52% against 51%).

On broken queries both got almost to zero: 1% with the names, 0% with the check. Two different ways, about the same result. One **prevents** the mistake, and the other **catches** it.

### 007 vs 003: what if you give it everything?

**What surprised me most: 007 didn't win.** I gave it everything, and got the same accuracy as 003 (67%). In other words, once I had given it the right names, the run check added almost nothing here. That makes sense, and it still surprised me.

## So did it even need an agent?

All along there was a simple rival in the race: **one prompt** to the model, with all the tables in front of it. No steps and no tools. It was right 68% of the time. The best agent, after all the fixes, 67%. **A tie.** When everything fits in one prompt, the agent's freedom to explore added nothing. Maybe on big databases it's different. I haven't tested that.

## What I'd take from it

**Simplicity wins #1.** Sometimes it's better to go to the model once, with all the information, than to send an agent through a series of steps.

**Simplicity wins #2.** Sometimes one fix makes the other unnecessary. Once I'd given the table names, the run check found almost nothing to catch. And my preference is to fix it **from the inside** (give the right names) and not **from the outside** (check afterwards). Preventing looks simpler to me over time, especially if an accuracy checker is added later and I don't want layer on top of layer. I haven't tested that yet.

**Don't count on it checking itself.** Like people, the agent almost never did: it ran its own query in only about 1% of answers. Whatever matters, build into the process so it can't be skipped.

This is one cheap model, one benchmark, 60 new questions and three runs, and I didn't check the benchmark's answers by hand[^7]. The agent didn't get any more careful. Its broken queries just don't get out the door.

_The full write-up, with every table, the code and the tests, is in the [lab repo](https://github.com/hakmimi/ai-engineering-lab/tree/main/topics/11-poka-yoke-agent-bird)._

[^1]: The switch story and the names are from Wikipedia's [Poka-yoke](https://en.wikipedia.org/wiki/Poka-yoke) article, which sources the story to _The Sayings of Shigeo Shingo_. The article dates Shingo's use of the term to the 1960s; the switch story itself has no date there.

[^2]: Anthropic, [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents), December 2024, appendix on tools. It also says an agent should get "ground truth" from its environment at each step. The page now notes that much of the tooling it describes has changed since it was written.

[^3]: [BIRD](https://bird-bench.github.io/) Mini-Dev (Li et al.), CC BY-SA 4.0. Main set: last time's 60 questions on 6 databases, where I wrote the new tool text. New held-out set: 60 questions no earlier experiment used, on the 5 other databases, with the same mix of 18 simple, 30 moderate and 12 hard. All 11 databases sit in one warehouse, so the agent first has to find the right one. Every role is `gpt-6-luna`.

[^4]: One question is worth 1.7 points. Repeats of the same version moved by up to 9 points, so gaps smaller than that aren't clear. API errors (0–4 per version) were counted apart, never as wrong. On the main set, 001 got 46%, and 002, 003 and 007 got 51–52%, gains of 5–6 points, inside the noise.

[^7]: I didn't spot-check BIRD's answer key myself.
