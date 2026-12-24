# Audit of the pilot Fragen (Kapitel «Fahrregeln»)

Status: input for the grilling, 2026-12-24. Describes the content on `main` before this feature.

31 Fragen, 93 answer options, 31 Fakten. The key below is the existing one. It was read next to the Fakten, so it is **not** the independent re-check: that one is done later without sight of the key.

Fakt ids are shortened: `4.b` is `vortritt.419-4.b`, `luv` is `begriffe.201.luv`.

## Flags

| Flag | Meaning | Options |
|---|---|---:|
| A | Becomes ambiguous once several answers can be right | 12 (in 12 Fragen) |
| B | False only by inference: no Fakt states it | 5 |
| C | Wording: gives the answer away, unbacked reason, or missing condition | 13 |
| D | The book makes an exception for the Bodensee (Ziff. 902.5) that the Frage does not mention | 15 |

41 of 93 options carry at least one flag. 5 of 31 Fragen have none.

Ambiguous Fragen (A): 1.1-q1, 1.1-q2, 1.1-q3, 1.1-q8, 1.2-q3, 1.2-q4, 1.4-q4, 1.5-q2, 1.5-q4, 1.6-q1, 1.6-q3, 1.6-q5.

## Every option

| Frage | Option | Key | Proved by | Flag | Note |
|---|---|---|---|---|---|
| **1.1-q1** Ein Motorboot und ein Güterschiff kreuzen sich. Wer weicht aus? | Das Güterschiff, es ist schwerer zu steuern | false | 4.b | C | the reason has no Fakt |
|  | Das Motorboot | true | 4.b |  |  |
|  | Wer das andere an Steuerbord hat | false | 4.b | A | in the picture this is the Motorboot, the right boat |
| **1.1-q2** Ein Segelschiff trifft auf einen Berufsfischer, der seine Fischereizeichen zeigt. Wer weicht aus? | Das Segelschiff | true | 4.c |  |  |
|  | Der Berufsfischer, Segelschiffe stehen höher | false | 4.c, 4.d |  |  |
|  | Wer den Wind von Backbord hat | false | 4.c | A | the Segelschiff may have the wind from Backbord; then it names the right boat |
| **1.1-q3** Ein Ruderboot und ein Segelschiff ohne laufenden Motor kommen sich gefährlich nahe. Wer weicht aus? | Das Segelschiff, es zählt als Schiff mit Maschinenantrieb | false | 4.e2, segelschiff |  |  |
|  | Wer das andere an Steuerbord hat | false | 4.e2 | A | in the picture this is the Ruderboot, the right boat |
|  | Das Ruderboot | true | 4.e2 |  |  |
| **1.1-q4** Ein Motorboot nähert sich einem Ruderboot. Wer weicht aus? | Das Ruderboot, es ist wendiger | false | 4.e | C | the reason has no Fakt |
|  | Das Motorboot | true | 4.e |  |  |
|  | Wer das andere an Steuerbord hat | false | 4.e |  | the picture makes it the Ruderboot, so it stays false |
| **1.1-q5** Ein Segelbrett und ein Ruderboot kommen sich nahe. Wer weicht aus? | Das Segelbrett | true | 4.f |  |  |
|  | Das Ruderboot, Segel gehen vor | false | 4.f |  |  |
|  | Beide halten nach Steuerbord | false | 4.f |  |  |
| **1.1-q6** Wie zählt ein Schubverband, wenn es ums Ausweichen geht? | Wie ein Vorrangschiff | false | 4.g | D |  |
|  | Wie ein Güterschiff | true | 4.g | D | the book excepts the Bodensee (902.5) |
|  | Wie ein gewöhnliches Motorboot | false | 4.g | D |  |
| **1.1-q7** Wann gilt die Rangfolge nach der Art der Schiffe? | Nur bei Nacht | false | 4.scope | C | «nur» gives it away |
|  | Nur wenn schon eine Kollision droht | false | 4.scope | C | «nur» gives it away |
|  | Beim Begegnen und beim Überholen | true | 4.scope |  |  |
| **1.1-q8** Ein Segelschiff hat die Segel gesetzt, fährt aber unter Motor. Es nähert sich einem Ruderboot. Wer weicht aus? | Das Ruderboot, Segelschiffe stehen höher | false | 4.e, segelschiff |  |  |
|  | Wer das andere an Steuerbord hat | false | 4.e, segelschiff | A | no picture; may name the right boat |
|  | Das Segelschiff | true | 4.e, segelschiff |  |  |
| **1.2-q1** Was ist ein Vorrangschiff? | Ein Schiff, das gewerbsmässig Güter befördert | false | vorrangschiff |  |  |
|  | Ein Kursschiff oder ein Fahrgastschiff mit behördlichem Vorrang | true | vorrangschiff | C | longest option is the right one |
|  | Jedes Segelschiff, das unter Segeln fährt | false | vorrangschiff |  |  |
| **1.2-q2** Ein Kursschiff kommt auf dein Segelschiff zu. Was tust du? | Ich mache die Wasserfläche in seiner Fahrtrichtung frei | true | 4.a, 4.i |  |  |
|  | Ich halte Kurs, Segelschiffe haben Vortritt | false | 4.a |  |  |
|  | Ich verlange mit zwei kurzen Tönen Platz | false | 4.a, 4.i | B | no Fakt says the signal is not allowed here |
| **1.2-q3** Ein Kursschiff und ein anderes Vorrangschiff kreuzen sich. Wer hat Vortritt? | Das Schiff, das von Steuerbord kommt | false | 4.h | A | the Kursschiff may be the one coming from Steuerbord |
|  | Das Schiff, das überholt wird | false | 4.h | C | nobody is overtaken in the question |
|  | Das Kursschiff | true | 4.h |  |  |
| **1.2-q4** Ein Schiff mit blauem Blinklicht kreuzt den Weg eines Kursschiffs. Wer weicht aus? | Das Schiff mit dem blauen Blinklicht | false | 3.a |  |  |
|  | Das Kursschiff | true | 3.a |  |  |
|  | Wer das andere an Steuerbord hat | false | 3.a | A | no picture; may name the right boat |
| **1.3-q1** Die Kurse zweier Motorboote kreuzen sich. Boot A hat Boot B an seiner Steuerbordseite. Wer weicht aus? | Boot A | true | 5.a | C | question leaves out the risk of collision |
|  | Boot B, es hat A an Backbord | false | 5.a |  |  |
|  | Beide halten nach Steuerbord | false | 5.a |  |  |
| **1.3-q2** Zwei Motorboote fahren genau aufeinander zu. Was tun beide? | Beide halten nach Backbord | false | 5.b |  |  |
|  | Das Boot mit Wind von Backbord weicht aus | false | 5.b | C | sailing rule for motor boats, not plausible |
|  | Beide halten nach Steuerbord | true | 5.b |  |  |
| **1.3-q3** Du bist unsicher, ob ihr genau aufeinander zufahrt. Wovon gehst du aus? | Dass sich unsere Kurse nur kreuzen | false | 5.b |  |  |
|  | Dass wir aufeinander zufahren | true | 5.b |  |  |
|  | Dass ich das andere Boot überhole | false | 5.b |  |  |
| **1.3-q4** Beim Anlegen möchtest du ein entgegenkommendes Motorboot Steuerbord an Steuerbord passieren. Was gilt? | Ich gebe zwei kurze Töne, das andere Boot antwortet gleich | true | 5.c | C | leaves out «only if safe»; «gleich» can mean «at once» or «the same way» |
|  | Ich weiche ohne Zeichen nach Backbord aus | false | 5.c |  |  |
|  | Das geht nur, wenn ich das andere Boot überhole | false | 5.c |  |  |
| **1.4-q1** Boot A nähert sich Boot B von hinten. Nachts würde A von B nur das Hecklicht sehen. Beide sind Motorboote. Wer weicht aus? | Boot B, weil es überholt wird | false | 6.a |  |  |
|  | Boot A | true | 6.a, 6.b |  |  |
|  | Boot B, weil es A an Steuerbord hat | false | 6.a, 6.b |  |  |
| **1.4-q2** Ein Kursschiff überholt dein Motorboot. Wer weicht aus? | Das Kursschiff, weil es überholt | false | 4.a, 6.a |  |  |
|  | Keines, solange beide Abstand halten | false | 4.a | B | no Fakt links distance to the duty to give way here |
|  | Mein Motorboot | true | 4.a, 6.a |  |  |
| **1.4-q3** Du überholst ein Motorboot. Später sieht es so aus, als würden sich eure Kurse kreuzen. Was gilt? | Jetzt gilt die Regel für kreuzende Kurse | false | 6.c |  |  |
|  | Ich bleibe der Überholende und weiche weiter aus | true | 6.c |  |  |
|  | Jetzt muss das andere Boot ausweichen | false | 6.c |  |  |
| **1.4-q4** Wann überholst du ein anderes Boot? | Wenn ich nachts von ihm nur das Hecklicht sehen würde | true | 6.b |  |  |
|  | Wenn ich schneller fahre als das andere Boot | false | 6.b | A | whoever overtakes is also faster, so it reads as partly right |
|  | Wenn das andere Boot an meiner Steuerbordseite ist | false | 6.b |  |  |
| **1.5-q1** Zwei Segelschiffe nähern sich. A hat den Wind von Backbord, B von Steuerbord. Wer weicht aus? | B, weil es weiter in Luv ist | false | 7.a |  |  |
|  | A | true | 7.a | C | question leaves out the risk of collision |
|  | Wer das andere an Steuerbord hat | false | 7.a |  |  |
| **1.5-q2** Zwei Segelschiffe haben den Wind von derselben Seite. Wer weicht aus? | Das Schiff, das weiter in Luv ist | true | 7.b | C | question leaves out the risk of collision |
|  | Das Schiff, das weiter in Lee ist | false | 7.b |  |  |
|  | Das Schiff mit Wind von Backbord | false | 7.b | A | in the picture both have the wind from Backbord, so the Luv boat fits too |
| **1.5-q3** Wo liegt bei einem Segelschiff die Luvseite? | Auf der Seite, auf der das Grosssegel steht | false | 7.c |  |  |
|  | Immer auf der Steuerbordseite | false | 7.c | C | «immer» gives it away |
|  | Gegenüber dem gesetzten Grosssegel | true | 7.c |  |  |
| **1.5-q4** Ein Segelschiff hat sein Grosssegel auf der Steuerbordseite. Von wo kommt der Wind? | Von Steuerbord | false | 7.c, luv |  |  |
|  | Von Backbord | true | 7.c, luv |  |  |
|  | Von hinten, wie beim Überholen | false | 7.c, luv | A | only the picture excludes wind from behind |
| **1.6-q1** Du musst einem Schleppverband ausweichen. Welchen Abstand hältst du mindestens? | 200 m | false | 8.b | D |  |
|  | Es gibt keine feste Zahl | false | 8.b | A D | a Schleppverband counts as a Vorrangschiff (4.g), and for those there is no number (8.d) |
|  | 50 m | true | 8.b | D |  |
| **1.6-q2** Du fährst hinter einem Berufsfischer mit Fischereizeichen durch. Welcher Abstand gilt mindestens? | 200 m | true | 8.c | D |  |
|  | 50 m | false | 8.c | D |  |
|  | Es gibt keine feste Zahl | false | 8.c | D |  |
| **1.6-q3** Welchen Abstand hältst du zu einem Vorrangschiff? | Mindestens 50 m | false | 8.d | A D | true for a Schleppverband, which counts as a Vorrangschiff (4.g, 8.b) |
|  | So viel, dass es weder behindert noch gefährdet wird | true | 8.d | D |  |
|  | Mindestens 200 m | false | 8.d | D |  |
| **1.6-q4** Wer hält die Abstände, soweit es geht, auch zu Schleppangelfischern mit Zeichen ein? | Güterschiffe und Schubverbände | false | 8.e | B | the Fakt names who does it, not who does not |
|  | Vergnügungsschiffe und Sportboote | true | 8.e |  |  |
|  | Nur Vorrangschiffe | false | 8.e | B | the Fakt names who does it, not who does not |
| **1.6-q5** Ein Güterschiff fährt hinter einem Berufsfischer durch. Welcher Abstand gilt, soweit es geht? | Mindestens 200 m | true | 8.f |  |  |
|  | Mindestens 50 m | false | 8.f | A | whoever keeps at least 200 m also keeps at least 50 m |
|  | Keiner, Güterschiffe haben Vorrang | false | 8.f |  |  |
| **1.6-q6** Es droht ein Zusammenstoss, der Mindestabstand ist aber noch eingehalten. Was gilt? | Zuerst gelten die Abstandsregeln | false | 8.g |  |  |
|  | Wer den Abstand hält, muss nicht ausweichen | false | 8.g |  |  |
|  | Die Ausweichregeln gelten trotzdem ganz | true | 8.g |  |  |
| **1.6-q7** Was lässt ein Boot, das ausweichen muss, dem anderen? | Genug Raum für Kurs und Manöver | true | 8.a | D |  |
|  | Immer genau 50 m Abstand | false | 8.a | C D | «immer genau» gives it away |
|  | Seine Steuerbordseite frei | false | 8.a | B D | no Fakt says it is wrong; 5.c asks for it in one case |

