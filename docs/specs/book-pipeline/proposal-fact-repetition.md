# Proposal: repetition per Fakt (feature 2)

Status: proposal, not built. Belongs to feature 2 together with multi-answer Fragen.

## Today

Repetition runs per Lektion. Finishing a Lektion puts it in Runde 1. A Wiederholung asks all its Fragen again after 1, 3 and 7 days. One wrong answer sends the whole Lektion back to Runde 1, and after a clean Runde 3 the Lektion is sicher. Since feature 1, a wrong answer in a Wiederholung first shows the Schritt that teaches the Fakt.

This is coarse. A learner who keeps confusing one Fakt (say, the 200 m behind a Berufsfischer) repeats all seven Fragen of the Lektion. Meanwhile a Fakt tested by a single Frage counts as known after three right answers to that one Frage, possibly by memorising its wording.

## Proposal

**The unit of memory is the Fakt.** Each verified Fakt the learner has met gets its own schedule:

```
FactProgress = { round: 1 | 2 | 3, due: Day } | { sicher: true }
```

- A Fakt enters Runde 1 when the Lektion that teaches it is finished.
- The gaps stay 1, 3 and 7 days, so the rhythm learners know does not change.
- A Fakt is sicher after a clean Runde 3. It can still come back in a mock exam (later feature).

**A Wiederholung is assembled from due Fakten**, not from due Lektionen:

1. Collect the Fakten due today.
2. For each one, pick a Frage that tests it, preferring one the learner has not seen recently. A Frage that cites several due Fakten counts for all of them, so fewer Fragen are needed.
3. Order the Fragen by Lektion and Route position, so the session still feels like a walk through the Seekarte.

**One wrong answer brings back its Fakt's other Fragen.** When a Frage is answered wrong:

- every Fakt it cites goes back to Runde 1
- the Schritt that teaches the Fakt is shown (as in feature 1)
- the other Fragen citing the same Fakt join the end of today's queue, so the learner meets the Fakt worded differently, not the same Frage again

A wrong answer whose option names a `confusedWith` Fakt also moves that Fakt to Runde 1. The confusion goes both ways.

**Lektionen keep their state on the Seekarte**, derived from their Fakten:

- due: at least one of its Fakten is due
- sicher: all of its Fakten are sicher
- finished: otherwise

The buoy colours and the «Wiederholen» button keep working as before.

## Migration of existing progress

Progress lives only on the device (ADR 0001). On the first start after the update, each Lektion entry becomes entries for the Fakten its Schritte and Fragen cite:

| Lektion entry today | Each of its Fakten becomes |
|---|---|
| `{ round: n, due: d }` | `{ round: n, due: d }` |
| `{ sicher: true }` | `{ sicher: true }` |

If two Lektionen cite the same Fakt, it keeps the earlier `due` and the lower `round`. The Lektion entries are kept for one release as a fallback, then dropped. Placeholder Lektionen cite no Fakten and map to nothing. Their entries simply drop away once real content replaces them.

## Open points for feature 2

- Whether a Frage that tests several Fakten moves all of them to Runde 1 on a wrong answer, or only the Fakt named by the wrong option's `confusedWith`.
- A daily cap on Wiederholung Fragen, so a long break does not produce a huge session.
