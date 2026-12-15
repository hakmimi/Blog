---
title: "Say its name"
description: "Chroma's Context Rot report says models get worse as the input grows, even on simple tasks. I asked about one NDA alone, then buried it among up to 29 other NDAs, about 80,000 tokens. On held-out contracts the model got 80% right at every size and never cited the wrong NDA. The cost went up about 12 times; the answers didn't get worse."
pubDatetime: 2026-12-28T10:00:00+02:00
tags: ["long-context", "evals"]
articles:
  - publisher: "Chroma"
    title: "Context Rot: How Increasing Input Tokens Impacts LLM Performance"
    url: "https://www.trychroma.com/research/context-rot"
    date: 2025-07-14
topics: ["13-context-rot-contract-nli"]
verdict: not-shown # TODO(yitzhak): confirm verdict
keyResult: "80% right with 1 NDA or 30, zero wrong-NDA citations" # TODO(yitzhak): confirm
series: "long-context"
draft: false
---

In 1953, a scientist named Colin Cherry gave a name to a problem everybody already knew. You're at a party. Ten conversations are going on around you, all at the same volume. And yet you can follow the one you're in. He called it "the cocktail party problem"[^1].

Cherry tested it with two voices at once, and later with headphones that played a different message in each ear. People were asked to repeat one ear's message out loud, word by word. They could do it, and very little of the other ear's message got through.

A few years later, in 1959, Neville Moray found the exception. Almost nothing got through from the ignored ear, except things that mattered to the listener. People could pick out their own name.

That's the bit I keep thinking about. Your brain doesn't stop listening to the other conversations. It just knows what it's listening for.

<figure>
  <img src="/Blog/images/posts/cocktail-party-1961.jpg" alt="A black-and-white photo of guests talking in small groups at a 1961 cocktail party" width="1280" height="876" loading="lazy" />
  <figcaption>A cocktail party at the Imperial Hotel in Tokyo, 13 March 1961. Photo: <a href="https://commons.wikimedia.org/wiki/File:Cocktail_Party_At_The_Imperial_Hotel_March_13,_1961_(Tokyo,_Japan)_(496610682).jpg">takomabibelot</a>, <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a>.</figcaption>
</figure>

<p class="pivot">I buried a contract in a pile of 29 others, and gave the model its name.</p>

## More context can hurt, they say

Chroma, which makes a database for AI apps, published a report in 2025 called _Context Rot_[^2]. They tested 18 models and found that performance "varies significantly as input length changes, even on simple tasks." Longer inputs meant worse answers. Even one look-alike distractor hurt. And, strangely, models did better when the filler text around the answer was shuffled into nonsense than when it read like a real document.

It's a careful report. Its authors say it doesn't cover every real-world use, and they don't know why the shuffle result happens. But the takeaway people draw from it is simple: only send the model what it needs. Every extra page costs you in answers, not just in money.

I wanted to see that on a real job. Their tests hide a sentence in essays and papers. I used contracts.

## One NDA, then thirty

I've used ContractNLI [before](/Blog/posts/prompt-vs-workflow/). It's a set of real NDAs, the agreements companies sign before they share secrets. Lawyers read each one and marked 17 statements about it: the NDA says it, the NDA says the opposite, or the NDA doesn't mention it. They also marked the sentences that prove each answer[^3].

So the task is: here's an NDA and a statement, which of the three is it, and which sentences show it? Then I made the job harder, without changing the question:

- The NDA alone, about 2,000–3,000 tokens.
- The NDA among 4 other NDAs.
- Among 14 others.
- Among 29 others, about 80,000 tokens.

The other NDAs are nasty distractors. They cover the same clauses in other words, sometimes the exact same words. If any pile of text should confuse a model about which contract says what, it's a pile of other NDAs.

Every NDA got a short code, like C07, and every question named one: "Contract C07: the receiving party may share with employees." The model had to answer with a label and cite the sentences it used, by contract code and number. That last part matters. If the model got lost in the pile, I could see it: it would cite a sentence from the wrong NDA.

I also made a shuffled version of each pile, to test Chroma's strangest result. The NDA being asked about stayed whole and in place. Every other NDA's sentences got mixed together into word salad.

