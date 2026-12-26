# Fragen with several right answers and repetition per Fakt

Status: needs-triage
Branch: `feat/multi-answer-fact-review`

## Summary

1. **Several right answers.** Each Frage has three options, with one or two right. The learner ticks, then taps «Antwort prüfen». The screen says several can be right, but not how many.
2. **Feedback per option.** After checking, each option shows whether it was true and whether the learner judged it correctly, with the source in the book. A blank answer is allowed and scores 0 of 3.
3. **Exam points.** The end of a run shows points from first attempts only, 1 per correctly judged option. They never affect what counts as known.
4. **Fragen content.** All 31 Fragen are revised, and every Fakt gets a second, reworded Frage that appears only in Wiederholungen. Every option is backed by a verified Fakt, and the Bodensee exception is named where it applies.
5. **Repetition per Fakt.** The gaps stay 1, 3 and 7 days.
   - A due Fakt moves up when all its options were judged right at the first attempt.
   - A wrong tick or a missed right answer sends the Fakt behind that option to Runde 1, even if it was sicher.
   - Fakten that aren't due don't move up, and a blank answer never counts as knowing.
6. **Within a run.** A Frage below 3 of 3 comes back until it is fully right. In a Wiederholung the matching Schritt is shown first. Getting it right later that day doesn't undo the reset.
7. **Daily portion.** A Wiederholung has at most 10 Fragen plus the ones that come back, longest overdue first. After that, the learner can continue with another portion.
8. **Saved progress.** Nothing is lost, and no Fakt is due later than its Lektion was. Bojen show the true state, so one may drop from sicher. A half-finished Lektion or Wiederholung starts again. Placeholder Lektionen stay finished but no longer come back, as they have no Fakten.
9. **Independent checks.** A separate agent that never sees the key re-derives true or false for every option from the page images and the BSV, and you get every disagreement. I compare the answer screen with the official demo. The instructor sheet and the reworded-Frage learner test stay open until real people have done them.
10. **Nicht dabei:** new Kapitel, mock exam, statistics collection, Bodensee rules as their own content.

## Decisions

The user's decisions from the grilling on 2026-12-24, with the reason where one was given or found. Inputs: [audit](audit.md), [exam format sources](exam-format-sources.md), [simulation](simulation.md).

