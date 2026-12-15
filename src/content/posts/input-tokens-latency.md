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
series: "long-context"
draft: false
---

In 1967, at a computer conference, a computer scientist named Gene Amdahl made a point that sounds obvious once you hear it, and that people keep forgetting anyway[^1].

If you speed up one part of a job, the whole job can only get faster by as much as that part mattered. Make a step that takes 10% of the time ten thousand times faster, and the whole job gets about 1.11 times faster. You've done something heroic to the 10%, and the other 90% hasn't noticed.

It's called Amdahl's law now. It was written about computers, but it applies to almost anything. Before you speed something up, find out how much of the waiting it actually is.

<figure>
  <img src="/Blog/images/posts/gene-amdahl.jpg" alt="Gene Amdahl, an older man with white hair, speaking into a microphone" width="687" height="600" loading="lazy" />
  <figcaption>Gene Amdahl in 2008. Photo: <a href="https://commons.wikimedia.org/wiki/File:Amdahl_march_13_2008.jpg">Perry Kivolowitz</a>, <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>.</figcaption>
</figure>

<p class="pivot">I sped up the reading. The waiting was somewhere else.</p>

## The advice

Anthropic's latency guide makes a clean argument. The model reads every input token before it writes the first word. So send fewer tokens, and cache the ones you repeat[^2]. It tests four levers on Claude, and each one makes the first word come sooner: a smaller prompt, prompt caching, warming the cache before the user asks, and letting the server keep the chat so you don't upload it again.

It's a good guide, with its code and raw timings published. I wanted to know whether the same levers work for me: on OpenAI models, from my home connection, on a real job.

## An NDA desk

I built one. A legal team keeps a pack of contracts open and asks one question per turn: "Contract C07: may the receiving party share the information with its employees?" The contracts are real NDAs with lawyer-written labels, so every answer could be checked, and "faster" couldn't quietly mean "worse"[^3].

The 30-NDA pack is about 79,000 tokens of fixed text with a small question at the end. That's exactly the shape where caching should shine: a huge block that never changes, and a tiny part that does.

## The money part held

Caching cut my bill by **85%** on the big pack, and 80% on a single NDA. The guide says about 85%. About 92–94% of the input was read from the cache, and the price dropped almost exactly as promised.

![Bar chart for the long contract pack: caching cut the cost per chat from $0.1354 to $0.0209, while the first word came in 1.20 s with caching off and 1.56 s with it on.](/Blog/charts/input-tokens-latency.svg)

Answer quality stayed level in every test, so nothing got cheaper by getting worse. If you send the same big block of text again and again, turn caching on. It's free money.

## The speed part didn't

On Claude, the guide's first word came 1.7 seconds after the question without caching and 0.5 seconds with it. On my desk, the first word came in **1.20 seconds** with caching off and **1.56** with it on. That's not slower; it's noise. But it's certainly not faster.

The other levers did the same. Warming the cache first: 1.31 seconds cold, 1.64 warmed[^4]. Letting the server keep the chat cut my upload from 397 KB to 1.3 KB, a 99.7% cut, and the first word stayed exactly where it was. Even the size of the prompt barely mattered: an extra 100,000 tokens added about a second on the large model and 0.4 seconds on the small one.

I'll admit this one annoyed me. The guide's logic is sound, and I expected at least some of the speed-up. But the logic was fine. I was speeding up the wrong part.

## Amdahl's law, in a prompt

Here's the arithmetic. On the small model, reading costs about 0.4 seconds per 100,000 tokens. So caching all 79,000 tokens of my pack could save about 0.3 seconds, at most.

But a tiny prompt, with almost nothing to read, already took 0.89 seconds to come back. That's twice the guide's floor, and I think most of it is my network and the trip to the server. And every so often a call took 4 to 10 seconds for no reason in the request at all. One 83,000-token call took 9.7 seconds. A 0.3-second saving can't show through that kind of noise. The reading was the 10%. I'd made it much faster, and the other 90% hadn't noticed.

The server-side chat is the same story. The guide's big win came from 22 MB of page images, which takes real time to upload. My 0.4 MB of text was nothing for a home connection, so there was nothing to save.

And the biggest speed lever I found wasn't in the guide at all. At its lowest thinking setting, the small model sometimes thought for 30 to 340 tokens before answering. That added half a second to 4 seconds. More than any input-token trick could ever win back.

## What I'd take from it

**Turn caching on for the money. Always.** It worked exactly as promised: 80–85% off, with the same answers.

**Before you chase speed, find out where the time goes.** Time a tiny prompt first. If it's already slow, the problem isn't the reading, and no input-token trick will fix it.

**Watch the thinking.** On a reasoning model, a few hundred hidden tokens can cost more time than your whole prompt.

**Measure from where your users are.** A latency number is a fact about one model, one network and one day. The guide's numbers are true for Claude inside Anthropic's network. Mine are true for my desk.

None of this means the guide is wrong. On Claude, with a model that reads slower and a faster network, I'd expect the levers to show up much more clearly. But Amdahl's point holds everywhere. A trick that speeds up one part only matters as much as that part takes. Mine took about 0.3 seconds out of a second or more, and it vanished.

_The full write-up, with every table, the code and the tests, is in the [lab repo](https://github.com/hakmimi/ai-engineering-lab/tree/main/topics/03-input-tokens-latency-contract-nli)._

[^1]: From Wikipedia's [Amdahl's law](https://en.wikipedia.org/wiki/Amdahl%27s_law) article, including the 10% example. Amdahl presented the argument at the AFIPS Spring Joint Computer Conference in 1967. The page notes the law is often mixed up with the law of diminishing returns.

[^2]: The input-token section of Anthropic's [Latency Optimization on the Claude API](https://platform.claude.com/cookbook/latency-optimization-latency-optimization#input-token-management), with [code and raw timings](https://github.com/anthropics/claude-cookbooks/tree/main/latency_optimization). Its own numbers: about +0.25 s per 100,000 tokens, caching 1.7 s → 0.5 s, pre-warming 1.0 s → 0.8 s, and server-side chat 1.27 s → 0.63 s with the upload cut from 22.3 MB to 0.3 KB.

[^3]: 60 NDAs from [ContractNLI](https://stanfordnlp.github.io/contract-nli/) (Koreeda & Manning, 2021), CC BY 4.0. Models: `gpt-6-luna` (small) and `gpt-6.1-sol` (large), at their lowest thinking effort. OpenAI's caching is automatic, so "off" means a random first line that breaks the match. All numbers are medians of 3 to 13 chats or rounds per test, from one machine, on one day. The whole thing cost about $3.55.

[^4]: My first warm-up sent the pack plus "Reply with OK.", but OpenAI's cache needs the whole earlier prompt as the start. So 0 of 10 questions read from it. After the fix, 10 of 10 did.
