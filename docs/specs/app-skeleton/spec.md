# App-Skelett

Status: ready-for-agent
Branch: `feat/app-skeleton`

## Summary

- Die Startseite ist ein Branding-Showcase: Wortmarke «Sailingbuddy», alle Farben mit Namen und Hex-Code, Nunito-Typografie mit einem langen deutschen Kompositum, das sauber umbricht.
- Der Showcase zeigt UI-Beispiele: Buttons, eine Karte, ein Chip und die Feedback-Stile für «richtig» und «nochmals versuchen» (ohne Rot).
- Die UI-Beispiele sind wiederverwendbare Bausteine, die spätere Features direkt nutzen, keine Einwegkopien.
- Hell/Dunkel folgt beim ersten Besuch dem System. Ein Schalter auf der Seite wechselt den Modus, und die Wahl bleibt auf dem Gerät gespeichert.
- Phone first: Bei etwa 375px Breite ist alles lesbar und nichts scrollt seitlich. Auf dem Laptop sieht es ebenfalls sauber aus.
- Jeder Pull Request zeigt in GitHub Checks für Build, Lint/Typen, Unit-Tests und Browser-Tests. Ist ein Check rot, wird nicht gemergt.
- Jeder Merge auf `main` wird automatisch auf GitHub Pages veröffentlicht (Standard-Adresse auf github.io).
- Favicon: Ich schreibe einen Gemini-Prompt für das Segelboot-Symbol. Du generierst das Bild, danach erscheint es im Browser-Tab.
- Nicht dabei: Navigation, Einstellungen, Wahl Kat. A/D, Lektionen und Quiz, Offline/Installierbarkeit, Konten/Sync, Maskottchen.

## Entscheidungen

Aus dem Grilling (Entscheide des Users):
- **Stack:** React + TypeScript, Paketmanager pnpm. Siehe [ADR 0001](../../adr/0001-client-only-static-app.md).
- **Kein Backend:** Fortschritt und Einstellungen nur auf dem Gerät. Speicherzugriff läuft über ein einziges kleines Modul, damit Sync später ein eigenes Feature sein kann (ADR 0001).
- **Normale Website:** nicht installierbar, kein Offline-Modus. Kommt als eigenes Feature.
- **Hosting:** GitHub Pages, Standard-Adresse `<user>.github.io/sailingbuddy`, Deploy automatisch bei jedem Merge auf `main`.
- **Geräte:** Phone first (~375px), Laptop sauber.
- **Sprache:** nur Deutsch (Schweizer Schreibweise), Texte direkt im Code, keine Übersetzungsschicht.
- **Kat. A / D:** nicht im Skelett.
- **Showcase:** liegt vorerst auf der Startadresse. Sobald der erste echte Screen kommt, zieht er auf eine versteckte Seite (z.B. `/styleguide`) und bleibt dort als Referenz.
- **Hell/Dunkel:** Schalter auf der Seite, Wahl wird gemerkt. Ohne gespeicherte Wahl gilt die Systemeinstellung.
- **Wiederverwendbarkeit (DRY):** UI-Beispiele sind die echten App-Bausteine, keine Demo-Kopien. Farben, Schrift, Abstände und Radien sind einmal als Design-Tokens definiert; Bausteine und Showcase lesen nur daraus.
- **Tests:** Unit-Tests, Browser-E2E-Tests, Lint und Typprüfung. Alle laufen bei jedem PR in GitHub; ein roter Check blockiert den Merge.
- **Favicon:** Gemini-Prompt via `image-prompt`, Bild erzeugt der User.

Technische Wahl (ohne eigene Rückfrage, leicht änderbar):
- Build mit Vite; Unit-Tests mit Vitest und Testing Library; E2E mit Playwright (Chromium, Viewport 375px und Desktop); ESLint; `tsc --noEmit`.
- Nunito wird selbst gehostet (kein Aufruf zu Google Fonts): keine Daten an Dritte, und später offline-tauglich.
- Vite-`base` ist `/sailingbuddy/`, damit Pfade auf GitHub Pages stimmen.

## Verhalten

