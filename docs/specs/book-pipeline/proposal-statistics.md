# Proposal: statistics per Frage

Status: proposal. This defines which numbers we want and what they tell us. Collection is not built: the app has no backend (ADR 0001), so how and whether to collect, with consent, is decided in a later feature.

## The numbers

| Number | Per | What it tells us |
|---|---|---|
| **Right first time**: share of learners who answer correctly on their first try | Frage | Under ~40 %: the Frage or its Schritt is unclear, or the Frage tests something the Lektion never taught. Over ~95 % in every Runde: too easy, the wrong answers are not plausible. |
| **Chosen wrong answer**: how often each wrong answer is picked | answer | A wrong answer nobody picks is useless; replace it with a better misconception. One picked more often than the right answer is either a real trap worth a Schritt, or a sign the Frage is ambiguous or the answer key is wrong (check against the Fakt). |
| **Confusion pairs**: counts of Fakt X answered with the option `confusedWith` Fakt Y | Fakt pair | Which rules learners mix up (e.g. 50 m and 200 m). Candidates for a Schritt that contrasts the two. |
| **Time per Frage** (median) | Frage | Very long: hard to read or a Szene that is hard to decode. Very short together with a low right-first-time share: guessing. |
| **Drop-off per Schritt**: share of learners who leave the Lektion on this Schritt | Schritt | A Schritt that is too long, too dense, or whose Szene does not match its text. |
| **Back to Runde 1** after a Wiederholung | Fakt | How fast a Fakt is forgotten. A Fakt that keeps falling back needs a better Schritt or more Fragen. With per-Fakt repetition (feature 2) this is a direct forgetting curve. |
| **Recap helped**: right answer on the repeat after the Schritt was shown in a Wiederholung | Frage | Whether the Schritt actually teaches the Fakt the Frage tests. |

## What we never collect

- No names, e-mail addresses or device ids beyond a random install id, if any id is needed at all.
- No free text.
- Only numbers that can be reported per Frage or Fakt in aggregate.

## How we would use them

- Review the outliers at each content release: Fragen outside the thresholds above, unused wrong answers, frequent confusion pairs.
- Feed the instructor review (a later feature) with the same table, so experts look first at what learners struggle with.
- Never change a Fakt because of statistics alone. A suspicious Frage is checked against the book and the BSV like any other content.
