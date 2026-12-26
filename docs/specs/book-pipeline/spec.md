# Book pipeline: Faktenregister, Prüfungsraster and the Vortritt pilot

Status: ready-for-agent
Branch: `feat/book-pipeline`

## Summary

- **Local book source.** Page images, a searchable PDF and OCR text live in a git-ignored folder. A quality report lists every page with uncertain numbers or terms, and your rescans replace the bad pages.
- **Exam blueprint.** One table for the shared A/D theory exam: 60 questions, several answers can be right, 180 points, at most 15 error points, 50 minutes. It has one row per Ziffer group across Kap. 200–900, without Hoch-Rhein. Each row's weight is its share of the book's pages, and each row lists what the learner must be able to do.
- **Fact ledger, public in the repo.** Each entry is one testable claim in our own words, with:
  - conditions and exceptions
  - an A/D/both tag meaning "who the rule is about"
  - the book Ziffer and page
  - the BSV article
  - the result of the BSV check, and a status

  Anything unclear becomes `needs-info` for you and is never filled in from general knowledge.
- **Pilot ledger.** Ziff. 419.3–419.8 (Vortritt) is complete and checked against the BSV.
- **Pilot in the app.** The Vortritt Lektionen appear as Kapitel 1 on the Seekarte, before the placeholder chapters. Each Lektion shows explanation steps with animated scenes (boats, wind, who gives way), then its Fragen. Every step and every Frage cites fact ids and its blueprint row.
- **Fragen.** They follow established multiple-choice guidelines. Wrong options come from rules in the book that are easy to confuse (50 m vs 200 m, Backbord vs Steuerbord, the Vorrang order), and each one names the fact it is confused with.
- **Checks as automated tests:**
  - Copyright guard: no long word sequence shared with the book. It runs in full locally, and in CI against hashed fingerprints that can't be read back into text.
  - Traceability: every step and Frage leads to a fact, and every fact to a book page.
  - Coverage: every verified fact has a Frage, and every row has Lektionen plus a minimum number of Fragen scaled to its weight. This is enforced for finished rows; the other rows are reported as gaps.
- **Written proposals, no app change yet:** per-fact repetition (missing one Frage brings back the other Fragen about the same fact), and the per-question statistics we'll collect.
- **Nicht dabei:** multi-answer Fragen and per-fact repetition (feature 2), other Kapitel, mock exam, instructor sample package, collecting learner statistics, Hoch-Rhein.

## Decisions

