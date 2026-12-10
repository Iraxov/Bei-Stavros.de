# Bei Stavros: Website für bei-stavros.de

Statische Seite ohne Build-Schritt und ohne externe Abhängigkeiten. Ersetzt die alte Seite unter bei-stavros.de. Bis zum Livegang ist sie ein Entwurf (noindex, Hinweis im Footer).

## Dateien
- `index.html`: Startseite (Start, 3 Karten, Feiern, Öffnungszeiten, Bewertung, Anfahrt)
- `speisekarte.html`, `galerie.html`, `impressum.html`, `datenschutz.html`: eigene Seiten
- `404.html`: eigene Fehlerseite
- `tokens.css`: alle Werte (Farben, Schriften, Abstände, Ecken, Schatten). Neue Website = nur diese Datei anpassen
- `style.css`: Aussehen der Bausteine, benutzt nur `var(--…)`, keine `#hex`-Farben
- `script.js`: Menü, Öffnungszeiten, Feier-Anfrage, Karte nach Klick (Einwilligung gilt 6 Monate, Widerruf auf der Datenschutzseite), aktuelle Seite im Menü, Galerie, Speisekarte
- `noscript.css`: nur für Besucher ohne JavaScript, klappt alle Kategorien der Speisekarte auf
- `favicon.svg`, `apple-touch-icon.png`, `og-image.png`: Symbole und Vorschaubild
- `robots.txt`, `sitemap.xml`: für Google, Domain ist eingetragen
- `netlify.toml`: Sicherheits-Header, Indexsperre, Sperre für interne Dateien, Weiterleitungen der alten Adressen
- `REGELN.md`: Design- und Inhaltsregeln samt Abnahme-Liste
- `checkliste-inhaber.md`: offene Angaben und Schritte zum Livegang

## Offene Stellen finden
Alle Platzhalter stehen als `[[EINTRAGEN: …]]` im Quelltext. Suchen mit: `grep -rn "\[\[EINTRAGEN" --include="*.html" --include="*.xml" --include="*.txt" --include="*.toml" .` Solange der Befehl etwas findet, geht die Seite nicht live.

## Veröffentlichen
Hoster ist Netlify: Repository verbinden. Netlify führt vor jedem Deploy `npm test` aus (steht in `netlify.toml`). Schlägt ein Test fehl, wird nichts veröffentlicht und die bisherige Version bleibt online. Tests und Livegang-Prüfung: siehe `TESTS.md`. GitHub Pages nicht verwenden: Dort wirkt `netlify.toml` nicht (keine Header, keine Weiterleitungen, interne Dateien abrufbar), und der Datenschutztext nennt Netlify.

## Domain
1. In Netlify `bei-stavros.de` als Hauptdomain eintragen, `www.bei-stavros.de` dazu.
2. Beim Domain-Anbieter nur die Einträge ändern, die Netlify für die Webseite nennt. E-Mail-Einträge (MX, TXT) nicht anfassen.
3. HTTPS-Zertifikat in Netlify prüfen.

## Fotos einbauen
Fotos als WebP (1200 x 900, max. 200 KB) in den Ordner `bilder/` legen. In `galerie.html` steht über jedem Kasten „Foto folgt" ein Kommentar mit der fertigen Vorlage. Den Kasten `<figure class="ph">` ersetzen durch:

```html
<figure class="gf"><a class="gl" href="bilder/x.webp" data-lb="0"><img src="bilder/x.webp" alt="Kurzer Text zum Bild" width="1200" height="900" loading="lazy"></a><figcaption>Titel</figcaption></figure>
```

`data-lb` ab 0 durchnummerieren. Die Bildansicht ist schon eingebaut.

## Vor dem Livegang
Siehe Abschnitt D in `checkliste-inhaber.md` und die Abnahme-Liste in `REGELN.md`.

## Hinweis zur 404-Seite
Die Links in `404.html` sind absolut (`/style.css`, `/index.html`), damit die Seite auch bei falschen Adressen in Unterordnern gestaltet bleibt. Das passt bei eigener Domain und bei Netlify.