### Design-Tokens
- Alle Farben aus der Tabelle in `docs/branding.md` (Sea, Sea soft, Sail, Sail soft, Background, Surface, Ink, Correct, Try again), je mit Hell- und Dunkel-Wert, als CSS-Variablen.
- Schrift Nunito für Titel und Text, Grundgrösse mindestens 16px.
- Die Token-Liste ist zugleich die Datenquelle für die Farbpalette im Showcase (eine Quelle, keine Doppelpflege).

### Bausteine (wiederverwendbar)
- **Wortmarke:** «Sailingbuddy» in Nunito, ein Wort, gemischte Schreibweise.
- **Button:** Varianten primär (Sea) und sekundär; keine fixen Breiten, Text darf umbrechen; gut sichtbarer Fokus-Zustand.
- **Karte:** Fläche (Surface) mit Inhalt.
- **Chip:** kleines Label auf Sea soft.
- **Feedback:** Variante «richtig» (Correct) und «nochmals versuchen» (Try again). Farbe ist nie das einzige Signal: jede Variante hat zusätzlich ein Symbol und einen Text. Kein Rot.
- **Hell/Dunkel-Schalter:** zeigt den aktuellen Modus und wechselt ihn.

### Showcase-Seite (Startadresse)
Reihenfolge von oben nach unten:
1. Wortmarke und Hell/Dunkel-Schalter.
2. Farbpalette: jede Farbe als Feld mit Name und Hex-Code des aktuellen Modus.
3. Typografie: Titelstufen und Fliesstext, dazu ein langes Kompositum (z.B. «Schifffahrtsprüfungsvorbereitung»), das in einer schmalen Spalte sauber umbricht.
4. UI-Beispiele: primärer und sekundärer Button, eine Karte mit Chip, beide Feedback-Stile.

Keine Prüfungsinhalte auf der Seite (keine Regeln, Signale, Lichter). Beispieltexte sind neutral.

### Hell/Dunkel
- Erster Besuch ohne gespeicherte Wahl: Modus folgt `prefers-color-scheme`.
- Schalter: wechselt sofort, speichert die Wahl im Gerätespeicher-Modul.
- Nach Neuladen: gespeicherte Wahl gilt, auch wenn das System anders eingestellt ist.
- Kein Aufblitzen des falschen Modus beim Laden.
- Ist der Speicher nicht verfügbar (z.B. privater Modus), funktioniert der Schalter für die Sitzung und die App stürzt nicht ab.

### Layout
- Bei 375px Breite: kein seitliches Scrollen, alles lesbar.
- Auf breiten Bildschirmen: Inhalt in einer lesbaren, zentrierten Spalte.

### Favicon
- Ein Prompt für das Segelboot-Symbol wird mit dem `image-prompt`-Skill geschrieben (nach `docs/branding.md`: ein Segel, ein Rumpf, eine Wellenlinie).
- Die App bindet das Favicon ein, sobald die Bilddatei geliefert ist. Bis dahin ist die Einbindung vorbereitet (manueller Schritt in der Übergabe).

### CI und Deploy
- Workflow bei jedem PR: Installieren, Lint, Typprüfung, Unit-Tests, Build, E2E-Tests.
- Workflow bei Push auf `main`: Build und Veröffentlichung auf GitHub Pages.
- Manuelle Schritte (User): GitHub Pages auf «GitHub Actions» als Quelle stellen; Branch-Schutz für `main` mit den PR-Checks als Pflicht einrichten.

## Tests

Automatisch:
- Unit: Gerätespeicher-Modul (lesen, schreiben, Fallback ohne Speicher); Auflösung des Modus (gespeicherte Wahl vor System); Bausteine rendern ihre Varianten mit Text und Symbol (Feedback nicht nur über Farbe).
- Unit: Farbpalette im Showcase listet genau die Tokens aus der Token-Liste.
- E2E: Startseite lädt mit Wortmarke, allen Farben und UI-Beispielen; Schalter wechselt den Modus und die Wahl übersteht ein Neuladen; bei 375px kein seitliches Scrollen.

Manuell (Übergabe): Optik in Hell und Dunkel, Umbruch des Kompositums, Favicon im Tab, Live-Seite auf GitHub Pages nach dem Merge, roter Check blockiert den Merge.

## Offene Fragen

Keine.
