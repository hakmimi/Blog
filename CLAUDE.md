# AI & Other Variables (blog)

@AGENTS.md

## Claude Code

- New post or finishing one: use the `/new-post` skill (`.claude/skills/new-post/`).
- `npm run dev` serves http://localhost:4321/Blog/. `npm run format:check` already fails on many files on `main`: format only the files you touch (`npx prettier --write <file>`), never the whole repo, so posts don't change.
