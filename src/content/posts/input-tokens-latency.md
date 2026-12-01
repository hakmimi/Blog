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
draft: false
---

Almost everything I build sends the model a big, fixed block of text and a small question that changes. Anthropic's latency guide says the model reads every input token before it writes the first word, so you should send fewer tokens and cache the ones you repeat[^1]. I tried all four of its levers on OpenAI models, from my home connection. Caching cut my bill by 85%, just like the guide says. None of the levers made my answers come any sooner.

The guide tests each lever on Claude and gives a before and after number. A bigger prompt costs about +0.25 s per 100K tokens. Caching cuts cost by about 85% and takes a long prompt's second turn from 1.7 s to 0.5 s. Pre-warming the cache takes the first turn from 1.0 s to 0.8 s. Letting the server keep the chat drops the upload from 22.3 MB to 0.3 KB, and the first word from 1.27 s to 0.63 s. All of these are Claude, on Anthropic's own network. I wanted to know if they were rules about input tokens in general, or facts about one stack.

So I built an NDA desk. A legal team keeps a pack of contracts open and asks one question per turn: "Contract C07: may the receiving party share the information with its employees?" I reused the 60 real NDAs from my [prompt-vs-workflow post](/Blog/posts/prompt-vs-workflow/), with their lawyer-written labels, so every answer could be checked and "faster" couldn't quietly mean "worse". A 30-NDA pack is about 79K tokens of fixed text with a small question at the end, which is exactly the shape where caching should shine[^2].

## The money claim holds

Caching worked. On 17-question chats, it cut the cost by 80% on a single contract and 85% on the 30-contract pack, almost exactly the guide's number. About 92–94% of the input was read from cache. If you send the same big prefix again and again, turn caching on. It's free money.

Bigger prompts were also slower, as promised, but how much depended on the model. The large model added about 1 second per 100K tokens, four times the guide's figure. The small model added about 0.4 s, and its line jumped around so much that one 83K-token call took 9.7 seconds for no reason I could see.

## The speed claim doesn't

On the long pack, the first word came in 1.20 s with caching off and 1.56 s with it on. That difference is within noise, but it's certainly not the guide's 1.7 s to 0.5 s. On the small pack, cache-on was even slightly slower[^3]. Pre-warming didn't help either: 1.31 s cold against 1.64 s warmed, once I got the warm-up to work at all[^4]. And letting the server keep the chat cut the upload by 99.7%, from 397 KB to 1.3 KB, while the first word stayed exactly where it was.

Answer quality stayed level across all of it, so nothing got faster or slower by getting worse.

## Why: reading is cheap and my network isn't

I think the explanation is just arithmetic. On the small model, reading costs about 0.4 s per 100K tokens. Caching all 79K tokens of my pack can save at most about 0.3 s. But my floor, the time for a tiny prompt to come back, was 0.89 s, twice the guide's. And every so often a call took 4 to 10 seconds for no reason in the request. A 0.3 s saving can't show up through that kind of noise.

The same goes for the server-side chat. The guide's win came from 22 MB of page images. 0.4 MB of text is nothing for a home upload link, so there was nothing to save.

The biggest speed lever I found wasn't in the guide at all. At the "low" thinking setting, the small model sometimes thought for 30–340 tokens before answering, which added 0.5–4 seconds. That's more than any input-token trick could win back. If you want a faster first word, check how much the model is thinking before you start trimming the prompt.

## Numbers from someone else's stack

None of this means the guide is wrong. On Claude, from inside Anthropic's network, with a model that reads slower, I'd expect the levers to show up much more clearly. The large model is where caching might finally pay off in seconds, and I only tested caching on the small one[^5].

But that's the point. A latency number is a fact about one model, one network and one day. My rule now is to turn caching on for the money, always. For speed, look at thinking effort and the network first, and then measure, from where your users actually are, before trusting any lever.

*The full write-up, with every table, the code and the tests, is in the [lab repo](https://github.com/hakmimi/ai-engineering-lab/tree/main/topics/03-input-tokens-latency-contract-nli).*

[^1]: The input-token section of Anthropic's [Latency Optimization on the Claude API](https://platform.claude.com/cookbook/latency-optimization-latency-optimization#input-token-management), with [code and raw timings](https://github.com/anthropics/claude-cookbooks/tree/main/latency_optimization). The guide itself is careful to say short prompts don't get faster from caching.

[^2]: The NDAs and labels come from [ContractNLI](https://stanfordnlp.github.io/contract-nli/) (Koreeda & Manning, 2021), CC BY 4.0. Models were `gpt-6-luna` (small) everywhere and `gpt-6.1-sol` (large) for the prompt-size test, both at their lowest thinking effort. The OpenAI levers are close to Anthropic's, not the same: caching is automatic, so "off" means a random first line that breaks the match. All numbers are medians. The whole experiment cost about $3.55.

[^3]: About +0.12 s. I don't know why. My guess is that the cache sends a whole chat to one machine, which may queue.

[^4]: My first warm-up sent the pack plus "Reply with OK.", and OpenAI's cache needs the whole earlier prompt as the start. So 0 of 10 questions read from it. A warm-up has to send the shared start and nothing after it. After the fix, 10 of 10 did.

[^5]: The samples are also small: 3 to 13 chats or rounds per test, from one machine, on one day.
