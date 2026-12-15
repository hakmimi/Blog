---
title: "109 years old"
description: "A 2024 paper found that asking a model for JSON made it worse at reasoning. On GSM8K math with a current model, a strict reader agreed: 52% right in free text, 36% with a strict JSON schema. A lenient reader gave 93% for all three formats. The JSON was always valid. The model just wrote \"109 years old\" where the key said 109."
pubDatetime: 2027-01-07T10:00:00+02:00
tags: ["structured-output", "evals"]
articles:
  - publisher: "Tam et al. (arXiv)"
    title: "Let Me Speak Freely? A Study on the Impact of Format Restrictions on Performance of Large Language Models"
    url: "https://arxiv.org/abs/2408.02442"
    date: 2024-08-05
topics: ["16-json-output-gsm8k"]
verdict: not-shown # TODO(yitzhak): confirm verdict
keyResult: "Lenient reader: 93% in free text, JSON and strict schema" # TODO(yitzhak): confirm
draft: false
---

On 23 September 1999, NASA's Mars Climate Orbiter fired its engine to swing into orbit around Mars, and was never heard from again[^1].

The investigation found the cause in a piece of ground software. One program, built by Lockheed Martin, reported the push from the spacecraft's thrusters in pound-force seconds. The program that used those numbers, supplied by NASA, expected newton-seconds, as the interface spec required. Every number was off by a factor of 4.45. The orbiter came in far too low. The program had cost $327.6 million.

The math in both programs was fine. The numbers were fine. What broke was the agreement about what a number means when it's handed from one program to the next.

NASA's associate administrator for space science put it bluntly: "The problem here was not the error." The problem was that NASA's checks didn't catch it.

<figure>
  <img src="/Blog/images/posts/mars-climate-orbiter.jpg" alt="An artist's painting of the Mars Climate Orbiter, a box-shaped spacecraft with one long solar panel, above the orange surface of Mars" width="1280" height="965" loading="lazy" />
  <figcaption>An artist's view of the Mars Climate Orbiter at Mars, the arrival it never made. Image: <a href="https://commons.wikimedia.org/wiki/File:Mars_Climate_Orbiter_-_artist_depiction_-_climate-orbiter-browse.jpg">NASA/JPL</a>, public domain.</figcaption>
</figure>

<p class="pivot">My model got the math right too. It was the handover that failed.</p>

## Does JSON make models dumber?

A lot of apps want JSON back from a model, because code has to read the answer. So a 2024 paper called _Let Me Speak Freely?_ is worth a close look. Its authors, Tam and colleagues, found "a significant decline in LLMs reasoning abilities under format restrictions", and that stricter formats generally hurt more[^2]. On grade-school math, gpt-4o-mini scored 94.57 in free text, and 87.17 when asked for JSON.

A company called .txt, which makes tools for structured output, wrote a reply called _Say What You Mean_[^3]. Their point: the free-text and JSON runs used different prompts, and the code that read the answers was part of the problem. With one prompt for both, their model did as well or better in JSON.

That's a real disagreement, and both sides tested 2024 models. Current models think before they answer, in hidden tokens. So I asked the question again on one of those, with the .txt critique built in from the start.

## Same words, three ways to answer

I used two tasks. GSM8K is grade-school word problems, each with a number as the answer. Last Letter is a little puzzle: take the last letter of each of four names and join them. Both papers used both[^4].

Three versions of the prompt, identical except for the part about format:

- **Free text.** Work it out, then end with one line: `Answer: <the final answer only>`.
- **JSON by instruction.** Work it out, and reply with only a JSON object with two keys: `reasoning`, then `answer`.
- **Strict JSON schema.** The same words, and the API enforces that shape. The model can't send anything else.

![The three formats: free text with an answer line, JSON by instruction, and JSON enforced by a schema.](../../assets/images/json-output-gsm8k/process-diagram.png)

And I read every answer twice. A **strict reader** takes exactly what each format asked for: the `Answer:` line, or the `answer` key, and compares it to the key as a number. A **lenient reader** is more forgiving: it looks for the answer wherever it is, and pulls the number out of a longer value. If the two readers disagree, the reader mattered.

## Two readers, two stories

Here's the strict reader on the 100 held-out math questions: free text **52%**, JSON by instruction **39%**, strict schema **36%**.

If I'd stopped there, I'd have had a clean headline. JSON costs 13 points. The strict schema costs 16. Tam and colleagues were right, and on a current model it's even worse.

Here's the lenient reader on the same answers: **93%**, **93%**, **93%**.

![Strict and lenient right answers by format. GSM8K held-out, strict: 52%, 39%, 36%; lenient: 93% for all three. Last Letter: 96–98% for all formats with both readers.](../../assets/images/json-output-gsm8k/right.svg)

Same answers, same model, same runs. One reader says JSON is a disaster. The other says it makes no difference at all.

## What was in the box

So I looked at what the model actually wrote. Not one reply had broken JSON. Zero, in every format, on every set. Nothing was cut off, and no call failed. The model followed the format perfectly.

