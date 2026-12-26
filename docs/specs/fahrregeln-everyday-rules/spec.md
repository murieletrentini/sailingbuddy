# Fahrregeln: the everyday rules around Vortritt

Status: needs-triage
Branch: `feat/fahrregeln-complete`

## Summary

1. **New first Lektion.** Kapitel 1 opens with the general rules: speed, clear manoeuvres, fitness to steer, and where very small boats may go. It shows as 1.1, and Vortritt becomes 1.2 to 1.7.
2. **Five new Lektionen after Vortritt**, 1.8 to 1.12:
   - Taucher, Wellenschlag and manövrierunfähige Schiffe
   - Häfen and Landestellen
   - Uferzone
   - Wasserski and Wakesurfen
   - Segelbretter, Drachensegelbretter and Tauchscooter
3. **Same learning format as Vortritt.** Each Lektion has short Schritte, then Fragen with one or two right answers. Every Fakt also gets a reworded Frage for Wiederholungen.
4. **New Szenen.** They show the shore with the inner and outer Uferzone, a harbour entrance, and a towed Wasserski. Flags and signs that a rule depends on are drawn from Kap. 500 of the book.
5. **Sound signals.** Long and short tones appear as bars, and a button plays them. Nothing plays by itself.
6. **Niche rules in brief.** Tauchscooter gets only its main points. The remaining details are recorded in the Faktenregister, marked as not taught.
7. **Bodensee.** Where the book makes an exception, the Frage says «ausserhalb des Bodensees». The Bodensee rules themselves are not taught.
8. **Checked content.** Every Fakt is compared with the book page and the BSV. A separate agent without the answer key then checks every Antwort, and you see every disagreement. Anything unclear in the book comes to you as a question.
9. **Progress starts fresh.** Saved test progress is reset once, because the Lektionen get new numbers and nobody has real progress yet.
10. **Nicht dabei:** fog, radar, distress and Stillliegen (419.15 to 419.20, the second feature), an updated instructor sheet, the rest of Kap. 500, and the mock exam.

## Decisions

The user's decisions from the grilling on 2026-12-26, with the reason or trade-off behind each:

- **Two features.** The rest of Ziff. 419 is several times the size of the Vortritt pilot. This one covers 419.1, 419.2 and 419.9 to 419.14; the second covers 419.15 to 419.20 and completes the Kapitel.
- **General rules before Vortritt**, as in the book.
- **Renumber on screen**, so the Route reads 1.1 to 1.12 without gaps.
- **No care for existing progress.** No learner has real progress yet. The one-time reset follows from this (proposed in the plan, approved with it).
- **Niche rules in brief.** Tauchscooter are for authorities, professionals and research, so a private skipper needs only the main points. Accepted risk: the exam may ask about a detail that is not taught.
- **Signals are shown in Szenen**, not only named, although Kap. 500 comes later.
- **Sounds are visible and playable.** The learner starts them with a button. This is the app's first audio.
- **Blind check only.** It does not wait for anyone, but no human expert has confirmed the new content. The open instructor sheet still covers only the Vortritt Fragen.
- **Grouping into six new Lektionen**, approved with the plan.

Carried over from earlier features: the content pipeline ([ADR 0003](../../adr/0003-faktenregister-between-book-and-app.md)), own wording ([ADR 0002](../../adr/0002-own-wording-not-book-content.md)), repetition per Fakt ([ADR 0004](../../adr/0004-repetition-per-fakt.md)), and the writing rules for Fragen in the [multi-answer spec](../multi-answer-fact-review/spec.md).

## Behaviour

### 1. and 2. Lektionen and sources

| Nr. | Working title | Ziffer | Book page | BSV |
|---|---|---|---|---|
| 1.1 | Allgemeine Regeln | 419.1, 419.2 | 60, 61 | 41, 42 |
| 1.2 to 1.7 | Vortritt, unchanged content | 419.3 to 419.8 | 61, 62 | 42a to 48 |
| 1.8 | Taucher, Wellenschlag, manövrierunfähige Schiffe | 419.9 to 419.11 | 62 | 49 to 51, 28 |
| 1.9 | Häfen und Landestellen | 419.12 | 63 | 52 |
| 1.10 | Uferzone | 419.13 | 63 | 53 |
| 1.11 | Wasserski und Wakesurfen | 419.14 | 63, 64 | 54 |
| 1.12 | Segelbretter, Drachensegelbretter, Tauchscooter | 419.14 | 64 | 54, 54a, 37 |

- The Lektion numbers and the ids of its Schritte and Fragen change together. Fakt ids never change.
- The new Fragen belong to the Prüfungsraster row «Fahrregeln: Allgemeines, Uferzone und besondere Lagen». The row stays `open` until the second feature.
- Kapitel 1 then has 12 Bojen. They must stay readable and tappable, without overlap, at 375px width.
- A Fakt may be added for a term from Ziff. 201 or 412.2 if a rule cannot be understood without it.

