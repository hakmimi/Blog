---
title: "Start with one big prompt"
description: "Anthropic shows three ways to split a job across several LLM calls: chain, parallel and route. I tested them on made-up insurance claims and on 60 real NDAs with lawyer-written labels. One big prompt beat every workflow, and cost less."
pubDatetime: 2026-11-01T10:00:00+02:00
tags: ["workflows", "prompting", "evals"]
source: ["anthropic"]
articles:
  - publisher: "Anthropic"
    title: "Basic workflows"
    url: "https://platform.claude.com/cookbook/patterns-agents-basic-workflows"
    date: 2024-12-19
topics: ["01-prompt-vs-workflow-claimsflow", "02-prompt-vs-workflow-contract-nli"]
verdict: contradicted # TODO(yitzhak): confirm verdict
keyResult: "One prompt 94% vs workflows 70–76% on the harder claims" # TODO(yitzhak): confirm
draft: false
---

There's a story that's been told in India for at least two and a half thousand years. A few blind men meet an elephant for the first time. Each one touches a single part of it. The one holding the trunk says an elephant is like a thick snake. The one at the ear says it's like a fan. The leg is a pillar, the side is a wall, the tail is a rope, the tusk is a spear[^1].

None of them is lying. Each one is describing exactly what he touched. They're all partly right, and all of them are wrong about the elephant.

The moral people usually take from it is about humility: we tend to claim the whole truth from the small piece we've experienced. I think it's also a pretty good description of what happens when you split a job into pieces and hand each piece to someone who can't see the rest.

<figure>
  <img src="/Blog/images/posts/blind-monks-elephant.jpg" alt="A Japanese woodblock print of blind monks climbing over and feeling different parts of a white elephant" width="1280" height="927" loading="lazy" />
  <figcaption>Blind monks examining an elephant, by Hanabusa Itchō (1652–1724). Image: <a href="https://commons.wikimedia.org/wiki/File:Blind_monks_examining_an_elephant.jpg">Wikimedia Commons</a>, public domain.</figcaption>
</figure>

<p class="pivot">My AI workflows kept describing the trunk.</p>

## The advice

When I build something with an LLM, my first try is almost always one long prompt: here's everything, decide. Anthropic's cookbook suggests something more structured. Split the job into several calls: a **chain** of steps, **parallel** checks, or a **router** that sends each input to a specialist prompt. These workflows, it says, "trade off cost or latency for potentially improved task performances"[^2].

That's a fair and careful sentence. But the cookbook shows three patterns and never measures whether the results actually improve. And "split it into steps" has become such common advice that I'd stopped asking whether it's true. So I tested it, twice.

## Two tests, one answer

I built the same job five ways. Level 1 is one big prompt. Each next level adds one pattern: routing, then parallel checks, then a chain of steps. A fifth version is one big prompt on a bigger model[^3].

I ran it first on 60 insurance claims I made up, since I know claims from the inside. But I'd written both the questions and the answers, and I didn't like grading my own exam. So I ran it again on 60 real NDAs, where lawyers had already labelled whether each contract says, contradicts, or doesn't mention 17 standard clauses[^4]. Each set had a main half, which I tuned on, and a held-out half, which I never touched.

On the made-up claims, one prompt got **every** decision right on the main set. There was nothing for a workflow to fix, and the workflows still got 94–99%, after I'd fixed my own bugs. On the harder held-out claims, one prompt got **94%**. Routing kept up, at 94%. Adding parallel checks and a chain dropped it to **70–76%**. And the workflow cost 4–5 times as much, and took 2.5 times as long.

![Bar chart of decisions right on the harder claims: one big prompt 94%, route 94%, + parallel 76%, + chain 70%, and one big prompt on a bigger model 96%.](/Blog/charts/prompt-vs-workflow.svg)

The real contracts told the same story, with less drama. One prompt got **82–83%** of the labels right. Every workflow came in 1 to 6 points lower, and cost up to 2.5 times as much. The held-out half landed within two points of the main half, with the same ranking, so it wasn't a fluke of my tuning.

Honestly, I expected the opposite. More steps, more care, more checks: it _feels_ like it should be more accurate. That's what bothered me enough to look closely at how the workflows failed. And they failed the same way every time.

## Each step sees less