## Fragen per Fakt

| Fakt | Claim | Taught in | Fragen | Which |
|---|---|---|---:|---|
| 3.a | Every vessel must give way to a vessel that shows the blue flashing light or gives the special sound signals of the supervising authorities; if needed it slows down or stops. | 1.2 | 1 | 1.2-q4 |
| 4.scope | The give-way order of Ziff. 419.4 applies when vessels meet or overtake each other. | 1.1, 1.2 | 1 | 1.1-q7 |
| 4.a | All other vessels give way to a Vorrangschiff. | 1.1, 1.2, 1.4 | 2 | 1.2-q2, 1.4-q2 |
| 4.b | All vessels give way to a Güterschiff, except Vorrangschiffe. | 1.1 | 1 | 1.1-q1 |
| 4.c | All vessels give way to a professional fishing boat (Berufsfischer), except Vorrangschiffe and Güterschiffe. | 1.1 | 1 | 1.1-q2 |
| 4.d | All vessels give way to a Segelschiff, except Vorrangschiffe, Güterschiffe and signalled Berufsfischer boats. | 1.1 | 1 | 1.1-q2 |
| 4.e | Every vessel with engine propulsion gives way to a Ruderboot, except Vorrangschiffe, Güterschiffe and signalled Berufsfischer boats. | 1.1 | 2 | 1.1-q4, 1.1-q8 |
| 4.e2 | A Ruderboot gives way to a Segelschiff that is not running under motor. | 1.1 | 1 | 1.1-q3 |
| 4.f | Segelbretter and Drachensegelbretter give way to all other vessels. | 1.1 | 1 | 1.1-q5 |
| 4.g | A Schleppverband counts as a Vorrangschiff; a Schubverband counts as a Güterschiff. | 1.1 | 1 | 1.1-q6 |
| 4.h | Between two Vorrangschiffe, the Kursschiff always has the Vortritt. | 1.2 | 1 | 1.2-q3 |
| 4.i | When a Vorrangschiff approaches, keep the water ahead of it (in its direction of travel) clear. | 1.2 | 1 | 1.2-q2 |
| 5.a | Two motor vessels on crossing courses with a risk of collision, neither of them obliged to give way by Ziff. 419.4 — the one that has the other on its Steuerbord side gives way. | 1.3 | 1 | 1.3-q1 |
| 5.b | Two motor vessels heading straight or almost straight at each other with a risk of collision both turn to Steuerbord and pass Backbord to Backbord. If in doubt, treat the situation as head-on. | 1.3 | 2 | 1.3-q2, 1.3-q3 |
| 5.c | In special situations, especially when landing, a skipper may ask to pass Steuerbord to Steuerbord if this is safe, by giving «zwei kurze Töne»; the other vessel answers with the same signal and leaves room on its Steuerbord side. | 1.3 | 1 | 1.3-q4 |
| 6.a | A motor vessel that overtakes another motor vessel gives way to it, unless Ziff. 419.4 gives the overtaking vessel priority. | 1.4 | 2 | 1.4-q1, 1.4-q2 |
| 6.b | A vessel is overtaking when it comes up from behind so that, at night, it would only see the other vessel's Hecklicht. If in doubt, treat it as overtaking. | 1.4 | 2 | 1.4-q1, 1.4-q4 |
| 6.c | An overtaking vessel stays the overtaking vessel even if the bearing between the two changes later; it does not become a crossing vessel and must keep giving way. | 1.4 | 1 | 1.4-q3 |
| 7.a | Two Segelschiffe with a risk of collision and wind on different sides — the one with wind from Backbord gives way. | 1.5 | 1 | 1.5-q1 |
| 7.b | Two Segelschiffe with a risk of collision and wind on the same side — the one further to Luv gives way. | 1.5 | 1 | 1.5-q2 |
| 7.c | The Luv side is the side opposite to where the set Grosssegel lies. | 1.5 | 2 | 1.5-q3, 1.5-q4 |
| 8.a | A vessel that must give way leaves the other vessel the room it needs to hold its course and manoeuvre. | 1.6 | 1 | 1.6-q7 |
| 8.b | A vessel that must give way keeps at least 50 m from a Schleppverband and from a signalled Berufsfischer boat. | 1.6 | 1 | 1.6-q1 |
| 8.c | A vessel that must give way keeps at least 200 m when it crosses astern (achterlich) of a signalled Berufsfischer boat. | 1.6 | 1 | 1.6-q2 |
| 8.d | Toward a Vorrangschiff the give-way vessel chooses its distance so the Vorrangschiff is neither hindered nor endangered; no fixed number applies. | 1.6 | 1 | 1.6-q3 |
| 8.e | As far as possible, pleasure craft and Sportboote also keep the distances above from boats trolling (Schleppangel) that show the matching signals. | 1.6 | 1 | 1.6-q4 |
| 8.f | As far as possible, Güterschiffe and Schubverbände keep at least 200 m when they cross astern of Berufsfischer boats. | 1.6 | 1 | 1.6-q5 |
| 8.g | When there is a risk of collision, Ziff. 419.4 to 419.6 apply in full, whatever the distance rules say. | 1.6 | 1 | 1.6-q6 |
| vorrangschiff | A Vorrangschiff is a Kursschiff, or another passenger ship that the competent authority has given priority. | 1.2 | 1 | 1.2-q1 |
| luv | Luv is the side of a boat that faces the wind. | 1.5 | 1 | 1.5-q4 |
| segelschiff | For the traffic rules, a Segelschiff running under motor counts as a vessel with engine propulsion, whether or not its sails are set. | 1.1 | 1 | 1.1-q8 |
