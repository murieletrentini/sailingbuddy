# Continue or restart a half-finished Lektion

Status: needs-triage
Branch: `feat/resume-or-restart`

## Summary

- **When it asks:** opening a half-finished Lektion shows a popup, whether you tap the Boje, tap «Weiter» under «Nächste Lektion», or reload the page inside the Lektion.
- **What it says:** the popup names the Lektion and where you stopped, such as «Du warst bei Schritt 4 von 7.» or «Du warst bei Frage 3 von 8.»
- **Schritte are saved too:** if you leave during the Schritte, the app remembers which one you were on. If you never got past Schritt 1, there's no popup.
- **«Weiterfahren»** is the main button. It takes you back to that Schritt or Frage, and your points so far are kept.
- **«Von vorne beginnen»** starts again at Schritt 1 with zero points. The old place is gone at once, even if you close the Lektion straight away.
- **Closing the popup** takes you to the Seekarte and keeps your saved place.
- **Restarting doesn't change your record:** finished Lektionen stay finished. Fakten that a mistake already brought back for repetition still come back.
- **All Fragen done, but closed before the end:** the Lektion opens on its end screen without asking, because there's nothing left to continue.
- **Nicht dabei:** a popup for new Lektionen, for Übungen on finished Lektionen, or for a half-finished Wiederholung. These work as they do today.

## Decisions

The user's decisions on 2026-12-26.

- **Ask only for a half-finished Lektion.** It is the only case with something to continue. Before this, there was no way back to its Schritte.
- **Save the place in the Schritte and ask there too**, instead of starting at Schritt 1 again.
- **Ask after a reload as well**, so a half-finished Lektion always opens the same way. The price is one extra tap after an accidental reload.
- **Restarting discards the old place at once.** A mistaken tap on «Von vorne beginnen» can't be undone.

This replaces two older rules: "Opening the same lesson again … continues there" in the [sea chart spec](../sea-chart/spec.md) (for Lektionen, not for Wiederholungen), and the resume rule in the [book pipeline spec](../book-pipeline/spec.md) that a Lektion left during its Schritte starts at the first one.

## Behaviour

### When it asks
- Only for the open Lektion (the next one on the Route), when its saved run is half-finished: at least one Schritt passed or one Frage checked, and at least one Frage still to answer.
- The app decides this when the Lektion opens. Going on to the next Schritt or Frage never brings the popup up.
- A saved run whose Fragen no longer exist in the content is ignored, as today: the Lektion starts at Schritt 1 without asking.
- A Lektion without Schritte (placeholder) asks once a Frage has been checked.

### The popup
- A modal window over the Seekarte, in the app's card look, in light and dark mode, and fitting at 375px.
- Title: the Lektion's title. Text: «Du warst bei Schritt n von m.» or «Du warst bei Frage n von m.» The numbers are the ones the Lektion itself shows on that screen.
- After the last Schritt, before any answer, it says «Du warst bei Frage 1 von m.»
- A Frage that was checked but not left with «Weiter» counts as answered, as today, so the popup names the one after it.
- Buttons: «Weiterfahren» (primary) and «Von vorne beginnen» (secondary), and a close button × labelled «Zur Seekarte».
- Escape and a tap outside the window do the same as ×. The browser's back button leaves the Lektion, as today.
- Keyboard and screen reader: focus moves to «Weiterfahren» and stays inside the window; the window is announced with its title.

### Saving
- The place is saved after every Schritt as well as after every answer.
- «Von vorne beginnen» deletes the saved place, then opens Schritt 1. Progress per Fakt and finished Lektionen are not touched.
- Übungen save nothing, as today.
- The saved format stays the same, so half-finished Lektionen saved by the current version get the popup too. No migration is needed.

### All Fragen done
- When no Frage is left in the saved run, the Lektion opens on its end screen. «Weiter» there records it as finished, as today.

## Tests

Automated, written first:
- **Run logic:** which saved runs count as half-finished (none, Schritt 1, a later Schritt, after the last Schritt, after a wrong answer, no Frage left, no Schritte, unknown Fragen), and the position each one shows.
- **Popup component:** title, position text, both buttons, × and Escape.
- **Lektion run component:** passing a Schritt saves the place.
- **Browser tests, phone and desktop:** the popup from the Boje, from «Weiter» and after a reload; going on at a Schritt and at a Frage with the points kept; restarting, closing at once and opening again without a popup; closing the popup keeps the place; no popup for a new Lektion or an Übung. The existing test for resuming after a reload changes to go through the popup.

Checked manually: the look in light and dark mode, a real phone, a screen reader.

## Open questions

None.