- **One or two right.** Official pages say several can be right; none says whether 0 or 3 can be.
- **One point per option judged right, 0 for a blank Frage.** Valais publishes 1 point per wrong answer; the official demo behaves the same and gave 0 for blank questions. Shown at the end of a run, first attempts only, because that is what the exam would have given.
- **Only the Fakt that proves the option falls back**, for a wrong tick and for a missed answer alike. The Fakt it was confused with stays where it is ([ADR 0004](../../adr/0004-repetition-per-fakt.md)). This replaces the proposal's two-way reset.
- **Every correctly judged option counts for moving up**, also a wrong option left unticked. Known weakness: that can be luck.
- **A second Frage for every Fakt, only in Wiederholungen**, so the Lektionen stay short and the wording is new when it matters.
- **A Fakt's schedule starts with the first finished Lektion whose Fragen test it.** `419-4.a` is taught in 1.1 but first tested in 1.2, so it starts with 1.2.
- **Cap of 10 Fragen**, longest overdue first, with an offer to continue. Chosen with the simulation: after two weeks away about 14 Fragen a day for three days, returns included. Simulate again when Kapitel are added.
- **Bodensee:** Fragen name the exception («ausserhalb des Bodensees») where Ziff. 419.4 and 419.8 make it. It matters: on the Bodensee at least 50 m to Vorrangschiffe are required (Ziff. 902.5, BSO 6.06), so `419-8.d` is wrong there.
- **Genfersee:** the Schleppangel Fragen say «ausserhalb von Bodensee und Genfersee». The distances they refer to have the Bodensee exception, and the Genfersee is named because there 200 m behind and 50 m to the sides are mandatory (Ziff. 901.7, RSG 77), not "as far as possible" (`419-8.e`).
- **fast-check** is added as a development dependency for property-based tests (user's go-ahead).

Following from these, to confirm when skimming:
- Right answers move Fakten up only in a Wiederholung. Mistakes reset Fakten in a Wiederholung and in the first run of a Lektion. An Übungsdurchgang still changes nothing.
- If one option of a Fakt is judged right and another wrong on the same day, the mistake wins, in any order.
- In a blank Frage the Fakten behind the missed right answers go to Runde 1; the others stay as they are.

## Behaviour

### 1. Answer screen
- Three options as ticks (checkbox semantics, keyboard and screen reader usable). Ticks can be changed until «Antwort prüfen».
- A fixed note: «Mehrere Antworten können richtig sein.»
- «Antwort prüfen» is always active. The colours and tone follow `docs/branding.md`: a mistake is «Nochmals versuchen», never a red failure.

### 2. Feedback
- Each option shows two things in words, not colour alone: whether it is «Richtig» or «Falsch», and whether the learner judged it correctly.
- Below: one overall line, the source (Ziffer and page of the Fakten used), and «Weiter». Below 3 of 3 it says that the Frage comes again.

### 3. Punkte
- Every run (Lektion, Wiederholung, Übungsdurchgang) ends with «x von y Punkten beim ersten Versuch», y being 3 per Frage of the run. No pass or fail, no comparison with 165 of 180.
- Points are calculated on their own from the first attempts and are never read by the schedule.

### 4. Fragen content
- Kapitel «Fahrregeln» only (Ziff. 419.3 to 419.8 and the three terms of Ziff. 201; book pp. 17, 20, 21, 61, 62).
- Each option holds its text, whether it is true, and the verified Fakten that prove that. Wrong options still name the Fakt they are confused with.
- All flags A to D of the audit are resolved. The Fragen at risk are listed there.
- Writing rules (after Haladyna, Downing and Rodriguez):
  - one idea per Frage, conditions such as the risk of collision in the question itself
  - options are separate claims that do not overlap, and none follows from another
  - similar length and form; no «immer», «nie», «nur» as a giveaway; no «alle» or «keine der Antworten»
  - wrong options are plausible confusions from the book; reasons only if a Fakt backs them
  - positive wording; the place of the right answers is spread evenly
- The second Frage of a Fakt uses another situation or direction, not a synonym swap. It uses only Fakten that its Lektion or an earlier one teaches.
- Own words, Swiss spelling, no official questions (ADR 0002).

### 5. Schedule per Fakt
- States: Runde 1, 2 or 3 with a due day, or sicher. Gaps 1, 3 and 7 calendar days as today.
- Finishing a Lektion puts each Fakt its Fragen test into Runde 1, due tomorrow, unless the Fakt already has a state.
- Results are recorded after each answered Frage, so closing the app loses nothing.
- A mistake on a Fakt that no finished Lektion tests yet is not recorded: its schedule has not started.
- If a finished Lektion later tests a Fakt without a state (new content), that Fakt enters Runde 1.

### 6. Building a Wiederholung
- Take the fällige Fakten, longest overdue first. For each one not yet covered, pick the Frage that was shown longest ago and has an option for that Fakt, from finished Lektionen only. On a tie, such as progress saved by the older version without days, the reworded Frage wins. Stop at 10 Fragen.
- The Fragen then run in Route order.
- A Frage below 3 of 3 returns at the end. First the Schritt that teaches the misjudged Fakt is shown.
- At the end, if Fakten are still fällig: «Weitere Fragen» or back to the Seekarte.
- A portion closed halfway goes on where it stopped on the same day. On a later day a new one is put together, because other Fakten may be fällig by then; the answers given are already recorded.
- The Seekarte shows how many Fragen the next (or half-finished) portion holds, not how many Lektionen are fällig.

### 7. Seekarte
- A Lektion is fällig while one of its Fakten is, sicher when all are, otherwise finished. Its Fakten are those its Lektion Fragen test.
- The Route opens the next Lektion from the record of finished Lektionen, not from Fakten.
- A placeholder Lektion is finished once done, never fällig or sicher.

### 8. Migration
- On the first start, each finished Lektion hands its Runde and due day to its Fakten. A Fakt in several finished Lektionen takes the lowest Runde and the earliest day; sicher only if all of them were sicher.
- All finished Lektionen stay finished. A saved half-finished Lektion starts again with its first Schritt, so no Frage comes before its rule was taught; a half-finished Wiederholung is dropped and rebuilt from the fällige Fakten.
- The old record stays untouched on the device; «reset» clears both. Unreadable data counts as no progress, as today.

## Tests

Automated, written first:
- **Options:** one or two right per Frage; every option cites at least one verified Fakt; every wrong option names its confusion; every Fakt has at least two Fragen, one of them only for Wiederholungen; reworded Fragen do not count toward the exam coverage of a row; Bodensee and Genfersee named wherever an option relies on a Fakt with that exception; key positions spread.
- **Copyright guard** over all new texts, locally and in CI.
- **Points:** every combination of ticks for one and two right answers, including blank; the schedule gives the same result whatever the points are.
- **Schedule, property-based:** gaps are only 1, 3 or 7 days; a mistake always ends in Runde 1 due tomorrow; a Fakt not due never moves up; the order of answers on a day does not change a reset; a portion never exceeds 10 Fragen and leaves out only Fakten at least as recently due as those covered.
- **Migration, property-based:** no Fakt of a finished Lektion is missing; none is due later than any of its Lektionen; running it twice equals running it once; finished Lektionen stay finished.
- **Screens:** ticking, checking, feedback per option, return of a Frage, Schritt first, points, another portion. One end-to-end walk through a Lektion and a Wiederholung.

Checked outside our own judgement:
- **Blind key check** by a separate agent that gets the questions, options, page images and BSV articles, but neither key nor Fakten. Every disagreement goes to the user; none is settled silently. **Done on 2026-12-25:** no disagreement, but conditions the Fragen leave out ([blind-check](blind-check.md)).
- **Comparison with the official demo**, difference by difference. **Done on 2026-12-25** ([table](exam-format-sources.md#our-answer-screen-compared-with-the-demo)).
- **Handover, open until a real person has done them:** a [sheet for a sailing instructor](instructor-sheet.md) to answer the Fragen cold, and a [test](learner-test.md) where a learner new to the Fragen answers reworded ones a few days later.

## Open questions

- **Rivers and canals:** most of these rules do not apply there (Ziff. 421). Say it once in the Lektionen, or in every Frage it affects?
- **Order of the options:** keep it fixed, or shuffle it like the demo?
