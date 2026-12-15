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

Anthropic's latency guide says the model reads every input token before it writes the first word, so you should send fewer tokens and cache the ones you repeat[^1]. It tests four levers on Claude, and each one makes the first word come sooner. I tried the same four on OpenAI models, from my home connection, with a big pack of real contracts. Caching cut my bill by 85%, just like the guide says. None of the levers made the answers come any sooner.

## The test

I built an NDA desk. A legal team keeps a pack of contracts open and asks one question per turn: "Contract C07: may the receiving party share the information with its employees?" The contracts are real NDAs with lawyer-written labels, so every answer could be checked, and "faster" couldn't quietly mean "worse". The 30-NDA pack is about 79K tokens of fixed text with a small question at the end. That's exactly the shape where caching should shine[^2].

## What the tests found

| Lever | The guide (Claude) | My test (OpenAI, from home) |
|---|---|---|
| Bigger prompt | +0.25 s per 100K tokens | +1 s (large model), +0.4 s (small) |
| Caching: cost | about −85% | −80% (1 NDA), −85% (30 NDAs) |
| Caching: first word | 1.7 s → 0.5 s | 1.20 s → 1.56 s (noise) |
| Pre-warming the cache | 1.0 s → 0.8 s | 1.31 s cold, 1.64 s warmed |
| Server keeps the chat | upload 22.3 MB → 0.3 KB, first word 1.27 s → 0.63 s | upload 397 KB → 1.3 KB, first word no change |

![Bar chart for the long contract pack: caching cut the cost per chat from $0.1354 to $0.0209, while the first word came in 1.20 s with caching off and 1.56 s with it on.](/Blog/charts/input-tokens-latency.svg)

Answer quality stayed level in every test, so nothing got faster or slower by getting worse.

**The money claim holds.** About 92–94% of the input was read from cache, and the bill dropped almost exactly as promised. If you send the same big block of text again and again, turn caching on. It's free money.

**The speed claim doesn't.** On the long pack, caching didn't make the first word come sooner, and on the small pack it was even slightly slower. Pre-warming didn't help either, once I got it to work at all[^3]. And letting the server keep the chat cut the upload by 99.7%, while the first word stayed exactly where it was.

## Why: reading is cheap and my network isn't

I think the explanation is just arithmetic. On the small model, reading costs about 0.4 s per 100K tokens. So caching all 79K tokens of my pack can save about 0.3 s at most. But a tiny prompt already took 0.89 s to come back, twice the guide's floor. And every so often a call took 4 to 10 seconds for no reason in the request. One 83K-token call took 9.7 s. A 0.3 s saving can't show through that kind of noise.

The same goes for the server-side chat. The guide's big win came from 22 MB of page images. 0.4 MB of text is nothing for a home upload link, so there was nothing to save.

The biggest speed lever I found wasn't in the guide at all. At its lowest thinking setting, the small model sometimes thought for 30–340 tokens before answering. That added 0.5–4 seconds, more than any input-token trick could win back.

## What I'd do

None of this means the guide is wrong. On Claude, inside Anthropic's network, with a model that reads slower, I'd expect the levers to show up much more clearly. But a latency number is a fact about one model, one network and one day.

So my rule is simple. Turn caching on for the money, always. For speed, check how much the model is thinking and how good the network is first. Then measure from where your users actually are, before trusting any lever.

*The full write-up, with every table, the code and the tests, is in the [lab repo](https://github.com/hakmimi/ai-engineering-lab/tree/main/topics/03-input-tokens-latency-contract-nli).*

[^1]: The input-token section of Anthropic's [Latency Optimization on the Claude API](https://platform.claude.com/cookbook/latency-optimization-latency-optimization#input-token-management), with [code and raw timings](https://github.com/anthropics/claude-cookbooks/tree/main/latency_optimization).

[^2]: 60 NDAs from [ContractNLI](https://stanfordnlp.github.io/contract-nli/) (Koreeda & Manning, 2021), CC BY 4.0. Models: `gpt-6-luna` (small) and `gpt-6.1-sol` (large), at their lowest thinking effort. OpenAI's caching is automatic, so "off" means a random first line that breaks the match. All numbers are medians of 3 to 13 chats or rounds per test, from one machine, on one day. The whole thing cost about $3.55.

[^3]: My first warm-up sent the pack plus "Reply with OK.", but OpenAI's cache needs the whole earlier prompt as the start. So 0 of 10 questions read from it. After the fix, 10 of 10 did.