The trouble was inside the `answer` field. The model would work out the problem correctly, and then write `"answer": "109 years old"`. Or "21 cookies". The key says 109. The strict reader sees "109 years old", can't read it as a number, and marks it wrong.

Free text did it too, just less. On the held-out math set, the lenient reader found a right answer the strict one missed in 123 of 300 free-text answers. With JSON: 161. With the strict schema: 171. Asking for JSON made the model more likely to add the units, and a strict reader turns every one of those into a wrong answer[^5].

That's the Mars orbiter in miniature. The number was right. The agreement about what goes in the box wasn't. And my strict schema didn't help, because it only said `answer` is a string. "109 years old" is a perfectly good string.

Honestly, this is the result that scared me a little. Claude, the AI I build these experiments with, wrote down guesses before the runs: about 93–94% for every format with the strict reader. It missed by 40 points on free text and more on JSON. And if I'd only built the strict reader, I wouldn't have known it was the reader. I'd have written a confident post confirming the paper. The second reader was the only reason I looked inside the box.

## The letter puzzle didn't care

Last Letter answers are four letters with no room for units, so there was nothing to get wrong. Every format scored **98%** on the held-out set and **96%** on the main set, with both readers.

Almost all the misses were on two questions where the published key handles a two-word name in an odd way, taking one letter for the whole name. I kept the key as it is. Those two questions account for 18 of the 21 wrong held-out answers.

## JSON didn't change the thinking

The worry in the original paper is that a format squeezes the model's reasoning. On a model that thinks before it writes, I could check that directly. On the held-out math set, the model used **70** hidden reasoning tokens per answer in free text, **71** with JSON, and **65** with the strict schema.

![Reasoning and visible tokens per answer by format, held-out sets.](../../assets/images/json-output-gsm8k/tokens.svg)

Basically the same. The thinking happens first, and then the model wraps the answer in whatever format you asked for. The wrapper doesn't reach back into the thinking.

## What I'd take from it

**Look at the values, not just the format.** Every reply was valid JSON, and that told me nothing about whether the answer was usable. "The JSON parsed" is not the same as "the answer is right".

**Make the box say what you need.** My schema said `answer` is a string, so "109 years old" passed. If your code needs a number, make the schema say number. I haven't tested whether that fixes it, but it's the obvious next step.

**When you score a format, use two readers.** A strict reader alone told me JSON costs 16 points. It doesn't, on this model. The gap between the two readers is the size of your parsing problem, and here it was most of the result.

**Don't fear JSON on a model that thinks first.** The reasoning didn't change. The score didn't change, once I read it fairly.

This is one model, `gpt-6-luna`, not the papers' models, on two tasks with 3 runs each. A model without hidden reasoning, one that has to think while it writes the JSON, might lose more. The lenient reader is my guess at a forgiving parser, and it could be wrong on some answers. I didn't check the answer keys by hand; I used them as published[^6].

The orbiter was lost because two programs never agreed on what a number meant, and nobody checked the handover. My model and my scorer had the same problem, and I only caught it because the test read every answer twice.

_The full write-up, with every table, the code and the tests, is in the [lab repo](https://github.com/hakmimi/ai-engineering-lab/tree/main/topics/16-json-output-gsm8k)._

[^1]: From Wikipedia's [Mars Climate Orbiter](https://en.wikipedia.org/wiki/Mars_Climate_Orbiter) article, including the 4.45 factor, the $327.6 million total (NASA's figure for the orbiter and lander together) and Edward Weiler's quote.

[^2]: Zhi Rui Tam, Cheng-Kuang Wu, Yi-Lin Tsai, Chieh-Yen Lin, Hung-yi Lee and Yun-Nung Chen, [Let Me Speak Freely?](https://arxiv.org/abs/2408.02442), 2024. The gpt-4o-mini GSM8K numbers are theirs: 94.57 free text, 87.17 JSON by instruction, 91.71 with a JSON schema.

[^3]: Will Kurt, .txt, [Say What You Mean](https://blog.dottxt.ai/say-what-you-mean.html). With one prompt for both, Llama-3-8B scored 0.78 structured against 0.77 free on GSM8K, and 0.77 against 0.73 on Last Letter.

[^4]: [GSM8K](https://github.com/openai/grade-school-math) (Cobbe et al., 2021), MIT licence. Last Letter is the Hugging Face set `ChilleD/LastLetterConcat`, the version both articles used; it has no licence, so none of its text is in my repo. Main set: 60 GSM8K and 50 Last Letter questions. Held-out: 100 of each, never tuned on.

[^5]: On the 60-question main set: strict 53%, 43%, 38%; lenient 95%, 94%, 95%. One held-out question is 1 point. Every answer cost about $0.0001.

[^6]: The whole topic cost $0.22. A review before any money was spent found five problems in the readers and the runner, all fixed first; re-scoring every saved answer with the final code changed nothing.
