# Sea chart (Seekarte)

Status: ready-for-agent
Branch: `feat/sea-chart`

## Summary

- **Seekarte as the start screen (Kat. D).** One route through all chapters in order. It shows one chapter's stretch at a time, and you can swipe back to finished chapters and to the current one. Later chapters aren't visible yet. The chapters are placeholders of different sizes.
- **Buoys and boat.** Lessons unlock in order. Buoys show four states: locked, finished (green), due for review, and "sicher" (a light on top, like a Leuchtturm). Your boat sits at the next open lesson. Tapping a locked buoy shows a short hint, e.g. «Zuerst Lektion 2.3 abschliessen».
- **Weiter card.** It opens the next lesson. When every lesson is done, it shows «Alle Lektionen geschafft» instead.
- **Dummy lesson.** Each lesson has 3 questions, each with 3 text answers and one right answer. Wrong questions come again at the end until all are right; then the lesson is finished. Back on the chart, the boat sails to the next buoy.
- **Resume.** If you leave a lesson or a review halfway, it continues where you left off.
- **Review.**
  - Rounds are due 1, 3 and 7 calendar days after the previous one. A banner above the chart («2 Lektionen zum Wiederholen») runs the due reviews one after another.
  - A review asks all of the lesson's questions again, and wrong ones repeat until they're right. Any wrong answer sets the lesson back to round 1.
  - After round 3 the lesson is "sicher" and never comes back.
  - New lessons stay open while reviews are due.
- **Chart background.** One generic Gemini artwork for all chapters. I write the prompt, and you generate the image. Route, buoys and boat are drawn on top in code.
- **Hidden developer page.** It can move the app's clock forward by days and reset all progress on the device. Progress is stored on the device only.
- **The branding showcase is removed.** Its building blocks stay and are used on the real screens.
- **Nicht dabei:** real book content, the tab bar and the Wiederholen/Fortschritt tabs, Kat. A, artwork per chapter, scene questions ("tap the right boat"), offline use.

## Decisions

