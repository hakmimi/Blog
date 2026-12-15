---
title: "The line that stopped working"
description: "OpenAI's reasoning guide says models that already reason don't need \"think step by step\". On 60 new BIRD text-to-SQL questions, the plain prompt got 59.9% right, step by step 58.2%, and three worked examples 59.9%: a tie. The model already thought about 180–220 hidden tokens per answer, and the line barely changed that."
pubDatetime: 2027-01-04T10:00:00+02:00
tags: ["prompting", "sql", "evals"]
articles:
  - publisher: "OpenAI"
    title: "Reasoning best practices"
    url: "https://developers.openai.com/api/docs/guides/reasoning-best-practices"
    date: 2026-12-15 # docs page with no date: the day it was read
topics: ["15-step-by-step-reasoning-bird"]
verdict: holds # TODO(yitzhak): confirm verdict
keyResult: "Plain 59.9% vs step by step 58.2%: a tie" # TODO(yitzhak): confirm
series: "text-to-sql"
draft: false
---

In May 2022, a team of researchers posted a paper with a very small idea in it. Before a language model answered a question, they added five words: "Let's think step by step."[^1]

That was it. No training, no examples. On a set of simple math word problems, one model's score went from 17.7% to 78.7%. On grade-school math, from 10.4% to 40.7%. The model had been jumping straight to an answer. Asked to show its work first, it got most of them right.

Those five words travelled far. "Think step by step" became the kind of line you add without thinking, because it can't hurt.

Then the models changed. The newer ones, often called reasoning models, think before they answer on their own, in hidden tokens you pay for but don't see. And OpenAI's guide for these models now says to leave the line out.

<figure>
  <img src="/Blog/images/posts/blackboard-thies.jpg" alt="A school blackboard covered in handwritten equations, worked line by line" width="1280" height="960" loading="lazy" />
  <figcaption>Working it out, one line at a time: a blackboard in Thiès, Senegal, in 2014. Photo: <a href="https://commons.wikimedia.org/wiki/File:Tableau_noir_avec_maths_%C3%A0_Thi%C3%A8s_-_01.jpg">GastelEtzwane</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.</figcaption>
</figure>

<p class="pivot">The most famous line in prompting might do nothing now. I wanted to see it do nothing.</p>

## What OpenAI says

The guide's advice is short. Keep prompts simple and direct; the model reasons by itself. Telling it to "think step by step" or "explain your reasoning" is "unnecessary", it says, and "may not enhance performance (and can sometimes hinder it)". And if you're tempted to add examples: "Try zero shot first, then few shot if needed"[^2].

As usual, no numbers. How much does the old line hurt, if it hurts? Do examples still earn their place? The guide doesn't say.

## One line, changed

I used the task this series keeps coming back to: BIRD, plain-English questions about real databases, where the model writes SQL and a query is right if it returns the same rows as the benchmark's[^3]. I drew 60 new questions for this one, from databases no earlier post had tested on.

Three prompts, identical except for one part:

- **Plain.** The schema, the question, a hint, and "Put only the final query in `<sql></sql>`."
- **Step by step.** The same, but the last line starts "Think step by step, then…"
- **Three examples.** Plain, plus three worked examples, a question and its correct SQL, before the real question.

![The three prompts, from plain to three examples.](../../assets/images/step-by-step-reasoning-bird/process-diagram.png)

Building "plain" turned out to be the most useful part of the whole experiment. The prompt I started from, the one from earlier posts in this series, ended with "Think it through in `<thoughts>`". I'd stopped seeing it. My plain prompt already had a step-by-step line in it, in different words. I had to take it out to get a real baseline.

## A three-way tie

On the 60 new questions, the plain prompt got **59.9%** right. Step by step got **58.2%**. Three examples got **59.9%**.

![Right answers by prompt. New held-out set: plain 59.9%, step by step 58.2%, three examples 59.9%. Main set: 55.0%, 55.6%, 55.6%.](../../assets/images/step-by-step-reasoning-bird/right.svg)

The gap between plain and step by step is about one question. The main set I'd used before told the same story, the other way round: 55.0% plain, 55.6% for both the others. And the noise is bigger than any of those gaps. Three runs of the three-example prompt ranged from 55.9% to 62.7%. One prompt, run three times, moved more than switching prompts did[^4].

