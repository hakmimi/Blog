---
title: "First or last?"
description: "Anthropic says to put the question after long documents, for up to 30% better answers. OpenAI's GPT-4.1 guide says to put instructions above them. I moved only the question in 5-NDA prompts. On held-out contracts: 80.9% with it first, 80.7% with it last, a tie. What did matter was where the documents sat: one layout was 4–5 times cheaper."
pubDatetime: 2026-12-31T10:00:00+02:00
tags: ["long-context", "prompting", "evals"]
source: ["anthropic"]
articles:
  - publisher: "Anthropic"
    title: "Prompting best practices: long context prompting"
    url: "https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices"
    date: 2026-12-15 # docs page with no date: the day it was read
topics: ["14-question-position-contract-nli"]
verdict: not-shown # TODO(yitzhak): confirm verdict
keyResult: "Question first 80.9% vs last 80.7%: a tie" # TODO(yitzhak): confirm
series: "long-context"
draft: false
---

In the 1880s, the German psychologist Hermann Ebbinghaus ran memory experiments on the most convenient subject he had: himself. Among the things he noticed was a pattern you've probably felt too. Give someone a list to remember, and they'll do best on the first few items and the last few. The middle is where things get lost[^1].

Psychologists call it the serial-position effect. Remembering the start better is the primacy effect. Remembering the end better is the recency effect. Both are real, and both have been measured many times since.

I thought of Ebbinghaus because of two prompting guides I trust. They both say position matters. They just point at different ends.

<figure>
  <img src="/Blog/images/posts/hermann-ebbinghaus.jpg" alt="A black-and-white portrait of Hermann Ebbinghaus, a bearded man with a pince-nez" width="775" height="640" loading="lazy" />
  <figcaption>Hermann Ebbinghaus. Photo: unknown author, <a href="https://commons.wikimedia.org/wiki/File:Ebbinghaus2.jpg">public domain</a>.</figcaption>
</figure>

<p class="pivot">One says put the question first. The other says last. I tried both.</p>

## Two guides, two answers

Anthropic's guide says to put long documents at the top of the prompt, and the question at the bottom. "Queries at the end can improve response quality by up to 30 percent in tests," it says, "especially with complex, multidocument inputs." It scopes that advice to prompts of 20,000 tokens and up[^2].

OpenAI's guide for GPT-4.1 says the best place for instructions is both before and after the documents. And if you only want them once, "above the provided context works better than below"[^3].

Neither shows the test behind it. Anthropic gives "up to 30 percent" with no data. OpenAI gives no number at all.

This is the kind of thing I'd normally just pick and forget. But I paste stacks of documents into prompts all the time in these experiments, and "up to 30 percent" is a lot to leave on the table. So I moved only the question, and measured.

## The same five contracts, the question moved

I reused the setup from my [last post](/Blog/posts/context-rot-contract-nli/). ContractNLI is a set of real NDAs where lawyers marked 17 statements about each one: the NDA says it, says the opposite, or doesn't mention it. Each question is about one NDA, packed in with 4 others, about 13,000–17,000 tokens in all[^4].

Then two versions, sending exactly the same text:

- **Question after:** the five NDAs, then the question. Anthropic's order.
- **Question before:** the question, then the five NDAs. OpenAI's order, roughly.

The rules and the answer format stayed at the top in both, in the API's instructions. Only the question moved. Each version ran three times on a main set and a held-out set, 68 questions each.

