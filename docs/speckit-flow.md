# Spec Kit flow for Sailingbuddy

How we build a feature with GitHub Spec Kit. One feature = one spec = one branch = one pull request.
The order of specs and ready-to-paste prompts are in `specs/ROADMAP.md`. Project rules are in `.specify/memory/constitution.md`. Git rules are in `CLAUDE.md`.

## Where things live
- `.claude/skills/speckit-*` are the slash commands (skills). Don't edit them by hand.
- `.specify/` holds the constitution, templates, scripts and the git extension config.
- `specs/NNN-name/` holds everything for one feature: `spec.md`, `plan.md`, `tasks.md`, plus supporting files.

## Before each new spec
1. `git switch main` and `git pull`, with a clean working tree. The branch hook branches from wherever you are, and does not check this.
2. Open Claude Code in `sailingbuddy`.

## The steps

| # | Command | Needed? | Produces | Check before moving on |
|---|---|---|---|---|
| 1 | `/speckit-specify <what and why>` | yes | New branch `NNN-name`, `specs/NNN-name/spec.md`, `checklists/requirements.md` | Describes behavior, not tech. At most 3 `[NEEDS CLARIFICATION]` markers. Nothing breaks the constitution. |
| 2 | `/speckit-clarify` | recommended | Answers written into `spec.md` under Clarifications | Up to 5 questions, one at a time, each with a recommended answer. Run before planning. |
| 3 | `/speckit-plan <tech notes>` | yes | `plan.md`, `research.md`, `data-model.md`, `contracts/`, `quickstart.md` | Tech choices (Expo, backend) are justified. The Constitution Check passes. |
| 4 | `/speckit-tasks` | yes | `tasks.md`, grouped by user story. The first story is the MVP. | Tasks are small, ordered, and name files. |
| 5 | `/speckit-checklist` | optional | `checklists/<domain>.md` (requirements-quality checks) | Review it. `/speckit-implement` stops if checklist items are unchecked. |
| 6 | `/speckit-analyze` | optional, recommended | A read-only report on spec, plan and tasks consistency | Fix anything marked CRITICAL. Constitution violations are always critical. |
| 7 | `/speckit-implement` | yes | Code and tests. Finished tasks are ticked in `tasks.md`. | Tests pass. It halts on failure, so read why. |
| 8 | `/speckit-converge` | when work remains | Adds any unbuilt work as new tasks | Repeat steps 7-8 until it reports `Converged`. |

`/speckit-constitution` is separate. Run it only when the project principles change.

## Finish the feature
1. Commit on the feature branch. Auto-commit hooks are off, so ask Claude to commit when you want it.
2. Push the branch and open a PR: `gh pr create`.
3. Review and merge the PR on GitHub. Don't commit or push to `main` directly.
4. Back to "Before each new spec".

## Habits that save time
- Review each generated file before running the next command. A wrong spec gets expensive by implementation.
- Keep each spec small. If `tasks.md` has more than about 30 tasks, split the spec.
- Put "what and why" in `/speckit-specify` and technical choices in `/speckit-plan`.
- If the constitution blocks something, fix the design, or amend the constitution deliberately with `/speckit-constitution`.

## Known gaps
- The git extension creates the branch but has no push or PR command. Use `gh` for that.
- The extension doesn't check that you start from an up-to-date `main`. Step 1 above is on you.
- PR-only merging is only enforced if GitHub branch protection is set on `main`. Otherwise it's a habit.
