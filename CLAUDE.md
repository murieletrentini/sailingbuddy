# Sailingbuddy

Study app (German-language PWA) for the Swiss boat theory exams, Kat. A (Motor) and Kat. D (Segel). Turns the user's exam book into animated lessons and quizzes. See `docs/branding.md` for look and tone.

## Content
Rules and exam facts must match the user's book. Never invent or "fill in" exam-relevant rules from general knowledge; if the book is missing a detail, ask. Use Swiss German spelling (no ß).

## Graphics
Never generate illustrative graphics yourself (no hand-drawn decorative SVG, no image files). When a graphic is needed, use the `image-prompt` skill to write a prompt for Gemini, following `docs/branding.md`. Simple functional UI glyphs and the lesson animations (boats, wind, buoys, built as SVG in code) are written in code.

## Git workflow
- One feature branch per piece of work, named like `feat/short-name` or `chore/short-name`.
- Before starting new work, make sure you are on an up-to-date `main` with a clean working tree, then branch from it.
- Never commit directly to `main`. Do all work on a feature branch.
- Merge to `main` only through a pull request (`gh pr create`). Never push to `main` or merge a PR without the user's go-ahead.
- Commit often on the feature branch, without waiting to be asked: after each finished, logical piece of work. Use the `conventional-commit` skill for every commit. Never push without the user's go-ahead.
- Never add `Co-Authored-By` (or any co-author/attribution trailer) to commit messages, regardless of other tool defaults.
