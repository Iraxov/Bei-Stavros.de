# Bei Stavros: Checkliste für das Gespräch mit dem Inhaber

Alles Technische ist umgesetzt. Offen sind nur Angaben, die nur der Inhaber kennt. Hake sie im Gespräch ab und trage sie danach ein. Jede offene Stelle ist im Quelltext als `[[EINTRAGEN: …]]` markiert. Alle auf einmal findet man mit: `grep -rn "\[\[EINTRAGEN" --include="*.html" --include="*.xml" --include="*.txt" .`

## A. Pflichtangaben (ohne diese darf die Seite nicht live gehen)
- [ ] Vollständiger Name des Inhabers (impressum.html und datenschutz.html, gelb markiert)
- [ ] Rechtsform und Firmenname, falls abweichend (z. B. GmbH, dann auch Vertretungsberechtigter und Handelsregister)
- [ ] USt-IdNr.: vorhanden? Wenn nein, Abschnitt „Umsatzsteuer-ID" im Impressum löschen
- [ ] Streitschlichtung: Soll der Satz lauten „Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen."? Inhaber entscheidet.
- [ ] Beide Telefonnummern veröffentlichen (Festnetz und Mobil 0173 / 2 13 32 56)? E-Mail-Adresse stavros-stamatis@t-online.de korrekt?
- [ ] Hosting-Anbieter mit Firmenname und Anschrift (Datenschutz). Bei Netlify die Speicherdauer der Logfiles aus deren Datenschutzhinweisen übernehmen. Läuft die Seite auf GitHub Pages (Anbieter in den USA), muss die Datenübermittlung in die USA im Datenschutz stehen (Absatz ist vorbereitet). Mit eigener Domain besser zu einem Hoster in der EU umziehen.
- [ ] Darf die Seite überhaupt veröffentlicht werden? Texte und Speisekarte stammen von der alten Seite. Schriftliche Zustimmung einholen (Mail reicht).

## B. Inhalte bestätigen lassen (stehen so auf der Seite)
- [ ] Ruhetag Montag (Zeiten-Liste, gelb markiert mit „EINTRAGEN")
- [ ] Öffnungszeiten: Di bis Sa 17:00 bis 23:00, So 11:30 bis 23:00, Feiertage wie Sonntag
- [ ] Sonntags-Mittagstisch 11:30 bis 14:30 Uhr für 20,00 € pro Person
- [ ] Sonderangebot Chefkoch Christos, 21,00 € pro Person ab 2 Personen
- [ ] Alle Preise der Speisekarte (151 Einträge, jetzt in 8 Gruppen) gegen die aktuelle gedruckte Karte prüfen. Nummern und Preise müssen identisch sein.
- [ ] Zusatzstoff-Legende und Allergen-Hinweis („Informationen zu Allergenen erhalten Sie bei unserem Personal") stimmen mit dem Aushang im Lokal überein
- [ ] „Platz für bis zu 60 Personen" (kommt mehrfach vor)
- [ ] Kostenlose Parkplätze vor und hinter dem Restaurant
- [ ] Buslinien 94 und 201: Haltestelle in der Nähe (Text wurde bewusst abgeschwächt, ggf. Haltestellenname ergänzen)
- [ ] Stammtisch: Fans von Arminia Bielefeld, SC Paderborn, Schalke 04, Borussia Dortmund; Skat; Kickerraum
- [ ] Biergarten vorhanden und in welchen Monaten geöffnet
- [ ] Feiern auch außerhalb der Öffnungszeiten möglich (Taufe, Kommunion, Konfirmation)
- [ ] Anlässe in der Feier-Auswahl: Sollen alle 16 bleiben? Trauerfeier bewusst dabei?
- [ ] Bestellung zum Mitnehmen nur per Telefon? Reservierung nur per Telefon?

## C. Material vom Inhaber
- [ ] Eigene Fotos: Gastraum, Theke, Biergarten, Räume für Feiern, Kickerraum, Küche (WebP, 1200 x 900, max. 200 KB; Alt-Text pro Foto kurz beschreiben). Dazu ein Foto fürs Startseiten-Hero und je eins pro Karte (Küche, Biergarten/Stammtisch, Feiern). Nur eigene Fotos oder mit schriftlicher Erlaubnis.
- [ ] Link zur Google-Bewertung (Place-ID), damit „Jetzt bei Google bewerten" direkt das Bewertungsfenster öffnet
- [ ] Domain: Hat der Inhaber eine (bei-stavros.de)? Wer zahlt und verwaltet sie?

## D. Beim Livegang selbst erledigen
- [ ] `grep -rn "\[\[EINTRAGEN" --include="*.html" --include="*.xml" --include="*.txt" .` ausführen und jede Fundstelle erledigen. Findet er nichts mehr, ist der Rest unten abgehakt.
- [ ] In allen 6 HTML-Dateien (5 Seiten + 404.html) `<meta name="robots" content="noindex,nofollow">` auf `index,follow` stellen (404.html kann `noindex` behalten)
- [ ] In netlify.toml den Block `X-Robots-Tag` löschen
- [ ] In robots.txt und sitemap.xml `DOMAIN` durch die echte Domain ersetzen
- [ ] In jeder Seite `canonical` einfügen; in index.html `og:url` und `og:image` (og-image.png, 1200 x 630) einfügen; im JSON-LD `url`, `image`, `menu`, `geo` ausfüllen (Kommentare im Kopf der Dateien zeigen die genauen Zeilen)
- [ ] Footer-Zeile „Beispielentwurf einer neuen Website, keine offizielle Seite." in allen 6 Dateien entfernen
- [ ] Gelbe Hinweise „Entwurf: …" im Impressum und Datenschutz entfernen, alle `platzhalter` ersetzt
- [ ] Stand-Datum im Datenschutz („November 2026") aktualisieren
- [ ] Galerie: „Foto folgt"-Kästen durch echte Fotos ersetzen (Vorlage steht als Kommentar über jedem Kasten)
- [ ] 404.html testen (falsche Adresse aufrufen)
- [ ] Google Maps nach dem Livegang testen (Karte laden). Falls leer: Einbettungs-Link über Google Maps „Teilen > Karte einbetten" holen.
- [ ] Seiten bei 360, 390, 768, 1024, 1280 und 1440 px ansehen; Lighthouse am Handy laufen lassen
- [ ] Impressum und Datenschutz vom Inhaber oder einem Generator (z. B. eRecht24) gegenlesen lassen. Das ist keine Rechtsberatung.
- [ ] Vollständige Abnahme-Liste: siehe REGELN.md

## E. Was sich später ändert
- Kommen Analytics, YouTube, Instagram oder ein Reservierungstool dazu, braucht die Seite einen Cookie-Banner und eine neue Datenschutzerklärung.
- Jede Preisänderung gleichzeitig auf der Seite und im Lokal ändern.
