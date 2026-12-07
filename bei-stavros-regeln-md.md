# Website-Regelwerk (verbindlich für alle Webprojekte)

Quelle: Website-Check "Bei Stavros" vom 27.11.2026, ergänzt nach Stufe 3 (07.12.2026). Gilt für jede neue Website und wird bei jedem Auftrag automatisch angewendet. Fällt ein Fehler auf, wird er behoben und hier als Regel ergänzt. Kein Vorlagen-System: Das Muster wird kopiert, `tokens.css` angepasst, fertig.

Dies ist die einzige Fassung der Regeln. `REGELN.md` im Website-Ordner und `website-regeln.md` im Projekt sind derselbe Text. Änderungen immer in beiden gleich eintragen.

## A · Farben
- Höchstens 6 Farben: Hauptfarbe, Akzent, Aktionsfarbe (nur für "Anrufen/Bestellen"), Text, Hintergrund, Linie. Dazu je eine helle und dunkle Abstufung.
- Farben nur über Variablen (`var(--haupt)`), nie als `#hex` oder `rgba(...)` in `style.css`. Alle Werte stehen in `tokens.css`. Durchsichtige Farben heißen Farbe + Prozent (`--weiss-a35`).
- Prüfen: `grep -nE "#[0-9a-fA-F]{3,6}|rgba?\(" style.css` darf nichts finden.
- Kontrast Text/Hintergrund mindestens 4,5 : 1.

## B · Schrift
- Höchstens 2 Schriftfamilien (Überschrift + Text), lokal oder Systemschrift. Nie Google Fonts laden.
- Feste Größenstufen, große Stufen mit `clamp()`. Fließtext mindestens 16 px, Zeilen höchstens ca. 70 Zeichen.

## C · Abstände, Ecken, Schatten
- Abstände (`padding`, `margin`, `gap`) nur aus dem Raster: 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 px (`--a1` bis `--a8`). Größer: Vielfache davon (`calc(var(--a8) + var(--a4))`).
- Den Seitenrand setzt nur der Container `.wrap`. Andere Bausteine setzen nur `padding-block`, nie `padding` mit 0 links/rechts.
- Zwei Eckenradien (`--r-klein`, `--r-gross`), zwei Schatten (`--schatten-flach`, `--schatten-hoch`).

## D · Aufbau und Bildschirmgrößen
- Erst fürs Handy bauen. Umbruchpunkte nur diese: 600 · 900 · 1200 px (`min-width`). Handy-Sonderfälle unter 600 px mit `max-width:599px`. Feine Anpassungen dazwischen mit `clamp()`, nicht mit weiteren Umbruchpunkten.
- Jede Seite ansehen bei 320 · 360 · 390 · 768 · 1024 · 1280 · 1440 px.
- Kopfzeile: höchstens 5 Menüpunkte, Logo bricht nie um, Telefon als Knopf (nicht als Text).
- Alles Antippbare mindestens 44 × 44 px.
- Telefonnummern immer mit `class="tel"` (kein Umbruch mitten in der Nummer).

## E · Bausteine
Kopfzeile · Hero · Fakten-Leiste (3–4 Kurzinfos) · Karten (Bild, Titel, 1–2 Sätze) · Angebot · Öffnungszeiten (heutiger Tag markiert) · Kontakt + Karte (per Klick) · Galerie · Handy-Leiste unten (genau 3 Aktionen) · Fußzeile. Varianten über Zusatzklassen, nie als Kopie mit kleinen Änderungen.

## F · Inhalte und Texte
- Jede Information hat genau einen Platz. Nicht dreimal dasselbe erzählen (Beispiele: Mittagstisch steht nur im Angebot, der Beilagen-Hinweis steht nur einmal oben in der Speisekarte).
- Überschrift höchstens 8 Wörter, Kartentext höchstens 2 Sätze. Sie-Form, keine Fachwörter.
- Platzhalter nur im Format `[[EINTRAGEN: …]]`.
- Vor dem Livegang: `grep -rn "\[\[EINTRAGEN" --include="*.html" --include="*.xml" --include="*.txt" .` Findet er etwas, geht die Seite nicht live.

