# What the official sources say about answers and scoring

Read on 2026-12-24. No official question is reproduced here.

## Published statements

| Source | How many answers can be right | Points and partly right answers | Time |
|---|---|---|---|
| [BSV Art. 86, 87](https://www.fedlex.admin.ch/eli/cc/1979/337_337_337/de) (Stand 1.1.2022) | Not stated | Not stated. Art. 87 Abs. 1bis requires a published sample questionnaire for Kat. A/D, with explanations and an evaluation | Not stated |
| Book Ziff. 703 | Not stated | Not stated | Not stated |
| [asa Prüfungsform](https://asa.ch/dienstleistungen/theoriepruefung/pruefungsform/) | "Multiple Responses", no number | 60 questions, 180 points, at most 15 error points. Split not stated | 50 min |
| [Valais](https://www.vs.ch/de/web/scn/examen-theorique-bateau) | Not stated; 3 options per question | **Each wrong answer costs 1 point**; pass from 165 of 180 | Not stated |
| [Zug](https://zg.ch/de/mobilitaet-reisen/schifffahrt/schiffsfuehrer), page and Wegleitung (24.05.2024) | Several can be right or wrong | 3 points per question, at most 15 error points. Split not stated | 50 min |
| [Glarus](https://www.gl.ch/verwaltung/sicherheit-und-justiz/justiz/strassenverkehrsamt/schiffsverkehr/schiffsfuehrer.html/429) | Several can be right or wrong | 3 points per question, at most 15 error points. Split not stated | Not stated |
| [Bern](https://www.svsa.sid.be.ch/de/start/schifffahrt/schiffsfuehrerausweis/informationen-schiffstheoriepruefung.html) | Several can be right or wrong | 3 points per question. Split not stated | **45 min** |
| [Uri](https://www.ur.ch/publikationen/7283), Thurgau info sheet (November 2025) | Several possible | 180 points, pass at 165 (at most 15 error points). Split not stated | Not stated |
| [Vaud](https://www.vd.ch/mobilite/automobile-et-navigation/navigation/obtenir-un-permis-bateau/examen-theorique) | Not stated | Pass from 165 of 180. Split not stated | 50 min |

## Observed in the official demo

The VKS links the [asa demo](https://cut-demo.ch/) as its Schiff exam demo (10 questions, 3 options each). Its start screen says several answers per question can be correct, and that its numbers are only examples. One run per case, all other questions left blank:

| What was ticked on one question | Points for it |
|---|---:|
| Only the right answer | 3 |
| The right answer and one wrong one | 2 |
| Only one wrong answer (right one missed) | 1 |
| Nothing (the blank questions) | 0 |

This fits **one point per option judged correctly, and no points for a blank question**. Which answers were right in the demo was our own reading, as it shows no solutions. The demo lets you tick all three options, shows the options in a changing order, and gives no feedback until the end.

## Not found anywhere

- Whether a question can have no right answer, or all three right.
- Whether the real exam also gives 0 points for a blank question. Only the demo shows it.
- A document that clearly is the sample questionnaire with evaluation that Art. 87 Abs. 1bis asks for. The VKS site links only the two demos.

## Correction to feature 1

The book-pipeline spec says no official source states how partly right answers are scored. The Valais page does.
