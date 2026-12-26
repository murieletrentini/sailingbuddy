# Repetition is scheduled per Fakt, not per Lektion

The app remembers what a learner knows per Fakt: each Fakt has its own Runde and due date, and a Wiederholung is assembled from Fragen that test the fällige Fakten. A misjudged Antwort sends only the Fakt that proves it back to Runde 1. Before, one mistake repeated a whole Lektion while a Fakt with a single Frage could count as known by memorised wording. Exam Punkte are calculated separately and never change this record, because a score measures one run and the schedule measures memory over days.

## Considered Options

- Keep the schedule per Lektion: rejected; too coarse to bring back one confused rule.
- Schedule per Frage: rejected; it measures whether a wording is remembered, not the rule behind it.
- Also reset the Fakt a wrong Antwort was confused with: rejected by the user; only the Fakt that proves the Antwort false falls back.

## Consequences

- Saved progress on learners' devices changes shape. The old record is migrated once and left in place untouched. (Removed on 2026-12-26: Lektion numbers changed while nobody had real progress, so everyone starts afresh and the migration is gone.)
- Finished Lektionen are recorded on their own, since Fakten are shared between Lektionen and cannot tell which Lektion was finished.
- Every Antwort must name its Fakten, and every Fakt needs at least two Fragen.
- Lektionen without Fakten (placeholders) have no Wiederholung.
