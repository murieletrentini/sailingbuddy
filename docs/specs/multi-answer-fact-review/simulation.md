# Simulated daily Fragen in the Wiederholung

2026-12-24, before fixing the daily cap. Average of 1000 simulated runs over 35 days, for the 31 Fakten of the pilot only.

Rules used: gaps of 1, 3 and 7 days; a misjudged option sends its Fakt to Runde 1; only due Fakten move up; a Frage below 3 of 3 returns in the same run; Fragen include these returns. The cap counts the Fragen picked for the day, not the returns. What does not fit waits for the next day, longest overdue first.

Assumptions, not measurements: 5 % of options misjudged, 50 % for the two confused Fakten, 15 % on the first three days after the break, and one extra Frage per Fakt (62 in total). New Fragen that cover several Fakten would lower the counts.

| Learner | Busiest day | Fragen that day, no cap | Cap 20 | Cap 15 | Cap 10 |
|---|---|---:|---:|---:|---:|
| Steady, 1 Lektion a day | day 6 | 14 | 14 | 14 | 12 |
| Confuses the 50 m and 200 m Fakten | day 6 | 16 | 16 | 16 | 14 |
| Back after two weeks away | day 21 | 41 | 29 | 22 | 15 |
| All 6 Lektionen on one day | day 1 (cap 15: day 2) | 36 | 23 | 17 | 12 |

Back after two weeks, Fragen per day from the first day back:

| Cap | Day 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | Fakten left waiting after day 1 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| none | 41 | 17 | 7 | 3 | 9 | 5 | 3 | 11 | 0 |
| 20 | 29 | 24 | 10 | 4 | 7 | 6 | 4 | 11 | 9 |
| 15 | 22 | 22 | 15 | 6 | 2 | 8 | 5 | 11 | 15 |
| 10 | 14 | 14 | 14 | 11 | 4 | 2 | 9 | 10 | 20 |

A steady learner on this one Kapitel never reaches a cap of 15 on average. More Kapitel will raise all counts, so a cap fixed now should be simulated again then.

The confuser still gets 4 to 5 Fragen a day after five weeks, because the confused Fakten keep falling back to Runde 1.
