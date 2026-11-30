# Advent im Wichteldorf

Browser-Adventskalender im Top-Down-Stil (Zelda: A Link to the Past). Frontend ohne Build-Step; Accounts und Fortschritt laufen über Vercel-Serverless-Functions (`api/`) und eine Postgres-Datenbank (Neon).

## Starten (lokal)

Da `api/*.js` serverseitig läuft, reicht ein einfacher statischer Server nicht mehr — Login/Fortschritt funktionieren nur über die Vercel CLI:

```bash
npm install
npx vercel link       # einmalig: Projekt mit Vercel verknüpfen
npx vercel env pull   # holt DATABASE_URL, SESSION_SECRET, ADMIN_USERNAMES in .env.local
npx vercel dev
```

Dann die ausgegebene URL (meist `http://localhost:3000`) öffnen.

## Accounts & Admin

- Login läuft nur über Benutzername + Geburtsdatum (kein Passwort). Ein neuer Benutzername legt beim ersten Login automatisch ein Konto an; Fortschritt wird pro Konto in der Datenbank gespeichert (nicht mehr in `localStorage`).
- `ADMIN_USERNAMES` (Env-Var, kommagetrennt, z. B. `kevin`) legt fest, welche Konten die Test-Parameter unten benutzen dürfen. Bei allen anderen Konten werden sie ignoriert.
- `SESSION_SECRET`: beliebiger zufälliger String, signiert das Login-Cookie. In Vercel als Env-Var setzen.

## Testen (nur Admin-Konten)

| URL-Parameter | Wirkung |
|---|---|
| `?cheat` | alle Häuser und das Geschenk offen |
| `?date=2026-12-05` | simuliert ein Datum (Haus N öffnet ab 1.–N. Dezember) |
| `?solveall` | markiert alle 23 Rätsel als gelöst (zum Testen des Finales) |

## Inhalte ändern

- `src/content.js`: NPCs, Geschichten, Rätsel, Easter Eggs. Echte Rätsel kommen in das Objekt `REAL` (Schlüssel = Tag).
- `src/config.js`: Lösungswort (`SOLUTION_WORDS`, zusammen genau 23 Buchstaben) und `LETTER_ORDER` (feste Durchmischung: Haus n gibt nicht Buchstabe n, sondern muss am 24. Türchen neu geordnet werden).
- Quiz-Typen in `src/quizzes/`: `choice` (Optionen als Text oder `{text, reply}`, `lockOnWrong` sperrt das Haus bis morgen), `text`, `textThenChoice` (n Versuche, dann Auswahl), `estimate` (Zahl ± Toleranz, sagt zu hoch/zu niedrig), `sudoku`, `chess` (Matt in N Zügen, `moves` + `board`, Engine in `chessEngine.js`), `code`.
- Optionale Felder pro Haus in `REAL`: `npcName`, `story`, `win`, `skin` (Hautton), `decor` (z. B. `cartons`), `openUrl` (öffnet nach dem Win-Dialog einen Tab).
- Bereits gelöste Häuser lassen sich erneut spielen, ohne Auswirkung auf Fortschritt oder Sperren.
- Neuer Quiz-Typ (Kreuzworträtsel o. Ä.): Modul in `src/quizzes/` mit `async (ui, house) => boolean` schreiben und in `src/quizzes/index.js` eintragen.
- `api/`: Login (`login.js`), Logout (`logout.js`), Session-Check (`me.js`), Fortschritt (`progress.js`), gemeinsame Helfer (`_db.js`, `_auth.js`).

## Checkliste vor dem Start

**Technik**
- [X] Alle Änderungen committen, pushen und nach `main` mergen (Vercel deployt von dort).
- [X] In Vercel gesetzt: `DATABASE_URL`, `SESSION_SECRET` (langer Zufallsstring) und `ADMIN_USERNAMES`.
- [X] **Admin-Konto selbst zuerst anlegen**: Es gibt kein Passwort, die Admin-Rechte hängen nur am Benutzernamen aus `ADMIN_USERNAMES`. Wer sich zuerst mit diesem Namen anmeldet, legt das Geburtsdatum fest. Also einmal selbst einloggen, bevor der Link verschickt wird (ein Geburtsdatum wählen, das niemand errät).
- [X] Das Produktions-Deployment öffnen, nicht nur `vercel dev`.

**Kompletter Testlauf mit einem frischen Nicht-Admin-Konto** (so sieht Joshua das Spiel)
- [X] Anmelden: Intro erscheint nur beim ersten Login, Abmelden und erneutes Anmelden zeigt es nicht mehr.
- [X] Fortschritt bleibt nach Neuladen und auf einem zweiten Gerät erhalten.
- [X] Vor dem 1. Dezember sind alle Türen zu (Hinweis „Der Advent hat noch nicht begonnen!"). Ab dem 1. Dezember öffnet sich Türchen n am n. Dezember und bleibt danach offen, auch nach dem 24. und im neuen Jahr.
- [X] `?cheat`, `?date=`, `?solveall` haben bei einem Nicht-Admin-Konto keine Wirkung.
- [X] Ein Haus lösen: Gewinn-Text, Buchstabe, Zähler im HUD. Haus erneut betreten: kein Einfluss auf Fortschritt.
- [X] Falsche Antwort bei einem Rätsel mit `lockOnWrong`: Haus ist bis morgen gesperrt, auch nach Neuladen.
- [X] Mit einem Admin-Konto `?solveall`: Lösungswort eingeben, 24. Türchen öffnen, dann Finale, Werbe-Popup und Abspann bis „Thanks for playing." durchlaufen (Ton einmal anhören).
- [X] In einem zweiten Browser/Handy testen (Tastatursteuerung, Bildschirmgröße).

**Inhalt**
- [X] Persönliche Zeilen in den Häusern 8, 9, 12, 13, 15 und 22 sind Entwürfe: durch eigene Texte ersetzen.
- [X] Haus 11: akzeptierte Antwort (Strohhalm/Strohhalme) bestätigen.
- [X] Easter Eggs sind aus: `ENABLED_EGGS` in `src/content.js` nach und nach füllen (`grave`, `snowman`, `bush`, `angler`, `koyer`, `manhole`).

**Bekannte Grenzen**
- Datum und Hinweiszähler laufen über die Geräteuhr bzw. `localStorage`: wer die Uhr ändert, umgeht die Sperren.
- Die Hinweise zählen pro Gerät, nicht pro Konto.
- Beim erneuten Betreten des 24. Türchens gibt es keine Animation, nur „Die Tür steht offen".
