# Faktenregister between the book and the app

All exam content flows book → Faktenregister → Lektionen and Fragen. The Faktenregister is public in the repo: each Fakt is our own wording with its Ziffer, book page and BSV article, and is checked against the BSV (SR 747.201.1) before it is used. Every Schritt and Frage must point to verified Fakten, so any statement in the app can be traced back to a book page. The scan of the book, its page images and the OCR text stay on the user's machine in a git-ignored folder (ADR 0002). A copyright guard checks that no long word sequence of our content also appears in the book: in full against the OCR text locally, and in CI against hashed fingerprints of the book's word sequences, from which the text cannot be read back.

## Considered Options

- Faktenregister kept local next to the OCR: rejected; CI could not check that content traces to a Fakt, and the Fakten are our own words anyway.
- Copyright guard only on the local machine: rejected; content edited elsewhere would never be checked.
- Writing lessons straight from the book, chapter by chapter: rejected; no single place to check each statement against the BSV, and no way to measure coverage of the exam.

## Consequences

- No Lektion or Frage without a verified Fakt; unclear book passages become `needs-info` for the user, never filled from general knowledge.
- Updating to a new book edition means re-checking Fakten by their page and Ziffer, not rewriting lessons.
