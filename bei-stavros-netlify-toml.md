# Netlify: Die Seite ist fertig, es ist kein Build-Befehl nötig.
[build]
  publish = "."

# Sicherheits-Header für alle Seiten
[[headers]]
  for = "/*"
  [headers.values]
    X-Content-Type-Options = "nosniff"
    X-Frame-Options = "DENY"
    Referrer-Policy = "strict-origin-when-cross-origin"
    Permissions-Policy = "camera=(), microphone=(), geolocation=(), payment=(), usb=()"
    Content-Security-Policy = "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-src https://www.google.com https://maps.google.com; form-action 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'"

# Bilder: 30 Tage zwischenspeichern
[[headers]]
  for = "/bilder/*"
  [headers.values]
    Cache-Control = "public, max-age=2592000"

# [[EINTRAGEN: beim Livegang den folgenden Block (Indexsperre) komplett löschen]]
[[headers]]
  for = "/*"
  [headers.values]
    X-Robots-Tag = "noindex, nofollow"

# Interne Dateien sind unter der Domain nicht abrufbar
[[redirects]]
  from = "/README.md"
  to = "/404.html"
  status = 404
  force = true

[[redirects]]
  from = "/REGELN.md"
  to = "/404.html"
  status = 404
  force = true

[[redirects]]
  from = "/checkliste-inhaber.md"
  to = "/404.html"
  status = 404
  force = true

[[redirects]]
  from = "/apple-touch-icon.png.base64.txt"
  to = "/404.html"
  status = 404
  force = true

[[redirects]]
  from = "/og-image.png.base64.txt"
  to = "/404.html"
  status = 404
  force = true

# Adressen der alten Seite bei-stavros.de auf die neuen Seiten leiten
[[redirects]]
  from = "/aktuelles/*"
  to = "/"
  status = 301

[[redirects]]
  from = "/unser-haus/*"
  to = "/"
  status = 301

[[redirects]]
  from = "/stammtisch/*"
  to = "/"
  status = 301

[[redirects]]
  from = "/biergarten/*"
  to = "/"
  status = 301

[[redirects]]
  from = "/oeffnungszeiten/*"
  to = "/#zeiten"
  status = 301

[[redirects]]
  from = "/kontakt/*"
  to = "/#anfahrt"
  status = 301

[[redirects]]
  from = "/anfahrt/*"
  to = "/#anfahrt"
  status = 301

[[redirects]]
  from = "/speisekarte/index.html"
  to = "/speisekarte.html"
  status = 301

[[redirects]]
  from = "/karte.html"
  to = "/speisekarte.html"
  status = 301

[[redirects]]
  from = "/downloads/*"
  to = "/speisekarte.html"
  status = 301

[[redirects]]
  from = "/impressum/index.html"
  to = "/impressum.html"
  status = 301

[[redirects]]
  from = "/datenschutz/index.html"
  to = "/datenschutz.html"
  status = 301

# Unbekannte Adressen: Netlify zeigt automatisch die Datei 404.html (keine Weiterleitung nötig).
# Bei GitHub Pages greift 404.html im Hauptordner ebenfalls automatisch.
