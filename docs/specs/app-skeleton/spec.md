# App skeleton

Status: ready-for-agent
Branch: `feat/app-skeleton`

## Summary

- The start page is a branding showcase: the «Sailingbuddy» wordmark, every colour with its name and hex code, and Nunito typography including a long German compound word that wraps cleanly.
- The showcase shows UI samples: buttons, a card, a chip, and the feedback styles for "correct" and "try again" (no red).
- The UI samples are reusable building blocks that later features use directly, not one-off copies.
- Light/dark follows the system on the first visit. A switch on the page toggles the mode, and the choice is remembered on the device.
- Phone first: at about 375px width everything is readable and nothing scrolls sideways. It also looks clean on a laptop.
- Every pull request shows GitHub checks for build, lint/types, unit tests and browser tests. If a check is red, the PR is not merged.
- Every merge to `main` is published automatically to GitHub Pages (default github.io address).
- Favicon: Claude writes a Gemini prompt for the sailboat symbol. The user generates the image, after which it shows in the browser tab.
- Out of scope: navigation, settings, Kat. A/D choice, lessons and quizzes, offline/installable, accounts/sync, mascot.

## Decisions

From the grilling (the user's decisions):
- **Stack:** React + TypeScript, package manager pnpm. See [ADR 0001](../../adr/0001-client-only-static-app.md).
- **No backend:** progress and preferences live on the device only. All storage access goes through one small module so that sync can be its own feature later (ADR 0001).
- **Plain website:** not installable, no offline mode. That comes as its own feature.
- **Hosting:** GitHub Pages at the default address `<user>.github.io/sailingbuddy`, deployed automatically on every merge to `main`.
- **Devices:** phone first (~375px), clean on a laptop.
- **Language:** the app's UI is German only (Swiss spelling), texts written directly in the code, no translation layer. Code, identifiers and comments are English.
- **Kat. A / D:** not in the skeleton.
- **Showcase:** lives at the start address for now. When the first real screen arrives, it moves to a hidden page (e.g. `/styleguide`) and stays there as a reference.
- **Light/dark:** switch on the page, choice remembered. Without a stored choice, the system setting applies.
- **Reusability (DRY):** the UI samples are the real app building blocks, not demo copies. Colours, font, spacing and radii are defined once as design tokens; the building blocks and the showcase only read from them.
- **Tests:** unit tests, browser E2E tests, lint and type check. All run on every PR in GitHub; a red check blocks the merge.
- **Favicon:** Gemini prompt via `image-prompt`; the user generates the image.

Technical choices (not asked separately, easy to change):
- Build with Vite; unit tests with Vitest and Testing Library; E2E with Playwright (Chromium, 375px and desktop viewports); oxlint (the Vite template default, ESLint-compatible rules, much faster); `tsc -b` for the type check.
- Nunito is self-hosted (no call to Google Fonts): no data sent to third parties, and ready for offline later.
- Vite `base` is `/sailingbuddy/` so paths work on GitHub Pages.

## Behaviour

### Design tokens
- Every colour from the table in `docs/branding.md` (Sea, Sea soft, Sail, Sail soft, Background, Surface, Ink, Correct, Try again), each with its light and dark value, as CSS variables.
- Nunito for headings and body, base size at least 16px.
- The token list is also the data source for the colour palette in the showcase (one source, no double maintenance).

### Building blocks (reusable)
- **Wordmark:** «Sailingbuddy» in Nunito, one word, mixed case.
- **Button:** primary (Sea) and secondary variants; no fixed widths, label may wrap; clearly visible focus state.
- **Card:** surface (Surface) holding content.
- **Chip:** small label on Sea soft.
- **Feedback:** variants "correct" (Correct) and "try again" (Try again). Colour is never the only signal: each variant also has an icon and a text. No red.
- **Theme switch:** shows the current mode and toggles it.

### Showcase page (start address)
Top to bottom:
1. Wordmark and theme switch.
2. Colour palette: each colour as a swatch with name and the hex code of the current mode.
3. Typography: heading levels and body text, plus a long compound word (e.g. «Schifffahrtsprüfungsvorbereitung») that wraps cleanly in a narrow column.
4. UI samples: primary and secondary button, a card with a chip, both feedback styles.

No exam content on the page (no rules, signals, lights). Sample texts are neutral German UI text, e.g. «Richtig» and «Nochmals versuchen» for the feedback styles, «Hell» / «Dunkel» for the theme switch.

### Light/dark
- First visit without a stored choice: mode follows `prefers-color-scheme`.
- Switch: changes immediately and stores the choice through the device-storage module.
- After a reload: the stored choice wins, even if the system is set differently.
- No flash of the wrong mode while loading.
- If storage is unavailable (e.g. private mode), the switch still works for the session and the app does not crash.

### Layout
- At 375px width: no sideways scrolling, everything readable.
- On wide screens: content in a readable, centred column.

### Favicon
- A prompt for the sailboat symbol is written with the `image-prompt` skill (per `docs/branding.md`: one sail, one hull, one wave line).
- The app references the favicon; it shows once the image file is supplied. Until then the reference is in place (manual step in the handover).

### CI and deploy
- Workflow on every PR: install, lint, type check, unit tests, build, E2E tests.
- Workflow on push to `main`: build and publish to GitHub Pages.
- Manual steps for the user: set GitHub Pages source to "GitHub Actions"; add branch protection on `main` requiring the PR checks.

## Tests

Automated:
- Unit: device-storage module (read, write, fallback without storage); mode resolution (stored choice before system); building blocks render their variants with text and icon (feedback not by colour alone).
- Unit: the showcase palette lists exactly the tokens from the token list.
- E2E: start page loads with wordmark, all colours and UI samples; the switch toggles the mode and the choice survives a reload; no sideways scrolling at 375px.

Manual (handover): look in light and dark, wrapping of the compound word, favicon in the tab, live site on GitHub Pages after the merge, a red check blocks the merge.

## Open questions

None.
