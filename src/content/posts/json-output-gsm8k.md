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

<figure class="investigation-map" id="investigation-map" aria-labelledby="investigation-title" aria-describedby="investigation-caption">
  <div class="investigation-root investigation-neutral">
    <h3 id="investigation-title">Does requiring JSON make a model worse at solving problems?</h3>
    <table aria-label="Held-out grade-school math results">
      <thead><tr><th scope="col">Reader</th><th scope="col">Free text</th><th scope="col">Instructed JSON</th><th scope="col">Enforced JSON</th></tr></thead>
      <tbody>
        <tr><th scope="row">Strict</th><td>52%</td><td>39%</td><td>36%</td></tr>
        <tr><th scope="row">Lenient</th><td>93%</td><td>93%</td><td>93%</td></tr>
      </tbody>
    </table>
    <p>Both readers scored the same saved responses. The three branches show what we examined in the original comparison and the later offline follow-up.</p>
  </div>
  <div class="investigation-branches">
    <section class="investigation-branch" aria-labelledby="investigation-model">
      <header class="investigation-neutral">
        <h3 id="investigation-model">The model</h3>
        <p>Did problem-solving change?</p>
      </header>
      <div class="investigation-unresolved">
        <span class="investigation-status">Unresolved</span>
        <p><strong>JSON makes the model solve fewer problems.</strong></p>
        <p>The gap nearly disappears with the lenient reader. Neither reader independently measures problem-solving.</p>
      </div>
      <div class="investigation-partial">
        <span class="investigation-status">Partially supported</span>
        <p><strong>Similar averages hide different outcomes.</strong></p>
        <p>Of 100 math questions, 89 passed all nine attempts, six failed all nine, and five varied. Some differences came from scoring.</p>
      </div>
    </section>
    <section class="investigation-branch" aria-labelledby="investigation-scorer" aria-describedby="investigation-shared">
      <header class="investigation-neutral">
        <h3 id="investigation-scorer">The scorer</h3>
        <p>Did the readers understand the answers?</p>
      </header>
      <div class="investigation-supported">
        <span class="investigation-status">Supported</span>
        <p><strong>Strict scoring rejects correct answers.</strong></p>
        <p>The strict reader rejected all nine answers giving an age of 109 years.</p>
      </div>
      <div class="investigation-rejected">
        <span class="investigation-status">Rejected · follow-up claim</span>
        <p><strong>The lenient reader always finds the intended answer.</strong></p>
        <p>It credited 480 in costs even though the response said earnings couldn’t be determined.</p>
      </div>
    </section>
    <section class="investigation-branch" aria-labelledby="investigation-benchmark" aria-describedby="investigation-shared">
      <header class="investigation-neutral">
        <h3 id="investigation-benchmark">The benchmark</h3>
        <p>Can we trust the key and reader agreement?</p>
      </header>
      <div class="investigation-supported">
        <span class="investigation-status">Supported by examples</span>
        <p><strong>Reference keys can make answers look wrong.</strong></p>
        <p>Four Last Letter items produce five letters under the literal instruction. The keys contain four.</p>
      </div>
      <div class="investigation-rejected">
        <span class="investigation-status">Rejected · follow-up claim</span>
        <p><strong>Reader agreement guarantees correctness.</strong></p>
        <p>Both readers rejected 1 hour and 35 minutes. The key’s 95 minutes is equivalent.</p>
      </div>
    </section>
  </div>
  <p class="investigation-shared" id="investigation-shared"><strong>Shared check across scorer and benchmark.</strong> The duration key was correct. Both readers missed the unit conversion.</p>
  <div class="investigation-conclusion investigation-neutral">
    <h3>The apparent JSON penalty depends heavily on how we measure performance.</h3>
    <p>The experiment shows measurement problems. An effect on actual problem-solving remains open.</p>
  </div>
  <div class="investigation-future investigation-unresolved">
    <p><strong>Future work</strong> · Independently assess problem-solving, estimate scorer errors, and test a numeric field with a downstream consumer.</p>
  </div>
  <ul class="investigation-legend" aria-label="Evidence status legend">
    <li class="investigation-neutral">Research step</li>
    <li class="investigation-supported">Supported</li>
    <li class="investigation-rejected">Rejected</li>
    <li class="investigation-partial">Partially supported</li>
    <li class="investigation-unresolved">Unresolved / future work</li>
  </ul>
  <figcaption id="investigation-caption">Three ways to investigate one score gap, using the original comparison and checks on the saved responses.</figcaption>
</figure>

“109 years old” solves the arithmetic, answers the question, and satisfies a schema that asks for a string. A program that needs a numeric age can still choke on it. All the JSON objects parsed. That tells me something about the handover and very little about whether the answer inside was right.

The score gap depended heavily on the reader. How much the format affects actual problem-solving is still open. I can see how many reasoning tokens the model used, but a token count can't tell me whether the reasoning was any good. And the examples I found in my own runs can't explain the results from Tam and colleagues' models.

What I want next time is a clear answer to two questions before I trust a score. Did the grader understand the answer? Did the key answer the question? The orbiter's numbers made it across the interface. What mattered was what the next program thought they meant.

_The [lab investigation](https://github.com/hakmimi/ai-engineering-lab/blob/main/topics/16-json-output-gsm8k/FOLLOW_UP_ANALYSIS.md) has the paired counts, scoring rules and examples._

[^1]: NASA, [Mars Climate Orbiter lesson learned](https://llis.nasa.gov/lesson/641).
[^2]: Tam et al., [Let Me Speak Freely?](https://arxiv.org/html/2408.02442), especially the evaluation method and Appendix E.
[^3]: Will Kurt, [.txt's Say What You Mean](https://blog.dottxt.ai/say-what-you-mean.html).
