---
title: "Put the spring in the dish"
description: "Anthropic says to mistake-proof an agent's tools, poka-yoke style, but shows no numbers. I changed only my SQL agent's tools. On 60 new BIRD questions, making the answer tool run the query first took it from 55% to 67% right and cut broken queries from 21% to 0%. The agent itself still almost never checked, and one plain prompt still scored 68%."
pubDatetime: 2026-12-21T10:00:00+02:00
tags: ["agents", "tools", "sql"]
source: ["anthropic"]
articles:
  - publisher: "Anthropic"
    title: "Building effective agents"
    url: "https://www.anthropic.com/engineering/building-effective-agents"
    date: 2024-12-19
topics: ["11-poka-yoke-agent-bird"]
verdict: holds # TODO(yitzhak): confirm verdict
keyResult: "Checked answer tool: 55% → 67% on new databases" # TODO(yitzhak): confirm
series: "text-to-sql"
draft: false
---

In the 1960s, a Japanese engineer named Shigeo Shingo looked at a line where workers put together a small switch. Every so often a worker forgot to put a spring under one of the buttons, and the switch was faulty[^1].

The obvious fix is to tell people to be more careful. Shingo didn't do that. He split the job in two. First, the worker takes the two springs the switch needs and puts them in a small dish. Then the worker builds the switch from the dish. If a spring is still in the dish at the end, something was forgotten, and you can see it before the switch leaves.

Nobody got more careful. The mistake just got hard to miss.

Shingo called this kind of fix _baka-yoke_, "fool-proofing". The name was later softened to _poka-yoke_, "mistake-proofing", which is a lot kinder to the person on the line. It became part of how Toyota builds cars.

<figure>
  <img src="/Blog/images/posts/vw-assembly-line-1960.jpg" alt="Car bodies hanging from an overhead line above a 1960 Volkswagen assembly line, with workers fitting them to chassis" width="1050" height="705" loading="lazy" />
  <figcaption>A car assembly line in 1960, at Volkswagen in Wolfsburg. Photo: <a href="https://commons.wikimedia.org/wiki/File:Volkswagen_Assembly_Line_in_Wolfsburg_(1960).jpg">Roger Wollstadt</a>, <a href="https://creativecommons.org/licenses/by-sa/2.0/">CC BY-SA 2.0</a>.</figcaption>
</figure>

<p class="pivot">My last agent needed a dish, not a lecture.</p>

## Where I left off

In my [last post](/Blog/posts/agentic-patterns-bird/), I gave a SQL agent a tool to run its queries, so it could test its work before answering. It almost never did. Most of its broken answers used table names that looked real but weren't, and it had tested none of them. I ended that post with an idea I hadn't tried: stop asking the agent to check, and make the check part of the tool.

Anthropic's guide to building agents says the same thing, in Shingo's word. "Poka-yoke your tools," it says: change them "so that it is harder to make mistakes"[^2]. Its example is a coding agent that kept getting file paths wrong. The team changed the tool to require full paths, and the problem went away. It's a nice story. But like most advice of this kind, it comes with no numbers.

So this time I left the model alone. Same model, same prompts, same questions. I changed only the tools.

## Four agents, one switch each

I started from last time's agent, unchanged. It can look at a database, run a SQL query, or give its answer, in up to ten steps. Then I made three versions of it, each with one change:

- **Real names.** The list of tables it starts from shows the actual table names, grouped by database. No more labels like `superhero.superhero` that look like names and aren't.
- **Checked answer.** The answer tool runs the query first. If the database returns an error, the error goes back to the agent, and it has to keep going. Only a query that runs can end the task. That's the dish: a broken query can't leave the line.
- **Both.** Real names and the checked answer.

And I kept one more thing in the race: a single prompt that sees every table and writes the SQL in one go, with no tools at all. Last time it tied the best workflows. It's the one to beat.

![The five versions side by side: one prompt, the free agent, and the agent with three tool changes.](../../assets/images/poka-yoke-agent-bird/process-diagram.png)

The questions come from BIRD, a public set of plain-English questions about real databases, each with a correct query written by the benchmark's authors[^3]. An answer is right when it returns the same rows as theirs. I ran every version three times.

One thing I was strict about. I had found the bad-names problem on last time's held-out questions, the ones I keep back to test on. So testing the fix on those same questions would be a bit like grading a student on the exam they just reviewed. I drew 60 new questions that no earlier experiment had used, from 5 databases the prompts had never seen. Nobody read them before the runs.

## The dish worked

On the new questions, the free agent got **55%** right. The checked answer took it to **67%**. That's 12 points, about seven questions out of 60, and well past the noise[^4].

![Bar chart of right answers by version. New held-out set: one prompt 68%, free agent 55%, real names 62%, checked answer 67%, both 67%. Main set: one prompt 54%, free agent 46%, the three tool versions 51–52%.](../../assets/images/poka-yoke-agent-bird/right-by-level.svg)

Real names alone got it to 62%. That's probably a real gain, but it sits inside how much the score moved between repeats, so I won't lean on it. Both changes together landed at 67%, no better than the check alone.

The broken queries told the story most clearly. A fifth of the free agent's answers, 21%, didn't run at all. With real names, that fell to 1%. With the checked answer, it fell to zero. Not "almost zero". Zero, at both checked levels, in every repeat.

And then the number I care about most moved even more. Last time I started counting how often an agent gives the same answer on all three runs, because a system that's right a different half of the time on every run is very hard to trust. The free agent did that on **50%** of the new questions. The checked one did it on **84%**.

