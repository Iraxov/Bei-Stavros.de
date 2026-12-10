# Bei Stavros: Checkliste für das Gespräch mit dem Inhaber

Offen sind Angaben vom Inhaber und die Schritte beim Livegang. Jede offene Stelle ist im Quelltext als `[[EINTRAGEN: …]]` markiert. Alle auf einmal findet man mit: `grep -rn "\[\[EINTRAGEN" --include="*.html" --include="*.xml" --include="*.txt" --include="*.toml" .`

## A. Pflichtangaben (ohne diese darf die Seite nicht live gehen)
- [ ] Vollständiger Name des Inhabers (impressum.html und datenschutz.html, gelb markiert)
- [ ] Rechtsform und Firmenname, falls abweichend (z. B. GmbH, dann auch Vertretungsberechtigter und Handelsregister)
- [ ] USt-IdNr.: vorhanden? Wenn nein, Abschnitt „Umsatzsteuer-ID" im Impressum löschen
- [ ] Streitschlichtung: Soll der Satz lauten „Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen."? Inhaber entscheidet.
- [ ] Beide Telefonnummern veröffentlichen (Festnetz und Mobil 0173 / 2 13 32 56)? E-Mail-Adresse stavros-stamatis@t-online.de korrekt?
- [ ] Darf die Seite überhaupt veröffentlicht werden? Texte und Speisekarte stammen von der alten Seite. Schriftliche Zustimmung einholen (Mail reicht).