## G · Bilder
- WebP, Hero höchstens 200 KB, andere höchstens 120 KB. Immer `width`, `height`, `alt`.
- Erstes Bild sofort laden, alle weiteren mit `loading="lazy"`.
- Gleicher Bildstil (Licht, Ausschnitt, 4:3 oder 3:2). Nur Bilder mit Nutzungsrecht; Personen nur mit Einwilligung. Keine Bilder aus Google Maps übernehmen.

## H · Recht und Datenschutz
- Impressum und Datenschutz vollständig und von jeder Seite mit einem Klick erreichbar.
- Keine fremden Dienste ohne Klick (Google Maps erst nach Zustimmung). Keine Schriften oder Skripte von fremden Servern.
- Hosting-Anbieter in der Datenschutzerklärung nennen. Bei GitHub Pages (USA) die Datenübermittlung benennen, besser Hosting in der EU.
- Restaurants: Hinweis auf Allergene und Zusatzstoffe auf der Speisekarte.

## I · Google und Teilen
- Je Seite eigener `<title>` (höchstens 60 Zeichen) und `description` (höchstens 155 Zeichen) und `canonical`.
- `og:image` (1200 × 630 px), `og:url`, `og:title`, `og:description`.
- Strukturdaten (Restaurant/LocalBusiness) mit `url`, `image`, `menu`, `priceRange`, `geo`, `acceptsReservations: true` (Wahrheitswert, nicht Text).
- `robots.txt`, `sitemap.xml`, eigene `404.html`. Name, Adresse, Telefon exakt wie im Google-Unternehmensprofil.
- Entwurf: `noindex` auf allen Seiten, beim Livegang entfernen.

## J · Tempo-Grenzen
| Was | Grenze |
|---|---|
| HTML je Seite | ≤ 60 KB |
| CSS gesamt | ≤ 40 KB |
| JavaScript gesamt | ≤ 30 KB, Seite funktioniert auch ohne |
| Startseite inkl. Bilder | ≤ 1 MB |
| Lighthouse (Handy) | Leistung, Barrierefreiheit, SEO, Best Practices je ≥ 90 |

## Ablauf für jede neue Website
1. Muster kopieren, `tokens.css` anpassen (6 Farben, Kontrast prüfen).
2. Alles Unbekannte als `[[EINTRAGEN: …]]` markieren.
3. Fotos einsetzen, auf WebP verkleinern.
4. Bei allen 7 Breiten ansehen, Lighthouse laufen lassen.
5. Abnahme-Liste abhaken, Angaben vom Inhaber bestätigen lassen.
6. Domain, `noindex` raus, Google-Unternehmensprofil verlinken.

## Abnahme-Liste vor jedem Livegang

**Inhalt**
- [ ] Kein `[[EINTRAGEN`, kein "bitte bestätigen", kein "Foto folgt", kein "Entwurf" mehr auf der Seite
- [ ] Impressum vollständig (Inhaber, Anschrift, Kontakt, ggf. USt-IdNr.)
- [ ] Datenschutz vollständig (Verantwortlicher, Hosting, Karte/Dienste)
- [ ] Öffnungszeiten, Telefon, Preise vom Inhaber bestätigt
- [ ] Allergen-/Zusatzstoffe-Hinweis vorhanden (Gastronomie)

**Darstellung**
- [ ] Bei 320 · 360 · 390 · 768 · 1024 · 1280 · 1440 px angesehen: nichts klebt am Rand, nichts bricht falsch um
- [ ] Logo in einer Zeile, Menü höchstens 5 Punkte
- [ ] Alle Farben aus `tokens.css`, keine losen Farbwerte (weder `#hex` noch `rgba`)
- [ ] Alle Bilder mit `alt`, `width`, `height`, WebP
- [ ] Alle Links und Knöpfe angetippt (Anrufen, Route, E-Mail, Speisekarte)

**Technik**
- [ ] noindex entfernt, `robots.txt`, `sitemap.xml`, `404.html` vorhanden
- [ ] Eigene Domain mit HTTPS
- [ ] `og:image` gesetzt, Link in WhatsApp getestet
- [ ] Strukturdaten mit dem Google-Test geprüft
- [ ] Lighthouse am Handy: alle vier Werte ≥ 90
- [ ] Keine fremden Schriften/Skripte ohne Zustimmung
