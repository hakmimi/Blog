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

When I build something with an LLM, my first try is almost always one long prompt. Anthropic's cookbook suggests splitting the job instead, with chains, parallel calls or routing, and says this trades cost and time "for potentially improved task performances"[^1]. It never measures the "improved". I tested it twice, on insurance claims and on real contracts. Both times, one big prompt was the most accurate and the cheapest.

## Each step sees less

On made-up insurance claims, one prompt on a small model got every decision right on the main set. The best workflow came close, but never caught up, at 4–5× the cost. On a harder set, one prompt got 94% and the parallel and chain versions fell to 70–76%. On 60 real NDAs with lawyer-written labels, one prompt got 82–83% and every workflow came in lower[^2].

![Bar chart of decisions right on the harder claims: one big prompt 94%, route 94%, + parallel 76%, + chain 70%, and one big prompt on a bigger model 96%.](/Blog/charts/prompt-vs-workflow.svg)

The workflows all failed the same way. A checker that sees one document alone reads it word for word: a parked car "has no driver", so the driver's license is "wrong". A yes-or-no step can't say "part of it", so one excluded doctor's visit declined a whole claim. And a step that only sees the router's picks can't find a clause the router missed.

That's not the model being dumb. It's the model doing what it was asked, with less context than it needed.

## A bigger model is a change, not an upgrade

On the claims, a bigger model was the easy win. On the contracts, it found many more of the lawyers' proof sentences, but also read things into the text that weren't there. So it's a change to measure, like any other.

The patterns still have uses. Routing is a must when the text doesn't fit in one prompt, and plain code is better than a model at money math. But "it will be more accurate" isn't a reason to split a job until you've shown it. Start with one prompt and a few questions with known answers, and split only the step you can show is failing.

*The full write-up, with every table, the code and the tests, is in the lab repo: [round 1, claims](https://github.com/hakmimi/ai-engineering-lab/tree/main/topics/01-prompt-vs-workflow-claimsflow) and [round 2, NDAs](https://github.com/hakmimi/ai-engineering-lab/tree/main/topics/02-prompt-vs-workflow-contract-nli).*

[^1]: Anthropic's cookbook post [Basic Multi-LLM Workflows](https://platform.claude.com/cookbook/patterns-agents-basic-workflows). It shows each pattern on one small example and prints the output, with no accuracy, cost or timing.

[^2]: The NDAs come from [ContractNLI](https://stanfordnlp.github.io/contract-nli/) (Koreeda & Manning, 2021), CC BY 4.0. Models are `gpt-6-luna` and `gpt-6.1-sol`, with each level run 3 times. Every NDA still fit in one prompt.
