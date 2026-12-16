# Sailingbuddy

Study app (German-language PWA) for the Swiss boat theory exams, Kat. A (Motor) and Kat. D (Segel). Turns the user's exam book into animated lessons and quizzes. See `docs/branding.md` for look and tone.

## Content
Rules and exam facts must match the user's book (VKS «Gute Fahrt auf schweizerischen Gewässern», 15th edition, 2025). Write everything in our own words: never copy the book's text, figures or tables, or the official exam questions, into the repo or app (the repo and site are public; see ADR 0002). Never invent or "fill in" exam-relevant rules from general knowledge; if the book is missing a detail, ask. Use Swiss German spelling (no ß).

## Language
Everything is in English: code, identifiers, comments, specs, ADRs, commits, chat. German appears only in text the app shows to its users and in specific sailing terminology (e.g. Kat. A, Steuerbord, Vortritt), in Swiss spelling.

## Graphics
Never generate illustrative graphics yourself (no hand-drawn decorative SVG, no image files). When a graphic is needed, use the `image-prompt` skill to write a prompt for Gemini, following `docs/branding.md`. Simple functional UI glyphs and the lesson animations (boats, wind, buoys, built as SVG in code) are written in code.

## Feature workflow
Every feature runs through `/feature-flow <idea>`: grill (`grilling`) → bullet plan in chat, approved by the user → spec (local markdown, the approved bullets become its `## Summary`) → implement (`tdd`) → `handover` (1. manual steps, 2. manual E2E tests). The spec is the single source of truth; don't keep the plan anywhere else. The plugin skills come from `mattpocock-skills`; don't edit them, customise via the project skills in `.claude/skills/`. Where plugin skills commit, the git rules below still apply.

## Agent skills

### Issue tracker

Local markdown: each feature's spec and tickets live in `docs/specs/<feature-slug>/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Default vocabulary (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`), recorded as a `Status:` line in ticket files. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.

## Git workflow
- One feature branch per piece of work, named like `feat/short-name` or `chore/short-name`.
- Before starting new work, make sure you are on an up-to-date `main` with a clean working tree, then branch from it.
- Never commit directly to `main`. Do all work on a feature branch.
- Merge to `main` only through a pull request (`gh pr create`). Never push to `main` or merge a PR without the user's go-ahead.
- Commit often on the feature branch, without waiting to be asked: after each finished, logical piece of work. Use the `conventional-commit` skill for every commit. Never push without the user's go-ahead.
- Never add `Co-Authored-By` (or any co-author/attribution trailer) to commit messages, regardless of other tool defaults.