A parallel document checker sees one document alone, so it reads that document word for word. A parked car "has no driver", so the driver's licence is "wrong". That's the trunk being a snake. It gave false alarms on 25–30% of the hard claims.

A chain step that asks "is this covered?" can only say yes or no, not "part of it". So one excluded doctor's visit declined a whole medical claim, every single time. The step did its job. It just couldn't see the rest of the claim.

On the contracts, the typical miss was "not mentioned" when the contract did mention it. One prompt did that about 1 time in 8. The parallel and chain versions did it about 1 time in 5. The answer step only saw the sentences the router had picked. If the router missed the clause, nothing downstream could find it, because nothing downstream ever saw it.

None of this is the model being dumb. It's the model doing exactly what it was asked, with less context than it needed. Every split is a place where something gets left out. The workflow is a group of blind men, each giving a careful, accurate report on the part he was handed[^5].

## A bigger model is a change, not an upgrade

On the claims, the bigger model was the easy answer: the most accurate on the hard set, at 96%, and the fastest. It also cost about 11 times as much.

On the contracts it was more mixed, and more interesting. It found far more of the lawyers' proof sentences, 76% against 61%, in less than half the time. But it got slightly fewer labels right, because it read too much into the text. Where the lawyers said "not mentioned", it said "says it" or "says the opposite" about 1 time in 3. So "use the bigger model" isn't a rule either. It's a change, and you have to measure it on your own labels.

## What I'd take from it

**Start with one prompt and a small test set with known answers.** It was the most accurate and the cheapest option, on made-up claims and on real contracts.

**Split only the step you can show is failing.** Then measure again. Splitting because it feels more careful is how I got a workflow that was worse, slower and more expensive.

**When a workflow fails, ask what each step couldn't see.** In my tests, almost every miss came from a step that was missing context, not from a step that reasoned badly.

**There are good reasons to split.** Routing was nearly free and found more proof on the contracts. Letting plain code do the money math kept every payout exact to the shekel. And if the text doesn't fit in one prompt, you have to split it. Those are real reasons. "It will be more accurate" isn't one, at least not until you've shown it.

These tests used small sets: one contract item is about 3 points, so small gaps may be noise. And every NDA fit in one prompt. With longer documents, the picture could change.

The blind men's problem was never that they were careless. Each one touched his part very carefully. The problem was that nobody touched the whole elephant. One big prompt does. Start there.

_The full write-up, with every table, the code and the tests, is in the lab repo: [round 1, claims](https://github.com/hakmimi/ai-engineering-lab/tree/main/topics/01-prompt-vs-workflow-claimsflow) and [round 2, NDAs](https://github.com/hakmimi/ai-engineering-lab/tree/main/topics/02-prompt-vs-workflow-contract-nli)._

[^1]: From Wikipedia's [Blind men and an elephant](https://en.wikipedia.org/wiki/Blind_men_and_an_elephant) article. The parable comes from the ancient Indian subcontinent, with early versions in Buddhist, Hindu and Jain texts; the Buddhist one is dated to around 500 BCE. Versions differ in the parts and the ending.

[^2]: Anthropic's cookbook post [Basic Multi-LLM Workflows](https://platform.claude.com/cookbook/patterns-agents-basic-workflows), with [code](https://github.com/anthropics/claude-cookbooks/blob/main/patterns/agents/basic_workflows.ipynb). The post calls these "sample implementations meant to demonstrate core concepts".

[^3]: The small model is `gpt-6-luna` and the bigger one is `gpt-6.1-sol`, not Claude. Prompt caching was on everywhere, which helps the long single prompt most. Each level ran 3 times. Costs are tiny at every level, so the workflow's extra cost only matters at real volume.

[^4]: [ContractNLI](https://stanfordnlp.github.io/contract-nli/) (Koreeda & Manning, 2021), CC BY 4.0: 30 NDAs from its dev split and 30 from its test split. One item is about 3 points, so small gaps may be noise. Every NDA still fit in one prompt. With longer contracts the picture could change.

[^5]: My workflow's first version scored only 59–76% on the claims, because of bugs in the glue between steps: a router answer my code couldn't read, a label in the wrong XML tag, a sentence number inside a closing tag. None of them crashed anything. Next time I'd use structured output instead of XML tags.
