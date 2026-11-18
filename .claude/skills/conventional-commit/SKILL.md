---
name: conventional-commit
description: Make small, frequent git commits with Conventional Commits messages (type(scope): subject, plus a body). Use whenever the user asks to commit, save progress, or checkpoint work in Sailingbuddy.
argument-hint: [optional hint about what to commit]
---

Commit the current work as one or more small commits. $ARGUMENTS

## 1. Check where you are
- Run `git branch --show-current`, `git status --short` and `git diff` (plus `git diff --staged`).
- If the branch is `main`, stop and tell the user. Project rule: never commit directly to `main`. Only commit there if the user explicitly says so for this change. Offer to create a branch instead.
- If there is nothing to commit, say so.

## 2. Split into small commits
- Commit often. One logical change per commit: a finished task from `tasks.md`, one fix, one doc update.
- If the diff mixes unrelated changes, make separate commits. Spec artifacts (`spec.md`, `plan.md`, `tasks.md`) each get their own `docs` commit.
- Stage explicit paths (`git add path1 path2`), not `git add -A`. Never stage secrets (`.env`, keys, tokens) or build output; warn the user if you see them.

## 3. Write the message (Conventional Commits)
```
<type>(<scope>): <subject>

<body>

<footer>
```
- **type**: `feat` new behavior, `fix` bug fix, `docs`, `style` (formatting only), `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.
- **scope** (optional): the area or spec, e.g. `pet`, `duel`, `auth`, `001`, `specs`.
- **subject**: imperative mood ("add", not "added"), lowercase, no trailing period, 50 characters or fewer (72 hard limit). Say what the commit does.
- **body** (when the change isn't trivial): blank line after the subject, wrapped at about 72 characters. Explain why and what changed at a high level, not a line-by-line diff. Skip the body for tiny commits.
- **footer** (when relevant): `BREAKING CHANGE: <description>` or `!` after the type for breaking changes; issue references like `Refs #12`.
- **Never** add `Co-Authored-By` or any co-author or attribution trailer (project rule in `CLAUDE.md`).

Example:
```
feat(pet): add sleepy state after two inactive days

The pet now shows a sleepy mood after two days without activity.
It never shows a sick state, per the "no shaming" principle.

Refs 003-progression-rules
```

## 4. Commit
- Use multiple `-m` flags (each one is a paragraph): `git commit -m "feat(pet): add sleepy state" -m "Body text..."`. For long bodies, write the message to a temp file outside the repo and use `git commit -F <file>`.
- Do not use `--no-verify`, `--amend` or force options unless the user asks. If a hook fails, fix the cause and make a new commit.
- Do not push. Pushing and PRs are done only when the user asks (`gh pr create`).
- Rebase only. To bring a feature branch up to date with `main`, use `git fetch` and `git rebase origin/main`. Never merge `main` into a feature branch and never create merge commits. A rebased branch that was already pushed needs `git push --force-with-lease`, and only with the user's go-ahead.

## 5. Report
Show `git log --oneline` for the new commits and anything left uncommitted.