So: no help, and no clear harm either. If "can sometimes hinder" is true, it's too small to see on 60 questions.

## It was already thinking

Here's the part I found most interesting. The API reports how many hidden reasoning tokens the model used on each answer. With the plain prompt, on the main set, that was **221.5** per question. With step by step: **223.3**.

![Reasoning and visible tokens per answer, by prompt.](../../assets/images/step-by-step-reasoning-bird/tokens.svg)

Two tokens. The model was told to think step by step, and it thought almost exactly as much as when nobody asked. On the held-out set it was 180.5 against 188.9, still small. The answer it actually wrote didn't change either: 69.4 visible tokens against 69.5.

Before the runs, Claude, the AI I build these experiments with, guessed the line would make no difference to the score but make the model write more. Half right. No difference, and no extra writing either.

That's what makes this a little sad, honestly. Kojima's line worked because it got the model to do something it wasn't doing: think before answering. These models already do that. The thinking moved inside the model. The line is now asking for something that's already happening.

## Examples didn't help either

I half expected the examples to win. Seeing three finished queries for this exact database style feels like it should help a model writing the fourth.

It didn't. 59.9% on held-out, the same as plain. 55.6% on main, the same as step by step. The one thing the examples did change was the thinking: they cut it a bit, to 169 reasoning tokens on held-out from 180.5. Maybe seeing finished queries leaves less to work out. That made them slightly cheaper, at $0.00017 a question instead of $0.00018. Not a reason to add them.

The guide said to start zero shot and add examples only if needed. Here, they weren't needed.

## What I'd change in my prompts

**Drop "think step by step" for reasoning models.** On this task it cost nothing and bought nothing. Leaving it in isn't harmful, but it's a line that makes you believe you've done something.

**Read your plain prompt again.** Mine had a think-first line I'd stopped noticing. If your baseline already tells the model to think, you're not comparing against plain. You're comparing two versions of the same trick.

**Start zero shot, and test examples on held-out questions.** Three runs of the same prompt spread across almost 7 points. A single lucky run would have made the examples look like a win.

**Look at the hidden tokens.** The score said "no difference". The reasoning tokens said why: the model was already doing what the line asks for.

This is one small, cheap model, `gpt-6-luna`, at its default reasoning setting, on 60 questions with three runs each. A bigger model or a different setting might react differently, and I didn't test "explain your reasoning". I didn't check BIRD's answers by hand; I used the published queries. One held-out question couldn't be scored because the benchmark's own query timed out, so held-out accuracy is out of 59[^5].

There's a nice kind of ending here. A trick that once took a model from 18% to 79% went from essential to invisible in under five years. Not because it was wrong, but because it was right enough that it got built in. The best prompting tricks don't die. They move into the model, and the line in your prompt is just left there.

_The full write-up, with every table, the code and the tests, is in the [lab repo](https://github.com/hakmimi/ai-engineering-lab/tree/main/topics/15-step-by-step-reasoning-bird)._

[^1]: Takeshi Kojima, Shixiang Shane Gu, Machel Reid, Yutaka Matsuo and Yusuke Iwasawa, [Large Language Models are Zero-Shot Reasoners](https://arxiv.org/abs/2205.11916), NeurIPS 2022. The numbers are from its abstract, for InstructGPT (text-davinci-002) on MultiArith and GSM8K. The phrase they added is "Let's think step by step".

[^2]: OpenAI, [Reasoning best practices](https://developers.openai.com/api/docs/guides/reasoning-best-practices).

[^3]: [BIRD](https://bird-bench.github.io/) Mini-Dev (Li et al.), CC BY-SA 4.0. Main set: the same 60 questions on 6 databases as earlier posts. New held-out set: 60 questions on the 5 other databases that no earlier post used (18 simple, 30 moderate, 12 challenging). The three examples are one simple, one moderate and one challenging question from main databases, used by no test set.

[^4]: One question is worth about 1.7 points. The hardest held-out questions moved the most, step by step 47.2% against plain 52.8%, but there are only 12 of them, and on the main set it went the other way (44.4% against 41.7%). There were no API errors and no unreadable answers.

[^5]: BIRD's query for held-out question 518 didn't finish within the time limit, so it's left out of accuracy for every prompt. The whole topic cost $0.21.
