# Sailingbuddy

A study app for the Swiss boat theory exams. These are the words the app and its users use for how a learner moves through the content.

## Content

**Kapitel**:
The top-level grouping of Lektionen: one group of Ziffern of the user's book (e.g. Ziff. 419 Fahrregeln), kept in the book's order.
_Avoid_: section, module, unit

**Lektion**:
One short study unit inside a Kapitel: a few Schritte, then its own Fragen.
_Avoid_: lesson unit, topic, card

**Schritt**:
One explanation step of a Lektion, shown before its Fragen, often with a Szene.
_Avoid_: card, slide, page

**Szene**:
An animated situation inside a Schritt (boats, wind, buoys) that shows a rule in action.
_Avoid_: animation, illustration, scenario

**Frage**:
One question of a Lektion with several answers, exactly one of them right.
_Avoid_: item, exercise

## Progress

**Seekarte**:
The start screen: a chart that shows the Route and where the learner stands on it.
_Avoid_: map, home, dashboard

**Route**:
The single path through every Lektion of every Kapitel, in book order.
_Avoid_: path, track, journey

**Boje**:
A Lektion as shown on the Route. Its state is locked, open, finished, due or sicher.
_Avoid_: node, marker, dot

**Abgeschlossen**:
A Lektion whose questions have all been answered correctly in one run.
_Avoid_: done, completed, passed

**Wiederholung**:
A later run through a finished Lektion's questions, due on fixed days.
_Avoid_: repetition, revision, spaced review

**Runde**:
The step a Lektion has reached in its Wiederholungen, 1 to 3; due 1, 3 and 7 calendar days after the previous one.
_Avoid_: level, stage, interval

**Fällig**:
A Lektion whose next Wiederholung is due today or earlier.
_Avoid_: overdue, pending

**Sicher**:
A Lektion that has passed all three Runden without a wrong answer in the last one; it no longer comes back.
_Avoid_: mastered, learned, gold

**Übungsdurchgang**:
A run through an already finished Lektion that the learner starts themselves; it changes no progress.
_Avoid_: practice mode, replay

## Sources

**Ziffer**:
A numbered section of the user's book (e.g. Ziff. 419.7), the unit every book reference points to.
_Avoid_: section, paragraph, clause

**Fakt**:
One checkable statement from the book, in our own words, with its conditions, exceptions, Ziffer, page and BSV article.
_Avoid_: rule, claim, item

**Faktenregister**:
The collection of all Fakten; every Schritt and Frage points to the Fakten it teaches or tests.
_Avoid_: ledger, knowledge base, database

**Prüfungsraster**:
The plan of the shared Kat. A/D theory exam: one row per group of Ziffern, with its weight and what the learner must be able to do.
_Avoid_: blueprint, syllabus, curriculum
