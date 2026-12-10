# Automatische Tests

Die Seite geht nur live, wenn alle Tests fehlerfrei sind. Netlify führt vor jedem Deploy `npm test` aus (`[build] command` in `netlify.toml`). Schlägt ein Test fehl, bricht der Deploy ab und die alte Fassung bleibt online.

## Einmalig einrichten
Node.js ab Version 22 installieren, dann im Website-Ordner:

```
npm ci
```

Für die Browser-Tests muss Google Chrome installiert sein (wird automatisch gefunden, sonst Pfad in `CHROME_PATH` angeben). Es wird kein Browser heruntergeladen.

## Befehle

| Befehl | Was wird geprüft | Dauer |
|---|---|---|
| `npm test` | HTML gültig, Links und Anker, Kopfbereich (Titel, Beschreibung, canonical, og:…), sitemap.xml, robots.txt, Strukturdaten, Regeln aus `REGELN.md` (Farben, Größen, Bilder, fremde Server), `netlify.toml` (Sicherheits-Header, Sperre interner Dateien), CSP-taugliches HTML, `script.js` | ca. 3 s, ohne Browser |
| `npm run test:browser` | In Chrome: keine Fehler in der Konsole, keine Anfragen an fremde Server vor der Einwilligung, kein waagerechtes Scrollen bei 320 · 360 · 390 · 768 · 1024 · 1280 · 1440 px, Menü (auch Escape), Tippflächen ≥ 44 px, Suche der Speisekarte, Seite ohne JavaScript, 404-Seite, Karte erst nach Klick | ca. 2 Min. |
| `npm run test:lighthouse` | Lighthouse am Handy für Startseite und Speisekarte: Leistung, Barrierefreiheit, Best Practices, SEO je ≥ 90. Berichte in `lighthouse-reports/` | ca. 3 Min. |
| `npm run check:live` | Livegang-Prüfung: keine `[[EINTRAGEN`, kein `noindex`, kein `X-Robots-Tag`, kein „Entwurf“ / „Foto folgt“, Koordinaten im JSON-LD. **Im Entwurf absichtlich rot.** | ca. 1 s |
| `npm run test:all` | `npm test`, Browser-Tests und Lighthouse nacheinander | |

## Livegang
1. `npm run check:live` abarbeiten, bis „Bereit für den Livegang“ erscheint.
2. `npm run test:lighthouse -- --live` (prüft SEO dann ohne Ausnahme für `noindex`).
3. Alle anderen Befehle müssen ebenfalls grün sein.

## GitHub
`.github/workflows/tests.yml` führt bei jedem Push und Pull Request die statischen Tests, die Browser-Tests mit Lighthouse und (nur zur Info) die Livegang-Prüfung aus.

## Hinweise
- Tippflächen-Test nur als Hinweis statt als Fehler: `TAP_STRICT=0 npm run test:browser`.
- Lighthouse-Läufe: Standard ist der beste von 3 Läufen (`LH_RUNS`), Seiten über `LH_PAGES=index.html,galerie.html`.
- Die Tests liegen in `tests/`, die Prüfregeln für html-validate in `tests/static/htmlvalidate.config.mjs`.