![Where the question sits in each layout: after the five NDAs, before them, and last post's layout with the NDAs in the instructions.](../../assets/images/question-position-contract-nli/process-diagram.png)

## A tie

On the held-out contracts, question before scored **80.9%**. Question after scored **80.7%**. That's 0.2 points, less than a single question. On the main set it was 77.5% against 76.5%, a one-point gap that's also less than a question. In both sets, the two versions' repeat scores overlapped almost completely[^5].

![Label right by where the question sits. Held-out: before 80.9%, after 80.7%. Main: before 77.5%, after 76.5%.](../../assets/images/question-position-contract-nli/label-right.svg)

Neither guide's order won. Neither one lost. On prompts this size, with this model, it didn't matter where the question went.

I'll be honest: that's a less exciting answer than I was hoping for. A tie doesn't make a good headline. But it's a useful one. It means I can stop going back and forth on this, and lay prompts out however is easiest to keep tidy.

And it's not really a knock on Anthropic. Its advice is for 20,000 tokens and up, and seven of my eight packs were under that. I tested next to its claim, not inside it. If the 30 percent shows up, it probably shows up with longer piles than these. I haven't tested that yet.

## The odd failure

There was one difference between the layouts, and I only found it because I read the answers the scorer couldn't read.

Four times, all with the question at the end, the model didn't answer. It asked for the question. "Please provide the statement you'd like me to judge," it said, when the statement was sitting right there, at the bottom of the prompt. With the question first, it never did that.

Four answers out of hundreds is rare. But it's a real failure, and it only showed up in the order one of the guides recommends. My guess is that after 15,000 tokens of contracts, a short question at the bottom is easy to mistake for part of the pile. That's a guess, not something I tested.

## The layout that mattered was the cache

Here's what surprised me. The position of the question didn't change the cost: about $0.0011 a question on main, either way. But where the documents sat did.

In my last post, the NDAs went in the API's instructions, and the question was the whole user message. That layout scored the same as both versions here, but it cost **$0.00030** a question on main, against **$0.00112**. On held-out, $0.00034 against $0.00169 or more. That's 4 to 5 times cheaper.

The reason is caching. When the start of a prompt matches a recent one, the API can reuse it and charge much less for it. With the NDAs in the instructions, 98% of the input came from the cache. I expected the question-last layout to get the same discount, since the pile came first there too. It didn't, and I don't know why yet. It cost the same as question-first[^6].

So I went looking for whether the question should go first or last, and found that a different choice saved most of the money.

## What I'd take from it

**At this size, put the question wherever it's easiest.** Before or after made no difference to the answers, on either set.

**Name the document in the question.** In both layouts the model never cited the wrong NDA. Last post found the same. The name did the steering, not the position.

**Keep the stuff you reuse at the front and unchanged.** If many questions share the same documents, put them in the fixed part of the prompt. Here that cut the cost per question by 4 to 5 times, with the same answers.

**Read the odd answers.** The only thing that set the layouts apart was four replies asking for a question that was already there. A score alone would have hidden them.

This was one model, `gpt-6-luna`, not Claude and not GPT-4.1, which is what each guide was written for. Most packs were under Anthropic's 20,000-token line, and I didn't test OpenAI's first choice, instructions at both ends. I didn't check the lawyers' labels by hand; I used ContractNLI's published key[^7].

Ebbinghaus found that people remember both ends of a list. This model, at this size, seemed to read the whole list fine. Wherever the question sat, it found it. All but four times.

_The full write-up, with every table, the code and the tests, is in the [lab repo](https://github.com/hakmimi/ai-engineering-lab/tree/main/topics/14-question-position-contract-nli)._

[^1]: From Wikipedia's [Serial-position effect](https://en.wikipedia.org/wiki/Serial-position_effect) article, which credits the term to Ebbinghaus's studies on himself.

[^2]: Anthropic, [Prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices), section "Long context prompting". It also says: "Place your long documents and inputs near the top of your prompt."

[^3]: OpenAI, [GPT-4.1 Prompting Guide](https://cookbook.openai.com/examples/gpt4-1_prompting_guide). Its first choice is instructions "at both the beginning and end of the provided context".

[^4]: [ContractNLI](https://stanfordnlp.github.io/contract-nli/) (Koreeda and Manning, 2021), CC BY 4.0. The same 5-NDA packs as last post: 13,055 input tokens per question on main and 16,572 on held-out, on average. Each question names its NDA by a code. The prompt text is last post's, unchanged; nothing was tuned.

[^5]: One question is about 1.5 points. Held-out repeats ranged 79.1–82.1% with the question after and 79.4–82.4% before. Always guessing the most common answer scores 41–44%. The model cited at least one of the lawyers' proof sentences a little more often with the question first (78.4% vs 76.2% held-out, 80.3% vs 74.6% main). Same direction on both sets, but only a handful of questions.

[^6]: With the NDAs in the user message, 67–76% of the input was cached, and that came from repeats 2 and 3 sending the exact same prompts again, not from sharing the pile between questions. Time per question didn't follow the layout: after was faster on main and slower on held-out.

[^7]: The runs cost $0.58. Two answers on the main set were lost to connection errors and counted apart, never as wrong. The code for the two layouts wasn't reviewed before the paid runs; the rest is last post's reviewed code.
