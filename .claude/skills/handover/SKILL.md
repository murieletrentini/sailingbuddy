---
name: handover
description: "Produce the end-of-feature handover for the user: section 1 manual steps they must do themselves, section 2 manual E2E tests derived from the spec summary. Use at the end of /feature-flow or when the user asks what is left for them to do or test."
argument-hint: "Path to the spec file (optional; defaults to the spec of the current branch)"
user-invocable: true
disable-model-invocation: false
---

# handover

Write a short, clean list of what the user has to do and test after a feature is built.

## Inputs
- The spec ($ARGUMENTS, or the spec belonging to the current branch). Its `## Summary` bullets are the source for the tests.
- The branch diff against `main` (`git diff main...HEAD --stat`, then the relevant files).

## Output
Exactly two sections, in English, as markdown checkboxes. Quote UI texts exactly as the app shows them (German). Nothing else besides one line at the top naming the feature and the spec path.

### 1. Manual steps
Only actions the user must take themselves and Claude cannot: env vars or secrets, accounts, graphics to generate in Gemini (name the prompt file from `image-prompt`), installing something, deploying, content to supply from the book. Order them as they must be done. Write "None." if there are none. Never list things Claude already did.

### 2. Manual E2E tests
- One test per `## Summary` bullet (skip the "Nicht dabei" bullet). Add extra tests only for real risks found in the diff.
- Each test: **Start** (state, URL, device), **Steps** (numbered actions), **Expected** (what must be seen). Concrete: name buttons and texts as they appear in the UI.
- Cover where relevant: light and dark mode, phone width (about 375px), offline after first load, and that animations play, pause and step correctly.
- For exam content, include a check against the book page cited in the spec.
- If manual E2E testing is not feasible for this feature (e.g. pure refactor), write that in one line with the reason.

Start with how to run the app locally (the exact command) if any test needs it.

## Where it goes
Show it in chat. If a PR is created afterwards, use it as the PR body. Do not save it as a separate file.
