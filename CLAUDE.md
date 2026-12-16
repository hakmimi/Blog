# AI & Other Variables (blog)

@AGENTS.md

## Claude Code

- New post or finishing one: use the `/new-post` skill (`.claude/skills/new-post/`).
- `npm run dev` serves http://localhost:4321/Blog/. `npm run format:check` already fails on many files on `main`: format only the files you touch (`npx prettier --write <file>`), never the whole repo, so posts don't change.

## Investigation maps and stopping

For a study with competing explanations, use a lightweight investigation map when it helps a reader follow the evidence. Show the original question, expectations, observations, explanations, tests, and how the conclusion changed. Preserve chronology and distinguish exploratory findings from planned tests. Use neutral gray for research steps and label judgments in words as well as color. Green means supported by positive evidence, red means contradicted by evidence, amber means partially supported, and blue means unresolved or future work.

Identify which questions are essential to the main conclusion, which are useful but optional, and which belong to future research. Stop when the consequential alternatives have been examined, the key evidence is inspectable, and the claim reflects the remaining limitations. Narrow the claim if stronger evidence would cost more than the question warrants. Short observations can stand without a map.
