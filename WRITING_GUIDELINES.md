# Writing guidelines

Practical guidance drawn from [PHILOSOPHY.md](PHILOSOPHY.md). These are **principles, not a template**: no post needs the same sections, a history story, a verdict, a limits box, a research label or a list of next questions. Use what helps this post.

**Easy to read. Hard to dismiss.** The post tells the story; the [lab repo](https://github.com/hakmimi/ai-engineering-lab) holds the method, the statistics and the code.

## Voice

- **Personal and conversational.** First person, plain words, short sentences. Write like a curious data scientist telling a friend what happened, not like a paper.
- **Explain, don't decorate.** If a technical word is needed, explain it in a few words the first time.
- **Follow the curiosity.** Say what you expected, what surprised you, and what you'd look at next if it's genuinely interesting.
- **"What moved?"** is the question behind the work. Use it as a way of thinking, not a phrase every post must contain.

## Structure

- **Vary it.** Some posts open with a story, some with a failure, some with the question itself. Don't repeat the same opening and closing moves post after post.
- **History when it lights the point.** A true story with the same shape as the result is welcome; cite its source in a footnote. Never invent a story, a quote or a date, and skip the story when it doesn't fit.
- **A practical takeaway** a reader can use is usually worth a short paragraph. One clear point beats a list.
- About 6–7 minutes is a good length; the site counts 220 words a minute.

## Claims and evidence

- **Size the conclusion to the evidence.** A result belongs to the model, data, task and setup tested. Say "on these 60 questions with this model", not "agents fail".
- **Test the implementation you built, not the whole idea.** One evaluator loop that failed doesn't disprove evaluator loops.
- **Put the important limit next to the result it affects**, in the text, not only in a footnote. Details can go to footnotes and the lab.
- **Say how sure you are**, in plain words ("one question is worth almost 2 points here, so this gap is noise"). Never add statistics, intervals or tests that the lab hasn't computed.
- **Exploratory or confirmatory, when it matters.** If a finding came from poking around after the fact, say so; if it was the planned test, that's worth saying too. A post can have both. No formal label is required.
- **Unexpected findings are welcome.** They are often the best part. Report them, and say if they still need testing.
- **Verdicts are optional.** Give one when a post tests someone's claim and the evidence supports a clear call (`src/utils/verdicts.ts`). Otherwise tell the reader what changed in your thinking.
- **Every number comes from the lab repo** (`results.md` or the topic README). No invented numbers, quotes or history.

## Sources and AI help

- **Link the source of every claim** you test, and check that the link opens the real page.
- **Link the supporting work**: the lab topic for the post. Only call something public if it really is.
- **AI help is explained once, site-wide** (Philosophy and How I test pages). In a post, mention it only when it mattered to the research: an AI wrote the prediction, picked a design, judged answers, or shaped an interpretation. No generic disclaimers.
- **The author owns the decisions**: the question, the design, the conclusion and the verdict.

## Corrections

- A **substantive** fix to a published finding (a wrong number, a wrong conclusion, a bug that changes a result) gets a dated entry in the post's `corrections:` frontmatter. It shows on the post.
- Spelling, formatting and broken-link fixes don't need a notice.
- Never change a published finding silently.

## Avoid

- Paper-style sections in every post (Abstract, Methodology, Limitations).
- Stacks of disclaimers, or statistical detail that drowns the story.
- Generic AI phrasing: "delve", "in today's fast-paced world", "it's important to note", "a testament to".
- Repeating the intro in the conclusion.
