# Blind key check

2026-12-26, on commit `b5ef3d3`. A fresh agent judged all 234 Antworten of the 78 new Fragen as right or wrong, and read the 30 Schritte for unsupported statements. It had the Fragen with their ids but without the key, and the book's page images. By its own report it did not see the key. It also consulted the Genfersee regulation (RSG, French, as of 1 June 2019) and the Bodensee regulation (BSO, Austrian version).

**Result: 234 of 234 verdicts match the key. No disagreement.** It did flag missing lake exceptions and unclear wording:

| Where | Finding | What was done |
|---|---|---|
| 1.8-s1, q1, q2, w1 | On the Genfersee the distance to divers is 100 m, not 50 m (RSG Art. 78 para. 2). The book does not say so. | Fragen exclude the Genfersee; the Schritt says it has its own rule. **Open for the user:** should the app name the 100 m? |
| 1.10-w7 | An electric motor up to 2 kW would also allow it, so a wrong answer was arguably right. | The Frage now names a petrol motor; that answer was replaced. |
| 1.12-s3, q4, w4, w5 | Bodensee and Genfersee ban similar water scooters (Ziff. 902.5, 901.9). Whether Tauchscooter are meant is not stated. | Fragen exclude both lakes; the Schritt mentions their own rules. |
| 1.12-s1, s2 | The Bodensee rule in Ziff. 902.5 concerns Drachensegelbretter only. | Moved to s2 and stated. |
| 1.9-s6 | The Genfersee differs in more than the sign. | Reworded. |
| 1.11-q3 | Yellow buoys alone also mark closed areas (Ziff. 524.2). | The Frage asks how the area is marked, not how to recognise it. |

Left as they are, because the book names no exception: hours for Segelbretter, elastic tow ropes and the inner Uferzone on the Genfersee.

Limits: the checker is a Claude model like the author of the key, so both can share a misreading. The reworded Fragen were not judged a second time. The live RSG on fedlex could not be opened, so later changes to it are possible.
