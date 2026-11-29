# Bei Stavros: Beispielwebsite

Statische Seite ohne Build-Schritt und ohne externe Abhängigkeiten. Beispielentwurf, keine offizielle Seite des Restaurants.

## Dateien
- `index.html`: Startseite (Start, 3 Karten, Feiern, Öffnungszeiten, Bewertung, Anfahrt)
- `speisekarte.html`, `galerie.html`, `impressum.html`, `datenschutz.html`: eigene Seiten
- `404.html`: eigene Fehlerseite (wird von Netlify und GitHub Pages automatisch genutzt)
- `tokens.css`: alle Werte (Farben, Schriften, Abstände, Ecken, Schatten). Neue Website = nur diese Datei anpassen
- `style.css`: Aussehen der Bausteine, benutzt nur `var(--…)`, keine `#hex`-Farben
- `script.js`: Menü, Öffnungszeiten, Feier-Anfrage, Karte nach Klick, Galerie, Speisekarte (jedes Modul läuft nur auf der Seite, auf der es gebraucht wird)
- `robots.txt`, `sitemap.xml`: für Google; `DOMAIN` vor dem Livegang ersetzen
- `netlify.toml`: Netlify-Einstellungen, Sicherheits-Header, Indexsperre
- `apple-touch-icon.png`, `og-image.png`: Symbole. Liegen als Base64-Text im Projekt unter `bei-stavros/quelle/` und werden mit `base64 -d datei.base64.txt > datei.png` zurückgewandelt (og-image erst beim Livegang einbinden)
- `REGELN.md`: Design- und Inhaltsregeln samt Abnahme-Liste für jede Website
- `checkliste-inhaber.md`: offene Angaben für das Gespräch mit dem Inhaber

## Offene Stellen finden
Alle Platzhalter stehen als `[[EINTRAGEN: …]]` im Quelltext. Suchen mit: `grep -rn "\[\[EINTRAGEN" --include="*.html" --include="*.xml" --include="*.txt" .` Solange der Befehl etwas findet, geht die Seite nicht live.

## Veröffentlichen
- GitHub Pages: Repository anlegen, Dateien hochladen, unter Settings > Pages den Branch `main` und den Ordner `/ (root)` wählen.
- Netlify: Ordner per Drag and Drop hochladen oder das Repository verbinden. Kein Build-Befehl nötig.

## Fotos einbauen
Fotos als WebP (1200 x 900, max. 200 KB) in den Ordner `bilder/` legen. In `galerie.html` steht über jedem Kasten „Foto folgt" ein Kommentar mit der fertigen Vorlage. Den Kasten `<figure class="ph">` ersetzen durch:

```html
<figure class="gf"><a class="gl" href="bilder/x.webp" data-lb="0"><img src="bilder/x.webp" alt="Kurzer Text zum Bild" width="1200" height="900" loading="lazy"></a><figcaption>Titel</figcaption></figure>
```

`data-lb` ab 0 durchnummerieren. Die Bildansicht ist schon eingebaut.

## Vor dem Livegang
Siehe Abschnitt D in `checkliste-inhaber.md` und die Abnahme-Liste in `REGELN.md`.

## Hinweis zur 404-Seite
Die Links in `404.html` sind relativ (`index.html`). Das passt, solange alle Seiten im Hauptordner liegen. Bei GitHub Pages als Projektseite (`…github.io/Bei-Stavros.de/`) funktioniert 404.html nur im Hauptordner; mit eigener Domain gibt es das Problem nicht.
