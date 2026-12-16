# AI & Other Variables: The Philosophy

**I test what AI companies say works.** And sometimes, I test things simply because I wonder what would happen.

I'm a data scientist, and to me AI is one more variable: change it, hold the rest still, and see what actually moves.

## Why "other variables"

When an AI system gets better, the model usually gets the credit. When it fails, the model gets the blame. But the prompt changed too, or the data, the interface, the metric, or just the luck of sixty questions.

Data science has spent a long time learning to tell these apart. Much of the advice about AI skips that step. This blog tries to put it back.

So every experiment here comes down to one question: ***What moved?***

## What I'm looking for

I take a recommendation or an idea, run it on a concrete task, and compare it with something simpler. The score is where I start. Then I read the failures, because that's where the explanation usually is.

Five questions keep coming back:

- **Does it work?** Compared with the simplest thing that could.
- **Why does it fail?** And if I fix the suspected cause, does the failure go away?
- **When does it stop working?** Does the result hold when I change the model, the data, or the conditions?
- **Can we measure it?** A bad metric or a lenient judge can make anything look good.
- **What does a mistake cost?** Two systems can be equally accurate and not equally safe to use.

Sometimes the most interesting result is the one I wasn't looking for. That's usually where the next experiment begins.

## The rules I hold myself to

1. **Start with a question I can't already answer.** I write down what I expect before I run anything, and report when I'm wrong.
2. **Give the simple solution a fair chance.** An extra agent, step or tool has to earn its place.
3. **Doubt my own experiment as much as the claim.** If my setup may have caused the result, the post says so where you'll see it, not in a footnote.
4. **Keep the conclusion the size of the evidence.** A result belongs to the model, data and task I tested. The uncertainty sits next to the number.
5. **Show the work.** The post tells the story. The [code](https://github.com/hakmimi/ai-engineering-lab) and supporting evidence should allow others to examine it.
6. **Correct in the open.** When I find a mistake after publishing, I fix it visibly and date the fix.

## How I write

You shouldn't need a statistics degree to enjoy a post. If you have one, you should still find the work behind it solid. I want it to be easy to read and hard to dismiss.

I like a clear verdict when the evidence supports one. When it doesn't, I'd rather tell you what changed in my thinking and what I'd test next.

I'm not out to prove AI companies wrong. Sometimes their advice holds up, and that's worth knowing too.

## Where AI fits in

I use AI to challenge ideas, write code, review experiments and edit. Choosing the question, approving the design and drawing the conclusion are my job. So are the mistakes.