From the grilling (the user's decisions):
- **Dummy content with real mechanics:** lessons are placeholders, but they have questions with right and wrong answers, so finishing, review and the reset can be tried for real. No book content (ADR 0002 and the CLAUDE.md content rule).
- **Placeholder chapters of varying size,** so the chart is checked against uneven chapters before the real table of contents arrives.
- **Only the Karte screen, no tab bar yet:** the tab bar comes with the second tab.
- **Lessons unlock in order:** the user works through the book in order.
- **Finished means all correct:** wrong questions come again at the end of the run.
- **Review entry is the banner only:** no Wiederholen tab; due buoys are marked on the chart.
- **Review rhythm:** 1, 3, 7 days, counted in calendar days (finished on Monday evening → due from Tuesday 00:00, device local time). Each interval counts from the day the previous round was passed.
- **Wrong answer in review:** the lesson goes back to round 1 (due again 1 day after that review); the wrong questions still repeat until right, so the review run ends correct.
- **No blocking:** new lessons stay open while reviews are due.
- **"Sicher" buoy:** a buoy with a light on top, like a Leuchtturm. It never comes back for review.
- **Chart shows one chapter at a time,** with swiping (and buttons) between chapters; only finished chapters and the current one are reachable.
- **Resume:** an unfinished lesson or review run continues where it was left.
- **Hidden developer page:** time jump by days and progress reset. Not linked from the app.
- **Showcase removed** rather than moved: the building blocks now live on real screens.
- **Chart art:** one generic Gemini background for all chapters (prompt via `image-prompt`); per-chapter art comes with the real chapters.
- **Theme switch** moves from the showcase to the chart header.
- **After a lesson:** back on the chart, the boat animates from the finished buoy to the next one.
- **Route end:** the Weiter card shows a calm «Alle Lektionen geschafft» note.
- **Locked buoy:** tapping shows a short hint naming the lesson to finish first.

Technical choices (not asked separately, easy to change):
- Hash-based routes (`#/`, `#/lektion/2.3`, `#/wiederholen`, `#/dev`) so deep links and reloads work on GitHub Pages without a 404 workaround.
- The app's "today" comes from one clock module: the real date plus the developer time offset (stored on the device). All due-date logic reads only this clock.
- Progress logic (unlocking, finishing, review rounds, due dates) is pure functions over a progress record plus "today", tested without the UI.
- Placeholder content lives in one data module, in the shape real content will use later (chapters → lessons → questions), so swapping in real content does not touch the screens.
- Without the background image file, the chart falls back to the flat Sea soft background colour.

## Behaviour

### Seekarte (start screen, `#/`)
- Header: wordmark, chip «Kat. D», and the theme switch (light/dark, choice remembered on the device).
- Review banner (only when at least one lesson is due): «1 Lektion zum Wiederholen» / «N Lektionen zum Wiederholen». Tapping starts the review run.
- Chart: one chapter's stretch, titled with the chapter (e.g. «Kapitel 2»). Background image (or fallback colour); a dashed route with one buoy per lesson, labelled with the lesson number.
- Opens on the boat's chapter. Swipe left/right or tap previous/next buttons to change chapter. Next is not offered past the boat's chapter. When everything is finished, all chapters are reachable.
- The route continues visually across chapters (it leaves the stretch at the edge where the next chapter's stretch begins).
- Weiter card below the chart: «Nächste Lektion» + lesson title + button «Weiter». At the route end: «Alle Lektionen geschafft» and a short line that reviews keep coming.
- Phone first (~375px), no sideways scrolling; centred column on wide screens.

### Buoy states
- **Locked:** neutral outline. Tap → short hint «Zuerst Lektion X.Y abschliessen» (X.Y = the boat's lesson). The hint disappears after a few seconds or on the next tap.
- **Open (next lesson):** the boat (Sail orange) sits at it. Tap → opens the lesson.
- **Finished:** green with a check. Tap → opens the lesson again as practice (does not change progress).
- **Due for review:** marked with the "try again" amber and a review icon. Tap → same as finished (practice); the review itself runs from the banner.
- **Sicher:** a buoy with a light on top, like a Leuchtturm. Tap → practice.
- Colour is never the only signal: each state has its own shape/icon and an accessible label (e.g. «Lektion 2.3, abgeschlossen»).

### Lesson run (`#/lektion/<id>`)
- Progress bar and «Frage n von m» at the top; a close button back to the chart.
- One question per screen: question text and 3 answer buttons. After a tap: feedback with the Feedback building block («Richtig» / «Nochmals versuchen» style, no red), then «Weiter».
- Wrong questions are queued again at the end of the run, until each has been answered correctly once.
- When all are right: the lesson is finished, its review round 1 is scheduled for the next calendar day, and the app returns to the chart, where the boat sails to the next buoy (a short animation; reduced to a jump with `prefers-reduced-motion`).
- Practice runs (finished, due or sicher lessons opened from the chart) work the same but change no progress.

### Resume
- The position of the current lesson run or review run (which questions are still to answer, in which order) is stored on the device after every answer.
- Opening the same lesson again, or tapping the banner during an unfinished review run, continues there.
- Practice runs are not resumed.
- For Lektionen, the [resume or restart spec](../resume-or-restart/spec.md) replaces this: the app asks first.

### Review
- Due when today (app clock) ≥ the lesson's due date. Due lessons are counted in the banner and marked on the chart.
- The banner starts a run through all due lessons, one after another, in route order. Between lessons a short «Lektion X.Y wiederholt» step.
- Per lesson: all its questions, wrong ones repeat until right.
- Passed with no wrong answer: next round (round 2 due 3 days later, round 3 due 7 days later). Passing round 3 → sicher.
- Any wrong answer in the lesson: back to round 1, due 1 day after this review.
- When the run ends, back to the chart.

### Placeholder content
- 4 chapters with 2, 5, 3 and 6 lessons (titles «Kapitel 1» … and «Lektion 1.1» …).
- 3 questions per lesson, 3 answers each, one right. Neutral placeholder text in German, e.g. «Platzhalterfrage 2 zu Lektion 1.1» with «Antwort A/B/C». No exam content.

### Developer page (`#/dev`, not linked)
- Shows the app's date and the offset in days.
- Buttons «+1 Tag», «+3 Tage», «+7 Tage» and «Zeit zurücksetzen» (offset back to 0).
- «Fortschritt löschen» with a confirmation step; deletes progress and run positions on this device.
- A link back to the chart.

### Chart artwork
- Prompt written with the `image-prompt` skill, following `docs/branding.md`: calm, low-detail water and coast seen from above, portrait, room for the route, works under both light and dark UI (or two variants).
- The user generates the image and adds it to the repo (handover manual step).

### Showcase removal
- The showcase page, its palette component and its E2E test are removed. The building blocks (Button, Card, Chip, Feedback, Wordmark, ThemeSwitch) and the design tokens stay; the ThemeSwitch moves to the chart header.

## Tests

Automated:
- Unit (progress logic): unlock order; finishing needs all questions right; review due dates in calendar days (1, 3, 7) across month ends; round advance and sicher after round 3; any wrong answer resets to round 1; due list in route order; practice changes nothing; route end.
- Unit (clock): today = real date + offset; offset stored and reset.
- Unit (run state): wrong questions queue at the end; resume restores the position.
- Unit (content): placeholder chapters have 2, 5, 3, 6 lessons with 3 questions each, one right answer per question.
- Component: buoys render each state with a label (not by colour alone); locked tap shows the hint; banner count and wording (singular/plural).
- E2E (375px and desktop): finish the first lesson with one wrong answer → buoy green, boat at the next; resume after reload; dev page time jump makes the review banner appear; a review with a wrong answer resets; no sideways scrolling.

Manual (handover): the look of the chart and buoys in light and dark, the boat animation, swiping between chapters, the chart artwork once generated, the sicher buoy after three rounds via time jumps.

## Open questions

None.
