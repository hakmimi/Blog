---
title: "Prompt caching saves money, not time"
description: "Anthropic's latency guide shows four ways to cut input tokens and get a faster first word. I tried all four on 60 real NDAs with OpenAI models, from my home connection. They saved money and bytes, but not seconds."
pubDatetime: 2026-11-04T10:00:00+02:00
tags: ["latency", "caching", "evals"]
source: ["anthropic"]
articles:
  - publisher: "Anthropic"
    title: "Latency optimization"
    url: "https://platform.claude.com/cookbook/latency-optimization-latency-optimization"
    date: 2026-11-02
topics: ["03-input-tokens-latency-contract-nli"]
verdict: partly # TODO(yitzhak): confirm verdict
keyResult: "Caching cut the bill 85%, but the first word came no sooner (1.20 s off, 1.56 s on)" # TODO(yitzhak): confirm
draft: false
---

Anthropic's latency guide says the model reads every input token before it writes the first word, so you should send fewer tokens and cache the ones you repeat[^1]. Its numbers are for Claude, on Anthropic's own network. I tried the same four levers on OpenAI models, from home, with a big pack of real contracts and small questions[^2]. Caching cut my bill by 85%, just like the guide says. None of the levers made the answers come any sooner.

## Cheaper, not faster

On the long pack, the first word came in 1.20 s with caching off and 1.56 s with it on, which is within noise. The guide shows 1.7 s going down to 0.5 s. Warming up the cache didn't help. Letting the server keep the chat cut the upload by 99.7%, and the first word stayed the same.

![Bar chart for the long contract pack: caching cut the cost per chat from $0.1354 to $0.0209, while the first word came in 1.20 s with caching off and 1.56 s with it on.](/Blog/charts/input-tokens-latency.svg)

## Reading is cheap, my network isn't

I think it's just arithmetic. On the small model, reading costs about 0.4 s per 100K tokens, so caching my whole pack could save about 0.3 s at most. But a tiny prompt already took 0.89 s to come back, and now and then a call took 4–10 s for no reason at all. A 0.3 s saving can't show through that.

The biggest speed lever I found wasn't in the guide. The small model sometimes thought for a while before answering, which added 0.5–4 seconds. That's more than any input-token trick could win back.

So my rule is to turn caching on for the money, always. For speed, check how much the model thinks and how good your network is first, then measure from where your users are.

*The full write-up, with every table, the code and the tests, is in the [lab repo](https://github.com/hakmimi/ai-engineering-lab/tree/main/topics/03-input-tokens-latency-contract-nli).*

[^1]: The input-token section of Anthropic's [Latency Optimization on the Claude API](https://platform.claude.com/cookbook/latency-optimization-latency-optimization#input-token-management).

[^2]: 30 NDAs (about 79K tokens) from [ContractNLI](https://stanfordnlp.github.io/contract-nli/), CC BY 4.0, with `gpt-6-luna` and `gpt-6.1-sol`. One machine, one day, small samples. On a slower-reading model the levers may well show up in seconds. The whole thing cost about $3.55.