![Bar chart of how often each version gave the same answer in all 3 runs. New held-out set: free agent 50%, checked answer 84%, real names 79%, both 77%, one prompt 83%.](../../assets/images/poka-yoke-agent-bird/same-answer-by-level.svg)

Here's the part that made me smile. Last time, I ran the free agent's broken queries again offline, with the table names fixed, to see what it would have scored. I did the same thing on the new questions. That what-if said 67%. The checked answer scored 67%. The tool got back exactly what the bad names had been costing, and it did it live, not in a spreadsheet after the fact[^5].

## The agent still didn't check

You'd think an agent with a checked answer tool would learn to test its own work. It didn't. On the new questions, every version of the agent ran its own final query before answering about 1% of the time. Most of the time it answered straight away, just like before[^6].

That surprised me less than it should have, and that's what bothers me. The agent never changed its habits. It didn't need to. The tool caught its broken queries, sent back the error, and the agent fixed them. On average that happened about once every four questions. The checking happened. The agent just wasn't the one doing it.

That's exactly how the switch line worked. Shingo didn't train the workers to remember the spring. He made a spring left over impossible to ignore. If you want an agent to check its work, don't hope it will decide to. Put the check where the answer goes in.

## And the plain prompt still won

Now the honest part. The single prompt, the one with no tools and no steps, scored **68%** on the new questions. The best agent scored 67%. On my main question set, it was the same picture: 54% for the prompt, 51–52% for the agent with any of the fixes.


So I built a better agent, and it caught up with a prompt. That's a real result: the gap was 13 points, and now it's one. But catching up isn't winning. On these questions, the agent's freedom to explore bought nothing that one well-built prompt didn't already have.

To be fair to the agent, these are short questions on small databases, where everything fits in one prompt. An agent's freedom should matter more when it doesn't, when it has to dig around before it knows what to ask. I haven't tested that. I'd want to before I believed it.

For what it's worth, before the runs Claude, the AI I build these experiments with, wrote down guesses: 45% for the free agent, 55% with the check, 60% for the prompt. The tools and the prompt both did better than it expected. The bet was that the tools would close most of the gap but not all of it. That part held.

## What I'd take from it

**Fix the tool before you fight the prompt.** When an agent keeps making the same mistake, the urge is to add another line to its instructions: "always test your query". I didn't add a word to the prompt. I changed what the answer tool accepts, and the error rate went to zero.

**Put the check at the gate.** The agent had a way to test its work all along. It had it last time too. A check the agent can skip is a suggestion. A check built into the step that ends the task is a rule.

**Count steadiness, not just accuracy.** Accuracy went up 12 points. Same answer on every run went up 34. If I'd only looked at the first number, I'd have missed the bigger change.

**Keep a simple baseline in the race.** Without the one-prompt version, this would read as a clean win for the agent. With it, it reads as an agent catching up. I'd rather know.

**Hold back fresh questions for the fix.** If I'd tested the names fix on the questions where I found the problem, I'd have been grading my own homework. Sixty new questions cost almost nothing, and they're the only reason I trust the 67%.

This is one cheap model on one benchmark, 60 new questions, and three runs each. I didn't check the benchmark's answers by hand; I used BIRD's published key as it is[^7]. So the exact numbers could move. I'd be surprised if the shape did.

Anthropic's file-path story and Shingo's spring are the same story, sixty years apart. Neither one made anybody smarter. They changed the job so that the easy mistake had nowhere to go. That's what worked here too. The agent is just as careless as it was last time. Its broken queries just can't get out the door anymore.

_The full write-up, with every table, the code and the tests, is in the [lab repo](https://github.com/hakmimi/ai-engineering-lab/tree/main/topics/11-poka-yoke-agent-bird)._

[^1]: The switch story and the names are from Wikipedia's [Poka-yoke](https://en.wikipedia.org/wiki/Poka-yoke) article, which sources the story to _The Sayings of Shigeo Shingo_. The article dates Shingo's use of the term to the 1960s; the switch story itself has no date there.

[^2]: Anthropic, [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents), December 2024, appendix on tools. It also says an agent should get "ground truth" from its environment at each step. The page now notes that much of the tooling it describes has changed since it was written.

[^3]: [BIRD](https://bird-bench.github.io/) Mini-Dev (Li et al.), CC BY-SA 4.0. Main set: last time's 60 questions on 6 databases, where I wrote the new tool text. New held-out set: 60 questions no earlier experiment used, on the 5 other databases, with the same mix of 18 simple, 30 moderate and 12 hard. All 11 databases sit in one warehouse, so the agent first has to find the right one. Every role is `gpt-6-luna`.

[^4]: One question is worth 1.7 points. Repeats of the same version moved by up to 9 points, so gaps smaller than that aren't clear. API errors (0–4 per version) were counted apart, never as wrong. On the main set, the free agent got 46% and the three tool versions 51–52%, gains of 5–6 points, inside the noise.

[^5]: On the new questions, 37 of the free agent's answers failed on a `database.table` name. It had run none of them first. With the names fixed, 21 of those would have been right, for 67% instead of 55%.

[^6]: "Ran its query first" means the agent ran its exact final query itself before answering. A check the answer tool does for it doesn't count. On the new questions that was 1–2% at every agent version. With the checked answer, the tool sent back 0.24 answers per question on average. Each version cost about $0.0003 a question and took a median of 4–6 seconds.

[^7]: I didn't spot-check BIRD's answer key myself. All 14 runs together cost $0.66.
