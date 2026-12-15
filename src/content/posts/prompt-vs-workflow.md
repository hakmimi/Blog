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

When I build something with an LLM, my first try is almost always one long prompt: here's everything, decide. Anthropic's cookbook suggests splitting the job into several calls instead, and says these workflows "trade off cost or latency for potentially improved task performances"[^1]. It shows three patterns, but never measures whether the results really improve. I tested that twice, on insurance claims and on real contracts. Both times, one big prompt was the most accurate option and the cheapest.

## The test

I built the same job five ways. Level 1 is one big prompt. Each next level adds one pattern: **routing** each input to a specialist prompt, then **parallel** checks, then a **chain** of steps. A fifth version is one big prompt on a bigger model[^2].

I ran it first on 60 insurance claims I made up, since I know claims from the inside. But I'd written both the questions and the answers, which I didn't like. So I ran it again on 60 real NDAs, where lawyers had already labelled whether each contract says, contradicts, or doesn't mention 17 standard clauses[^3]. Each set had a main half, which I tuned on, and a held-out half, which I didn't touch.

## What the tests found

| | One prompt | Workflows (routing, parallel, chain) | Bigger model |
|---|---|---|---|
| Made-up claims, main set | 100% right | 94–99% (after fixing my bugs) | — |
| Made-up claims, hard set | 94% | routing 94%, parallel and chain 70–76% | 96% |
| Real NDAs, labels right | 82–83% | 1 to 6 points lower | a little lower |
| Cost | 1× | 4–5× (claims), up to 2.5× (NDAs) | about 11× (claims) |

![Bar chart of decisions right on the harder claims: one big prompt 94%, route 94%, + parallel 76%, + chain 70%, and one big prompt on a bigger model 96%.](/Blog/charts/prompt-vs-workflow.svg)

**On the made-up claims**, one prompt got every decision right on the main set, so the workflow had nothing to fix. It also took 2.5× as long. On the hard set, one prompt slipped a little, and only routing kept up.

**On the real contracts**, the story was the same, with less drama. The held-out half landed within two points of the main half, with the same ranking, so it wasn't a fluke of tuning.

## Each step sees less

The interesting part is *how* the workflows failed, because it was the same way every time.

A parallel document checker sees one document alone, so it reads it word for word. A parked car "has no driver", so the driver's license is "wrong". That gave false alarms on 25–30% of claims in the hard set. A chain step that asks "is this covered?" can only say yes or no, not "part of it". So one excluded doctor's visit declined a whole medical claim, every single time.

On the contracts, the typical miss was "not mentioned" when the contract did mention it. One prompt did that about 1 time in 8. The parallel and chain levels did it about 1 time in 5. The answer step only sees the sentences the router picked, so if the router missed the clause, nothing downstream can find it.

None of this is the model being dumb. It's the model doing exactly what it was asked, with less context than it needed. Every split is a place where something gets left out[^4].

## A bigger model is a change, not an upgrade

On the claims, the bigger model was the easy answer: the most accurate on the hard set, and the fastest. On the contracts it was more mixed. It found far more of the lawyers' proof sentences, 76% against 61%, in less than half the time. But it got slightly fewer labels right, because it reads too much into the text. Where the lawyers said "not mentioned", it said "says it" or "says the opposite" about 1 time in 3. So "use the bigger model" isn't a rule either. It's a change to measure on your own labels.

## What I'd do

These patterns aren't useless. Routing was nearly free and found more proof on the contracts. Letting plain code do the money math kept every payout exact to the shekel. And if the text doesn't fit in one prompt, you have to split it. Those are good reasons. "It will be more accurate" isn't one, at least not until you've shown it.

My rule now: start with one prompt and a small test set with known answers. Split only the step you can show is failing, then measure again.

*The full write-up, with every table, the code and the tests, is in the lab repo: [round 1, claims](https://github.com/hakmimi/ai-engineering-lab/tree/main/topics/01-prompt-vs-workflow-claimsflow) and [round 2, NDAs](https://github.com/hakmimi/ai-engineering-lab/tree/main/topics/02-prompt-vs-workflow-contract-nli).*

[^1]: Anthropic's cookbook post [Basic Multi-LLM Workflows](https://platform.claude.com/cookbook/patterns-agents-basic-workflows), with [code](https://github.com/anthropics/claude-cookbooks/blob/main/patterns/agents/basic_workflows.ipynb). The post calls these "sample implementations meant to demonstrate core concepts".

[^2]: The small model is `gpt-6-luna` and the bigger one is `gpt-6.1-sol`, not Claude. Prompt caching was on everywhere, which helps the long single prompt most. Each level ran 3 times. Costs are tiny at every level, so the workflow's extra cost only matters at real volume.

[^3]: [ContractNLI](https://stanfordnlp.github.io/contract-nli/) (Koreeda & Manning, 2021), CC BY 4.0: 30 NDAs from its dev split and 30 from its test split. One item is about 3 points, so small gaps may be noise. Every NDA still fit in one prompt. With longer contracts the picture could change.

[^4]: My workflow's first version scored only 59–76% on the claims, because of bugs in the glue between steps: a router answer my code couldn't read, a label in the wrong XML tag, a sentence number inside a closing tag. None of them crashed anything. Next time I'd use structured output instead of XML tags.
