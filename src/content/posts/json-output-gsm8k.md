---
title: "109 years old"
description: "A strict scorer made JSON look worse at grade-school math. Reading the same answers differently nearly erased the gap, then a closer look uncovered mistakes in both readers and some benchmark keys."
pubDatetime: 2027-01-07T10:00:00+02:00
tags: ["structured-output", "evals"]
articles:
  - publisher: "Tam et al. (arXiv)"
    title: "Let Me Speak Freely? A Study on the Impact of Format Restrictions on Performance of Large Language Models"
    url: "https://arxiv.org/abs/2408.02442"
    date: 2024-08-05
topics: ["16-json-output-gsm8k"]
verdict: not-shown # TODO(yitzhak): confirm verdict
keyResult: "52% versus 36% with strict scoring, about 93% across formats with a common lenient reader" # TODO(yitzhak): confirm
draft: false
---

On 23 September 1999, NASA's Mars Climate Orbiter approached Mars and was never heard from again.[^1]

The investigation traced the loss to a handover between two pieces of ground software. One supplied thruster impulse in pound-force seconds. The other expected newton-seconds. A number can look perfectly reasonable while the program reading it gives it the wrong meaning.

<figure>
  <img src="/Blog/images/posts/mars-climate-orbiter.jpg" alt="An artist's painting of the Mars Climate Orbiter, a box-shaped spacecraft with one long solar panel, above the orange surface of Mars" width="1280" height="965" loading="lazy" />
  <figcaption>An artist's view of the Mars Climate Orbiter at Mars, the arrival it never made. Image: <a href="https://commons.wikimedia.org/wiki/File:Mars_Climate_Orbiter_-_artist_depiction_-_climate-orbiter-browse.jpg">NASA/JPL</a>, public domain.</figcaption>
</figure>

<p class="pivot">I ran into a much smaller version of that problem while grading an answer about someone's age.</p>

## One question, three ways to answer

Does making a model answer in JSON make it worse at solving the problem? Tam and colleagues reported lower scores under some format restrictions. They used a model to extract answers in their main evaluation and also compared extraction methods. Will Kurt at .txt challenged parts of the setup and reported similar or better scores with structured output in his own runs.[^2][^3]

I tried the question with one newer model, on grade-school math and a task that asks for the last letters of words. First I asked for working followed by an answer line. Then I asked for JSON with a field for the working and a field for the answer. For the third version I used exactly the same JSON prompt and let the API enforce the schema. Both fields had to be strings.

![The three answer formats.](../../assets/images/json-output-gsm8k/process-diagram.png)

I built two readers into the original experiment. The strict one looks for the requested answer line or JSON field, then expects a number it can compare with the math key. The forgiving one can find the number inside an answer like “109 years old.” I ran each question three times per format.

## The penalty nearly vanished

On the held-out math questions, the strict reader gave free text **52%**, JSON by instruction **39%**, and JSON with an enforced schema **36%**. The forgiving reader put all three at about **93%**. Those are two readings of the same saved responses. The model never answered a second time for the forgiving reader.

![Held-out math scores by format. Strict scores were 52%, 39%, and 36%. All three lenient scores round to 93%.](../../assets/images/json-output-gsm8k/right.svg)

The age question shows why this matters. The key says `109`. Every response gave “109 years” or “109 years old.” Every response failed the strict reader. There was nothing surprising about the arithmetic. I had built a reader that couldn't see the answer through the units.

I could have stopped there. Then I looked at what the forgiving reader was giving credit for.

## The other reader gets things wrong too

One question asks how much a dance studio earns, but gives what it costs to run. The model sometimes explains that you can calculate **$480 in costs** and that you can't tell what the studio earns. The reader finds 480 and gives it a point because the key says 480. The model's useful observation disappears on its way into the score.

The readers can also agree on a bad call. On another question, every response gives an hour and 35 minutes. The key says 95 minutes. The strict reader rejects the phrase and the forgiving one takes the last number, 35. Both mark the answer wrong.

I also compared the same math questions across the nine saved answers per question. By the forgiving reader, **89 out of 100** passed every time, six failed every time, and five had mixed outcomes. The close averages mostly came from the same questions passing. Some of the apparent differences, like giving a duration in different units, came from the reader. In Last Letter, I found four questions where following the instruction literally gave five letters and the published key gave four. Both readers agreed with the key. That agreement was worth checking.

<figure>
  <img src="/Blog/charts/json-investigation.svg" alt="Research flow from the JSON question through two scores on the same answers, then checks of answer extraction, paired outcomes and benchmark keys. The strict reader missed correct answers, the forgiving reader also made errors, and the effect on problem-solving remains open." loading="lazy" width="420" />
  <figcaption>How the investigation evolved, from the original comparison to the checks that changed my interpretation.</figcaption>
</figure>

“109 years old” solves the arithmetic, answers the question, and satisfies a schema that asks for a string. A program that needs a numeric age can still choke on it. All the JSON objects parsed. That tells me something about the handover and very little about whether the answer inside was right.

The score gap depended heavily on the reader. How much the format affects actual problem-solving is still open. I can see how many reasoning tokens the model used, but a token count can't tell me whether the reasoning was any good. And the examples I found in my own runs can't explain the results from Tam and colleagues' models.

What I want next time is a clear answer to two questions before I trust a score. Did the grader understand the answer? Did the key answer the question? The orbiter's numbers made it across the interface. What mattered was what the next program thought they meant.

_The [lab investigation](https://github.com/hakmimi/ai-engineering-lab/blob/main/topics/16-json-output-gsm8k/FOLLOW_UP_ANALYSIS.md) has the paired counts, scoring rules and examples._

[^1]: NASA, [Mars Climate Orbiter lesson learned](https://llis.nasa.gov/lesson/641).
[^2]: Tam et al., [Let Me Speak Freely?](https://arxiv.org/html/2408.02442), especially the evaluation method and Appendix E.
[^3]: Will Kurt, [.txt's Say What You Mean](https://blog.dottxt.ai/say-what-you-mean.html).
