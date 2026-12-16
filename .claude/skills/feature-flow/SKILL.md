---
name: feature-flow
description: "Run one Sailingbuddy feature end to end: grill the idea, agree a short bullet plan, write the spec, implement it, and hand over manual steps and manual E2E tests. Use when the user starts a new feature with /feature-flow."
argument-hint: "The feature idea, e.g. 'Vortritt-Lektion mit Animation'"
user-invocable: true
disable-model-invocation: true
---

# feature-flow

Run the feature described in $ARGUMENTS through the steps below, in order. Do not skip a gate. This skill sets the order and the rules between the steps; plugin skills (`mattpocock-skills`) do the grilling, domain docs and TDD.

Call only plugin skills the model may invoke: `grilling`, `domain-modeling`, `tdd`, `codebase-design`. Skills such as `grill-with-docs`, `to-spec` and `implement` are user-only (`disable-model-invocation`): never call them and never copy their steps. The spec and implement steps are defined here instead.

If the plugin skills are missing, stop and tell the user to install `mattpocock-skills@claude-plugins-official` and run `setup-matt-pocock-skills`. If `docs/agents/issue-tracker.md` is missing, tell them to run the setup skill.

## 0. Branch
- Check `git status` is clean and you are on an up-to-date `main` (`git switch main`, `git pull`). If not, stop and say what is in the way.
- Create `feat/<short-name>` (or `fix/` / `chore/`) from `main`.

## 1. Grill
- Call the Skill tool with `grilling`. Let it run until its question frontier is empty.
- Put every grilling question to the user with the `AskUserQuestion` tool, not as text in chat. Up to 4 questions per call; a round with more takes several calls in a row. Each question gets 2 to 4 concrete options with a short description of the trade-off; the user can always answer with "Other". Mark no option as recommended and give no recommended answer: the decisions are the user's. Use `multiSelect` when choices can combine.
- When a domain term or a hard-to-reverse decision comes up, call the Skill tool with `domain-modeling` to record it in `GLOSSARY.md` or `docs/adr/`.
- Exam content (rules, signals, lights, buoys, laws): ask the user for the book page (text, photo or PDF) before or during grilling. Never fill gaps from general knowledge (CLAUDE.md content rule). Note page numbers.
- Glossary terms are the German (Swiss spelling) words the app and the book use; their definitions are in English.

## 2. Bullet plan (the gate)
Write the plan in chat only. Do not save it to a file. Rules:
- 5 to 10 bullets. Each is one user-visible behaviour or one decision.
- One bullet starts with "Nicht dabei:" and names what is out of scope.
- No file names, code or library versions.
- Each bullet must be checkable by a person at the end; it becomes a manual E2E test.
- More than 10 bullets or more than about a day of work: propose a split into two features and plan only the first.

Write the bullets in English (German only for UI text and sailing terms). End with one question: "Does this look right? Then I'll write the spec." Wait for an explicit yes. On changes, revise and ask again.

## 3. Spec
- Write the spec yourself from the grilling and the approved bullets. Sections, in this order:
  - `## Summary`: the approved bullets, verbatim, at the very top.
  - `## Decisions`: the decisions from grilling, each with its reason (link ADRs if any).
  - `## Behaviour`: per Summary bullet, what is needed to build it (screens, states, edge cases). Cite book pages for exam content.
  - `## Tests`: what gets automated tests (logic, scene data) and what is checked manually.
  - `## Open questions`: anything still unknown; must be empty before implementing.
- The spec goes to `docs/specs/<feature-slug>/spec.md`, as `docs/agents/issue-tracker.md` describes. It is the single source of truth: do not keep the bullet plan anywhere else.
- Commit the spec on the feature branch with the `conventional-commit` skill (`docs(spec): ...`).
- Show the user the spec path and ask them to skim it. Continue when they say go.

## 4. Implement
- Work from the spec file only. Build in small vertical slices, one Summary bullet at a time where possible.
- Call the Skill tool with `tdd` for the logic and scene data, and `codebase-design` when a module's interface needs shaping.
- If the spec turns out wrong or incomplete, stop and update it first (ask the user if a Summary bullet changes), then continue.
- TDD the logic (rule engines, scoring, progress) and the scene data. Animation motion is checked manually in step 5, not by tests.
- Commits go through the `conventional-commit` skill and follow `CLAUDE.md`: no co-author or attribution trailer, never on `main`.

## 5. Handover
Call the Skill tool with `handover`, passing the spec path.

## 6. Pull request
Ask the user before pushing. On yes: push the branch and `gh pr create` with the handover lists as the PR body plus a link to the spec file. Never merge without the user's go-ahead.