![How a question is built and scored: the asked NDA sits inside a pack of other NDAs, and the answer is checked against the lawyers' label and evidence.](../../assets/images/context-rot-contract-nli/process-diagram.png)

## Nothing rotted

On the held-out contracts, the ones I never adjusted anything on, the model got **80%** right with the NDA alone. With 5 NDAs: 80%. With 15: 80%. With 30, about 36 times as much text: **80%**.

![Label right by pack size, in order and shuffled. Held-out: 80% at every size. Main set: 75%, 77%, 75%, 74%.](../../assets/images/context-rot-contract-nli/label-right-by-size.svg)

The main set looked the same, just lower: 75%, 77%, 75%, 74%. One question is worth 1.5 points here, so those wiggles are noise. Always guessing the most common answer scores 41–44%, so the model was doing real work the whole time[^4].

And the number I'd built the test around, citations to the wrong NDA? Zero. Not low. Zero, at every size, in order and shuffled, on both sets. The model never once cited a sentence from a contract it wasn't asked about.

The shuffle didn't do much either. Shuffled piles scored 80–81% on held-out, against 80% in order. On the main set, one size showed a 5-point gap, and the others didn't, so I don't read it as Chroma's effect.

Honestly, I expected the opposite. Before the runs, Claude, the AI I build these experiments with, wrote down guesses: 78% alone, falling to 68% at 30 NDAs, with wrong-contract citations creeping up. It sounded right. It's what the report said, and it's what "more noise, worse answers" feels like it should mean. The chart came back flat.

## The rot was in the bill

Something did get worse with size. The price.

On held-out, a question about the NDA alone cost $0.00011. With 30 NDAs it cost $0.00133, about 12 times more, and that's with 98% of the input coming from the cache, which is much cheaper than fresh input. Time barely moved: 3.8 seconds to 4.2.

There was one small sign of strain. On the main set, at 30 NDAs, the model gave the same answer in all three repeats for 72% of questions, against 85–90% for the smaller piles. On held-out it was 91%, so it's not a clear pattern. I'd still watch for it.

## Why I think it held up

I don't think this means Chroma is wrong. I think it means my test was easier than theirs in one specific way, and that way is useful.

Their tasks make the model search: somewhere in this text is the sentence you need. My task gave it an address. Every question said "Contract C07", and every NDA wore its code. The model didn't have to find the right document. It had to read the one it was pointed to, and ignore the rest.

That's Moray's finding, in a prompt. People at a party ignore nearly everything, except their own name. My model ignored 29 contracts, because the question said exactly which one it was listening for.

## What I'd take from it

**Give every document a name, and put the name in the question.** If you pack many documents into one prompt, label each one and say which one you mean. In my test that was enough to make 80,000 tokens of look-alikes harmless.

**Ask for citations with the document's name on them.** It turns "did the model get confused?" into a number you can count. Here the count was zero, and I only know that because I asked for it.

**At this size, trimming saves money, not answers.** If you paste everything in "just in case", you probably won't pay in accuracy. You'll pay about 6–12 times more per question.

**Don't turn one report into a rule.** Chroma tested search-like tasks on 18 models. I tested one cheap model on one kind of question, with a hint in every question. Both results can be true. The question is which one looks like your job.

This was one model, `gpt-6-luna`, up to about 80,000 tokens, and 68 questions per set. I didn't check the lawyers' labels by hand; I used ContractNLI's published key. And the runs weren't perfectly clean: one run hit OpenAI's rate limit and was redone, and two runs were accidentally done twice. Everything is counted in the cost, and none of it changes the picture[^5].

When a test doesn't find the problem everybody warned you about, it's tempting to be disappointed. I'm not. Knowing a model can hold its place in 30 look-alike contracts, as long as you tell it where to look, is more useful to me than one more chart going down.

_The full write-up, with every table, the code and the tests, is in the [lab repo](https://github.com/hakmimi/ai-engineering-lab/tree/main/topics/13-context-rot-contract-nli)._

[^1]: From Wikipedia's [Cocktail party effect](https://en.wikipedia.org/wiki/Cocktail_party_effect) article, including Moray's 1959 finding, which was based on 12 people. The article notes the name effect has since been repeated in a larger, pre-registered study.

[^2]: Kelly Hong, Anton Troynikov and Jeff Huber, [Context Rot: How Increasing Input Tokens Impacts LLM Performance](https://www.trychroma.com/research/context-rot), Chroma, July 2025.

[^3]: [ContractNLI](https://stanfordnlp.github.io/contract-nli/) (Koreeda and Manning, 2021), CC BY 4.0. I reused 60 NDAs from an earlier post: 30 for the main set and 30 held out. In each set I asked about 4 NDAs × 17 statements = 68 questions, three times each. The asked NDA sits at the same relative depth in every pile, so a bigger pile doesn't also move it.

[^4]: "Right" means the label matches the lawyers'. The model also cited at least one of the lawyers' proof sentences for 76% of held-out questions alone and 80% at 30 NDAs. The model is `gpt-6-luna`. The NDAs sit in the API's instructions, and the question is the user message.

[^5]: The whole topic cost $2.20, including the redone and duplicate runs. On the main set, the first 30-NDA run lost 29 of 204 answers to the rate limit, so I ran it again one pile at a time; the tables use that run. On held-out, 3 answers were lost the same way and counted apart, never as wrong.
