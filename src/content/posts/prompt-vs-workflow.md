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
draft: false
---

When I build something with an LLM, my first try is almost always one long prompt: here's everything, decide. Anthropic's cookbook suggests splitting the job into several calls instead, and says these workflows "trade off cost or latency for potentially improved task performances"[^1]. I tested that twice, on insurance claims and on real contracts. Both times, one big prompt was the most accurate option and the cheapest. Splitting a job doesn't make the model smarter. It makes each call see less.

The cookbook shows three patterns. You can **chain** steps one after another, run checks **in parallel**, or **route** each input to a specialist prompt. Each gets one small example, and the post is honest that these are "sample implementations meant to demonstrate core concepts". It prints the outputs and stops there. There's no accuracy, cost or timing anywhere, so the word "improved" is never tested.

I built the same job five ways: one big prompt, then adding routing, then parallel checks, then a chain, with each level adding one pattern to the one before. A fifth version was one big prompt on a bigger model[^2]. I ran it first on insurance claims I made up, since I know claims from the inside. But I'd written both the questions and the answers, which I didn't like. So I ran it again on real NDAs from ContractNLI, where lawyers had already labelled whether each contract says, contradicts, or doesn't mention 17 standard clauses[^3].

## One prompt was already right

On the made-up claims, one big prompt on the small model got every decision right on the main set. The workflow had nothing to fix. Its first version was much worse, 59–76%, and both bugs that caused it were in the glue between steps, not in the model's thinking. Once I fixed them it came close, 94–99%, but never caught up, and it cost 4–5× as much and took 2.5× as long.

On the hard set I hadn't tuned on, one prompt slipped a little, to 94%. Routing matched it. The parallel and chain levels fell to 70–76%.

The real contracts told the same story with less drama. One prompt got 82–83% of labels right on both sets. The workflows came in 1 to 6 points lower, at up to 2.5× the cost. The held-out set landed within two points of the main set, with the same ranking, so it wasn't a fluke of tuning.

## Each step sees less

The interesting part is *how* the workflows failed, because it was the same way every time.

A parallel document checker sees one document alone, so it reads it word for word. A parked car "has no driver", so the driver's license is "wrong". That produced false alarms on 25–30% of claims in the hard set. A chain that asks "is this covered?" as a yes-or-no step can't say "part of it", so one excluded doctor's visit declined a whole medical claim, every single time.

On the contracts, the workflow's typical miss was "not mentioned" where the contract did mention it. One prompt did that about 1 time in 8, the parallel and chain levels about 1 time in 5. The reason is simple: the answer step only sees the sentences the router picked. If the router missed the clause, nothing downstream can find it.

None of this is the model being dumb. It's the model doing exactly what it was asked, with less context than it needed. Every split is a place where something gets left out, and one more hand-off to get right[^4].

## A bigger model is a change, not an upgrade

On the claims, the bigger model was the easy answer: the most accurate on the hard set (96%) and the fastest, at about 11× the cost. On the contracts it was more complicated. It found far more of the lawyers' proof sentences, 76% against 61%, and ran in less than half the time. But it got slightly fewer labels right than the small model's one prompt, because it reads too much into the text. Where the lawyers said "not mentioned", it answered "says it" or "says the opposite" about 1 time in 3[^5].

So I don't think "use the bigger model" is a rule either. It's a change to measure on your own labels, like any other.

## What the patterns are still good for

I don't want to say these patterns are useless. Routing was nearly free and found more proof on the contracts. Letting plain code do the money math kept every payout exact to the shekel. If the text doesn't fit in one prompt, routing stops being optional. Those are good reasons to split a job. "It will be more accurate" isn't one, at least not until you've shown it.

My rule now is to start with one prompt and a small test set with known answers. Split only the step you can show is failing, and measure again. It's boring advice, but I was surprised how far one prompt went before it needed any help.

*The full write-up, with every table, the code and the tests, is in the lab repo: [round 1, claims](https://github.com/hakmimi/ai-engineering-lab/tree/main/topics/01-prompt-vs-workflow-claimsflow) and [round 2, NDAs](https://github.com/hakmimi/ai-engineering-lab/tree/main/topics/02-prompt-vs-workflow-contract-nli).*

[^1]: Anthropic's cookbook post [Basic Multi-LLM Workflows](https://platform.claude.com/cookbook/patterns-agents-basic-workflows), with [code](https://github.com/anthropics/claude-cookbooks/blob/main/patterns/agents/basic_workflows.ipynb).

[^2]: The small model is `gpt-6-luna` and the bigger one is `gpt-6.1-sol`, not Claude. Prompt caching was on everywhere, which helps the long single prompt most. Each level ran 3 times. Costs are tiny at every level; the workflow's 2–5× only matters at real volume.

[^3]: [ContractNLI](https://stanfordnlp.github.io/contract-nli/) (Koreeda & Manning, 2021), CC BY 4.0. I used 30 NDAs from its dev split, which I tuned on, and 30 from its test split, which I didn't touch after the run started. The claims set was 30 + 30 made-up claims. One item is about 3 points, so small gaps between levels may be noise. Every NDA still fit in one prompt; with longer contracts the picture could change.

[^4]: Three of my own bugs were exactly this kind: a router answer my code couldn't read, a label written in the wrong XML tag, and a sentence number inside a closing tag. None of them crashed anything. They just made the workflow look worse until I found them. Next time I'd use structured output instead of XML tags.

[^5]: A few of the dataset's labels look arguable to me, so some of the bigger model's "over-reading" may be fair reading.