From the grilling (the user's decisions; "my pick" where the user asked me to choose):
- **Split.** This is feature 1 of several: foundation plus the Vortritt pilot. Feature 2 switches Fragen to multiple answers (like the real exam) and repetition to per Fakt. Later features: other Kapitel, mock exam, instructor sample package, learner statistics.
- **Pipeline: book → Faktenregister → Lektionen and Fragen** ([ADR 0003](../../adr/0003-faktenregister-between-book-and-app.md)). No exam content without a verified Fakt (CLAUDE.md content rule, [ADR 0002](../../adr/0002-own-wording-not-book-content.md)).
- **Faktenregister is public in the repo** (my pick): our own words plus page and BSV references, so CI can check traceability.
- **Fakt claims are written in English** (CLAUDE.md language rule), with German sailing terms. The German text the app shows lives in the Lektionen and Fragen.
- **A/D tag means who the rule is about** (e.g. Segelschiffe untereinander concerns sailing boats). It does not hide content: Kat. A and D share one theory exam (book Ziff. 703, BSV Art. 87), so both learners get everything.
- **Exam format** from official sources (asa "Prüfungsform", cantons ZG, ZH, TG, LU; BSV Art. 86–87, Anhang 19): one shared A/D exam on a tablet, 60 multiple-response questions, 180 points, at most 15 error points, 50 minutes. No official source gives weights per topic, nor how partly right answers are scored.
- **Prüfungsraster weights = share of the book's pages** per row. Rows are Ziffer groups (about 30–40). In scope: Kap. 200–900, except the Rhein (Hoch-Rhein has its own separate exam and is left out). Kap. 100 (index) is not a topic.
- **Kapitel on the Seekarte = one Ziffer group** (GLOSSARY updated). The pilot Kapitel is «Fahrregeln» (Ziff. 419), for now holding only the Vortritt Lektionen. It comes first; the placeholder chapters stay after it for testing the chart.
- **Lektionen have Schritte with animated Szenen**, then Fragen.
- **In a Wiederholung, a wrong answer shows the Schritt** that teaches that Fakt before the Frage comes again. A review never replays all Schritte.
- **The feedback after each answer names the source** (Ziffer and book page).
- **Wrong options come from book contrasts:** each wrong option names the Fakt it is confused with.
- **Copyright guard runs both locally and in CI** (my pick): locally against the OCR text, in CI against hashed fingerprints.
- **Coverage rule: both** (my pick). Every verified Fakt has at least one Frage, and every finished row has Lektionen and a minimum number of Fragen scaled to its weight.
- **Rescans:** the user rescanned the bad pages; a local page map says which version of each page to use. Scan 48 stays (its content is better on scan 49).
- **Bodensee pointer** (Ziff. 419.4, 419.8 → 902.5): kept in the Faktenregister, not taught in the pilot.
- **Ruderboot vs Segelschiff:** taught, because it follows from the wording of 419.4 d (all vessels give way to Segelschiffe, Ruderboote not excepted).
- **Statistics:** feature 1 only defines which statistics we want. How they are collected is decided later, because ADR 0001 has no backend.

## Behaviour

### 1. Local book source
- A git-ignored folder `.book/` at the repo root holds:
  - the page images: originals as extracted from the scan, plus the rescans
  - the OCR text with per-word confidence
  - a searchable PDF
  - a page map that says, per scan page, which image is the best one (original or rescan)
- Committed scripts (no book content in them) rebuild everything from the user's PDFs. They:
  - extract the images without recompressing them
  - OCR with Tesseract (German)
  - write the quality report
- The quality report lists per page:
  - mean word confidence and the share of low-confidence words
  - uncertain tokens that contain digits
  - a flag for pages that need rescanning or need reading from the image

  The report stays local.
- Scan page → book page: the offset is not constant: printed page = scan page + 2 in the glossary (p. 17 = scan 15, confirmed in the book) and + 1 after scans 48 and 49, which show the same page (p. 62 = scan 61). The map records which pages have no visible number, where the page is inferred.

### 2. Prüfungsraster
- A file in the repo with one row per Ziffer group of Kap. 200–900, without the Rhein rows. Each row has:
  - id and title (German Ziffer heading)
  - Ziffern covered, book page range, weight (its share of in-scope pages, as a percentage)
  - expected questions in a 60-question exam (weight × 60, rounded)
  - learning objectives ("The learner can …", in English, our own words)
  - status: `open` (no content yet) or `finished` (content complete and checked)
- A header records the exam format and its sources (the official URLs above, with the date they were read).
- Page ranges come from the Ziffer markers found on each page. Pages that hold two groups count half to each.
- Objectives are drafted per row from the Ziffern it covers. They are marked as a draft until the instructor review (a later feature).

### 3. Faktenregister
- One file per Kapitel. Each Fakt has:
  - `id`: stable, e.g. `vortritt.419-7.a`; never reused once published
  - `claim`: one statement, own words
  - `when`: conditions
  - `except`: exceptions, pointing at other Fakt ids where possible
  - `derived_from`: for a Fakt that follows from others, plus a note
  - `category`: `both | A | D`
  - `source.book`: Ziffer, page, scan, how sure the reading is
  - `source.bsv`: article, paragraph, letter
  - `check`: `match | mismatch | gap | unchecked`, plus a note
  - `status`: `draft | verified | needs-info`
  - `questions`: open points for the user. Any open question makes the status `needs-info`.
- The header names the book edition and the BSV version it was checked against: fedlex consolidation "Stand am 1. Januar 2022", the newest on fedlex on 2026-12-21.
- Only `verified` Fakten may be cited by Schritte and Fragen.

### 4. Pilot Faktenregister
- 29 Fakten from Ziff. 419.3–419.8 plus the Vorrangschiff definition (Ziff. 201), book pp. 20, 61, 62. All are `verified`.
- The draft from the plan review is taken over as the start (`.book/vortritt-pilot-draft.yaml`, local).

### 5. Pilot in the app
- The Route starts with Kapitel «Fahrregeln», followed by the placeholder Kapitel.
- Its Lektionen, in book order:
  1. «Wer weicht wem aus?»: the Vorrang order (419.4 a–f), Ruderboot vs Segelschiff, Schlepp- and Schubverbände.
  2. «Vorrangschiffe und Überwachung»: Vorrangschiff definition, Kursschiff first, clear the water ahead (419.4 h–i), the blue flashing light (419.3).
  3. «Motorschiffe kreuzen und begegnen» (419.5).
  4. «Überholen» (419.6).
  5. «Segelschiffe untereinander» (419.7).
  6. «Abstände beim Ausweichen» (419.8).
- A Lektion run:
  - Each Schritt shows a short German text (our own words) and, where it helps, a Szene. «Weiter» moves to the next Schritt, and after the last Schritt the Fragen start. Fragen run as today: wrong ones repeat at the end until all are right.
  - Resume: if the Fragen had started, the run continues with the Fragen. Otherwise it starts again at the first Schritt. (Replaced by the [resume or restart spec](../resume-or-restart/spec.md).)
- Szenen are SVG built in code (CLAUDE.md graphics rule):
  - Shapes: motor boat, sailing boat with the Grosssegel on one side, Ruderboot, Kursschiff, Güterschiff, fishing boat with its signal, Segelbrett.
  - A wind arrow, and motion along paths.
  - The boat that must give way is highlighted, and the evasive move is shown.
  - Each Szene is described as data (boats, positions, headings, paths, which boat gives way), and that data is tested.
  - The motion itself is checked by hand.
  - With reduced motion turned on, Szenen show the start and end positions without animation.
- Feedback after an answer names the source, e.g. «Ziff. 419.7, S. 62».
- Wiederholung: a wrong answer first shows the Schritt that teaches the Fakt the Frage tests, then the Frage comes again later in the run. Review rounds and reset to Runde 1 stay as today.
- Schritt and Frage data carry Fakt ids and the Prüfungsraster row id. The app does not show them.

### 6. Fragen
- Each Frage has one right answer (until feature 2) and 3 answers in total, as today. Each Frage carries:
  - the Fakt ids it tests
  - the Prüfungsraster row
  - for each wrong answer, the Fakt or contrast it is built from
- Writing guidelines (from established multiple-choice item-writing practice):
  - one clear task in the stem, stated positively (no "nicht" unless bold and unavoidable)
  - answers similar in length and form
  - no "alle obigen" / "keine davon"
  - no clues in grammar or wording
  - plausible wrong answers taken from real contrasts, one idea per Frage
- Scene-based Fragen ("which boat gives way?") may show a still Szene in the stem.
- At least one Frage per verified Fakt. Rows reach their minimum (see 7).

### 7. Checks as automated tests
- **Copyright guard:**
  - It fails if any sequence of 8 or more consecutive words of our German content appears in the book's OCR text. Words are normalised: lower case, no punctuation, OCR line breaks rejoined.
  - Content checked: Schritte, Fragen, answers, Fakt claims.
  - Locally it compares against the OCR text when `.book/` exists.
  - CI compares against a committed fingerprint file: hashes of every 8-word sequence of the book, using a fixed salt, regenerated by a script.
  - Short vocabulary and names of rules or signs (Vortritt, Steuerbord, «zwei kurze Töne») are allowed, since they are shorter than 8 words.
- **Traceability:**
  - every Schritt and Frage cites at least one Fakt id
  - every cited id exists and is `verified`
  - every Fakt has a book Ziffer and page and a BSV article
  - every Frage names an existing Prüfungsraster row
- **Coverage:**
  - every verified Fakt is tested by at least one Frage
  - for each `finished` row: at least one Lektion, and at least max(3, 3 × expected exam questions) Fragen
  - `open` rows are listed as gaps in the test output without failing

  The pilot rows are `finished` once the pilot is in.

### 8. Written proposals
- **Per-Fakt repetition** (feature 2): how Fakten are scheduled, how one wrong Frage brings back the other Fragen about the same Fakt, and how this replaces the Runden per Lektion. Data migration for existing progress.
- **Statistics:** which per-Frage numbers we want, e.g.:
  - share answered right first time
  - which wrong answer was chosen
  - time per Frage, and drop-off per Schritt
  - how fast a Fakt is forgotten

  What each number tells us (too easy, misleading wrong answer, weak Schritt). No collection yet.
- Both proposals go into this spec folder as their own documents.

## Tests

Automated (TDD):
- Faktenregister and Prüfungsraster files load and match their schema; ids are unique.
- Copyright guard: n-gram normalisation, fingerprint hashing, and a failing case with a planted 8-word book sequence (built from a non-book test text).
- Traceability and coverage rules, each with a passing and a failing fixture.
- Weight computation from page ranges (half pages, excluded rows).
- Lektion run with Schritte: order Schritte → Fragen; resume rules; Wiederholung shows the matching Schritt after a wrong answer.
- Szene data for each pilot Szene: the highlighted boat is the one the cited Fakt says must give way.
- Source reference in the feedback.

Manual (handover):
- The Seekarte shows Kapitel «Fahrregeln» first, then the placeholders.
- Each pilot Lektion reads well and the Szenen move as the text says; reduced motion shows still pictures.
- A wrong answer in a review shows the right Schritt.
- The OCR quality report and page map exist locally; `.book/` is not in git.
- Spot-check a handful of Fakten against the book pages they cite.

## Open questions

None.