### 3. Learning format
- As in Vortritt: Schritte, then Fragen with three Antworten, one or two of them right, and the source shown after each answer.
- Every taught Fakt has at least one Frage in a Lektion and one reworded Frage for Wiederholungen.
- Numbers that are easy to mix up make good wrong options, as long as each names the Fakt it is confused with: 25 m, 50 m, 150 m and 300 m; 10 km/h; 2 kW; 08.00 and 21.00.

### 4. Szenen
- A Szene can now also hold things that are not boats:
  - a shoreline, with the inner Uferzone (up to 150 m) and the outer one (150 to 300 m) labelled
  - water plants, a harbour entrance and a Landestelle
  - a towed Wasserski
  - flags and signs
- Distances inside one Szene are in proportion where the Szene teaches a distance.
- Signals to draw, in code, simplified from the rule and not traced from the book (ADR 0002):

| Signal | Source |
|---|---|
| Taucherflagge, blue and white | Ziff. 519, p. 86 |
| Flag for protection against Wellenschlag, red above white | Ziff. 504.5 and 513, p. 74 |
| Red flag, swung by a manövrierunfähiges Schiff | Ziff. 419.11, p. 62 |
| Sign A.9 Festmacheverbot with the Zusatztafel for Kursschiffe | Ziff. 526, p. 94 |
| Signs E.5 (Wasserski) and E.5ter (Drachensegelbretter) | Ziff. 530, p. 98 |

- Red and orange keep their meaning: a red flag must not look like the highlight for the boat that gives way.
- The alternative text names every signal. With reduced motion the Szene is a still picture, as today.

### 5. Sound signals
- A signal is a row of bars: long bars for long tones, short bars for short ones, with its name in words («drei lange Töne»).
- A button «Ton abspielen» plays it. Tapping it again starts from the beginning; leaving the screen stops it.
- Used here: three long tones (a Vorrangschiff or a Schiff in Not entering a harbour, p. 63) and four short tones (manövrierunfähig, pp. 62 and 89).
- The tones are generated in the app, without audio files. If the device cannot play sound, the bars and words remain and the button is hidden.
- Lengths from the book (Ziff. 523, p. 89): a short tone about 1 second, a long tone about 4 seconds, with a pause of about 1 second between tones.

### 6. Niche rules
- Taught about Tauchscooter: that they are for moving under water, and that only certain groups may use them.
- A Fakt can be marked as recorded but not taught, with a reason. The coverage check skips it but still requires its source, and no Schritt or Frage may cite it. Without that mark, an untested Fakt still fails the check.

### 7. Bodensee
- Exceptions named in Ziff. 419: driving in the inner Uferzone, the hours for Wasserski and Wakesurfen, and Drachensegelbretter. The different rules are in Ziff. 902.5 (pp. 124 and 125).
- Each affected Fakt carries the exception, so the existing check makes every Frage name the Bodensee.
- Ziff. 902.5 also differs where Ziff. 419 has no pointer, such as a top speed of 40 km/h on the Bodensee. No Frage may be wrong there: it names the Bodensee as well, or avoids the point.
- Rules of other lakes (Ziff. 901, 904) are searched for the same conflicts.

### 8. Checked content
- Fakten are read from the page images, not from the OCR text alone. Each is compared with the BSV (SR 747.201.1), and the Faktenregister records which version was used.
- On p. 62 the right edge of the scan is cut off. Missing words are confirmed from the BSV. If the BSV does not settle one, the Fakt is `needs-info` and goes to the user.
- After the content is written, a separate agent gets the Fragen without the key and judges every Antwort from the page images and the BSV. The result is recorded in this folder, and the user sees every disagreement before the pull request.
- The copyright guard runs against the new text, locally and in CI.

### 9. Progress reset
- The first start of the new version begins with empty progress and no unfinished run. It happens once; progress made afterwards stays.
- The conversion of the older progress format is removed, and ADR 0004 gets a note about it.
- The light/dark choice is kept.

## Tests

Automated:
- Content checks: traceability, coverage including the "not taught" mark, one or two right answers, named Bodensee exceptions, copyright guard.
- Szene data: zones at the right distances, objects and labels inside the picture, the highlighted boat is the one the cited Fakt says must give way.
- Sound: a signal turns into the right order of long and short tones; playing starts only on a tap and stops on leaving.
- Progress: old saved data leads to an empty start once; new progress survives a restart; the theme is kept.
- Browser: Kapitel 1 with 12 Bojen at 375px without overlap or sideways scrolling.

Checked manually:
- The Szenen move as the text says, and the flags and signs are recognisable in light and dark mode.
- The tones sound right on a phone, also with the phone set to silent.
- The new Lektionen read well.

## Open questions

None. Unclear book passages that come up while writing the Fakten go to the user as `needs-info` and are not taught until answered.
