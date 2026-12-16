# Client-only static app, progress on the device

Sailingbuddy is a React + TypeScript single-page app with no backend and no accounts, deployed as static files to GitHub Pages. Learning progress is stored only on the user's device for now: it keeps hosting free and setup minimal while the app has one learner. Device storage sits behind one small module so that accounts and sync can be added later as a feature without rewriting the screens that read and write progress.

## Considered Options

- Accounts from the start (server-side progress): rejected for now; needs a backend service and more setup than the app needs yet.
- Netlify / Vercel / Cloudflare Pages: rejected for now; per-PR previews are not needed with a single tester, and GitHub Pages needs no extra account.