## B. Inhalte bestätigen lassen (stehen so auf der Seite)
- [ ] Ruhetag Montag (Zeiten-Liste, gelb markiert mit „EINTRAGEN")
- [ ] Öffnungszeiten: Di bis Sa 17:00 bis 23:00, So 11:30 bis 23:00, Feiertage wie Sonntag
- [ ] Sonntags-Mittagstisch 11:30 bis 14:30 Uhr für 20,00 € pro Person
- [ ] Sonderangebot Chefkoch Christos, 21,00 € pro Person ab 2 Personen
- [ ] Alle Preise der Speisekarte (151 Einträge, jetzt in 8 Gruppen) gegen die aktuelle gedruckte Karte prüfen. Nummern und Preise müssen identisch sein.
- [ ] Wein (Nr. 136 bis 139 und 142 bis 146): Zusatzstoff 6 (Sulfite) stimmt?
- [ ] Beilagen: „Zu den Gerichten reichen wir, wenn nicht anders angegeben, wahlweise Reis, Pommes, Kartoffelgratin oder Ofenkartoffeln, dazu Salat und Tzatziki“ stimmt für alle Gerichte? Gilt das auch für Nr. 21 (Gyros-Teller)?
- [ ] Zusatzstoff-Legende und Allergen-Hinweis („Informationen zu Allergenen erhalten Sie bei unserem Personal") stimmen mit dem Aushang im Lokal überein
- [ ] „Platz für bis zu 60 Personen" (kommt mehrfach vor)
- [ ] Kostenlose Parkplätze vor und hinter dem Restaurant
- [ ] Buslinien 94 und 201: Haltestelle in der Nähe (Text wurde bewusst abgeschwächt, ggf. Haltestellenname ergänzen)
- [ ] Stammtisch: Fans von Arminia Bielefeld, SC Paderborn, Schalke 04, Borussia Dortmund; Skat; Kickerraum
- [ ] Biergarten vorhanden und in welchen Monaten geöffnet
- [ ] Feiern auch außerhalb der Öffnungszeiten möglich (Taufe, Kommunion, Konfirmation)
- [ ] Anlässe in der Feier-Auswahl: Sollen alle 17 bleiben? Trauerfeier bewusst dabei?
- [ ] Bestellung zum Mitnehmen nur per Telefon? Reservierung nur per Telefon?

## C. Material und Zugänge vom Inhaber
- [ ] Eigene Fotos: Gastraum, Theke, Biergarten, Räume für Feiern, Kickerraum, Küche (WebP, 1200 x 900, max. 200 KB; Alt-Text pro Foto kurz beschreiben). Dazu ein Foto fürs Startseiten-Hero und je eins pro Karte. Nur eigene Fotos oder mit schriftlicher Erlaubnis.
- [ ] Domain bei-stavros.de: Wo liegt sie, wer hat den Zugang, wer zahlt? Gibt es Postfächer an dieser Domain?
- [ ] Alter Vertrag für die bisherige Seite: Kündigen erst nach dem Umzug, und Domain und Postfächer dabei nicht mitkündigen
- [ ] Netlify-Konto auf den Namen des Inhabers anlegen (er ist dann Vertragspartner für den Auftragsverarbeitungsvertrag)

## D. Beim Livegang selbst erledigen
- [ ] `npm run check:live` ausführen: Erst wenn dieser Befehl fehlerfrei durchläuft, darf die Domain umgestellt werden (zusätzlich `npm test`, `npm run test:browser`, `npm run test:lighthouse -- --live`)
- [ ] Suchbefehl von oben ausführen und jede Fundstelle erledigen
- [ ] In den 5 Seiten `noindex,nofollow` auf `index,follow` stellen (404.html behält `noindex`)
- [ ] In netlify.toml den Block „Indexsperre“ (zwischen ANFANG und ENDE, `X-Robots-Tag`) löschen
- [ ] Im JSON-LD (index.html) Breiten- und Längengrad eintragen
- [ ] Footer-Zeile „Beispielentwurf einer neuen Website, keine offizielle Seite." in allen 6 HTML-Dateien entfernen
- [ ] Gelbe Hinweise „Entwurf: …" im Impressum und Datenschutz entfernen
- [ ] Stand-Datum im Datenschutz prüfen
- [ ] Galerie: „Foto folgt"-Kästen durch echte Fotos ersetzen
- [ ] Alte Adressen vollständig? In der alten Seite jeden Menüpunkt anklicken und mit der Liste in netlify.toml vergleichen (auch karte.html: Ziel ist die Speisekarte)
- [ ] Repository auf GitHub auf privat stellen und GitHub Pages abschalten

## E. Nach dem Umzug testen
- [ ] https://bei-stavros.de und https://www.bei-stavros.de öffnen sich mit Schloss-Symbol
- [ ] Alte Adresse aufrufen, z. B. /oeffnungszeiten/index.html: Weiterleitung klappt
- [ ] /README.md aufrufen: Fehlerseite erscheint
- [ ] Falsche Adresse aufrufen: 404-Seite erscheint
- [ ] „Jetzt bei Google bewerten" antippen: Das Bewertungsfenster von BEI STAVROS öffnet sich
- [ ] /speisekarte/ aufrufen: Die Seite sieht normal gestaltet aus
- [ ] /speisekarte.html aufrufen: Verschwindet „.html" aus der Adresse, dann canonical, og:url und sitemap.xml anpassen (Netlify-Einstellung „Pretty URLs")
- [ ] Karte laden. script.js lädt sie mit `strict-origin-when-cross-origin`. Bleibt sie leer: Browser-Konsole prüfen (CSP `frame-src` in netlify.toml)
- [ ] E-Mail an den Inhaber testen (auch Postfächer an der Domain)
- [ ] Link in WhatsApp teilen: Vorschaubild erscheint
- [ ] Seiten am Handy ansehen und Lighthouse laufen lassen
- [ ] Sitemap in der Google Search Console einreichen
- [ ] Impressum und Datenschutz vom Inhaber oder einem Generator gegenlesen lassen. Das ist keine Rechtsberatung.

## F. Was sich später ändert
- Kommen Analytics, YouTube, Instagram oder ein Reservierungstool dazu, braucht die Seite einen Cookie-Banner und eine neue Datenschutzerklärung.
- Jede Preisänderung gleichzeitig auf der Seite und im Lokal ändern.
