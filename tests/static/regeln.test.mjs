// 5. Regeln aus REGELN.md: Farben, Tempo-Grenzen, Bilder, Links, fremde Server, Aufbau.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { htmlFiles, rootFiles, tagsOf, read, exists, size, isLocalUrl, localTarget, lineAt, report } from '../lib/site.mjs';

const KB = 1024;
const BUDGET = { html: 60 * KB, css: 40 * KB, js: 30 * KB, home: 1024 * KB, image: 200 * KB };

/** CSS-Kommentare durch Leerzeichen ersetzen (Zeilennummern bleiben gleich). */
const stripCssComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '));

test('style.css: keine losen Farbwerte (#hex, rgb(), rgba(), hsl()) – nur var(--…) aus tokens.css (REGELN A)', () => {
  const css = stripCssComments(read('style.css'));
  const p = [];
  // Nur Werte von Deklarationen prüfen, damit ID-Selektoren wie #fade nicht als Farbe gelten.
  const declRe = /([-\w]+)\s*:\s*([^;{}]+)(?=[;}])/g;
  let m;
  while ((m = declRe.exec(css))) {
    const value = m[2];
    const hex = value.match(/#[0-9a-fA-F]{3,8}\b/g);
    const fn = value.match(/\b(?:rgba?|hsla?)\s*\(/gi);
    for (const v of [...(hex || []), ...(fn || [])]) p.push(`style.css:${lineAt(css, m.index)} ${m[1]}: ${v.trim()}… (Farbe als Variable in tokens.css anlegen)`);
  }
  assert.equal(p.length, 0, report('Lose Farbwerte in style.css', p));
});

test('Umbruchpunkte nur 600 · 900 · 1200 px (min-width) und max-width:599px (REGELN D)', () => {
  const p = [];
  for (const f of rootFiles('.css')) {
    const css = stripCssComments(read(f));
    for (const m of css.matchAll(/@media([^{]*)\{/g)) {
      for (const q of m[1].matchAll(/\(\s*(min|max)-width\s*:\s*([\d.]+)(px|em|rem)\s*\)/g)) {
        const ok = q[3] === 'px' && ((q[1] === 'min' && ['600', '900', '1200'].includes(q[2])) || (q[1] === 'max' && q[2] === '599'));
        if (!ok) p.push(`${f}:${lineAt(css, m.index)} @media${m[1].trim()}: nicht erlaubter Umbruchpunkt ${q[1]}-width:${q[2]}${q[3]}`);
      }
      for (const q of m[1].matchAll(/\(\s*width\s*[<>]=?/g)) p.push(`${f}:${lineAt(css, m.index)} Bereichs-Syntax (width < …) bitte als min-/max-width schreiben`);
    }
  }
  assert.equal(p.length, 0, report('Umbruchpunkte', p));
});

test('Tempo-Grenzen: HTML je Seite ≤ 60 KB, CSS gesamt ≤ 40 KB, JS gesamt ≤ 30 KB (REGELN J)', () => {
  const p = [];
  for (const f of htmlFiles()) if (size(f) > BUDGET.html) p.push(`${f}: ${(size(f) / KB).toFixed(1)} KB (Grenze 60 KB)`);
  const css = rootFiles('.css').reduce((s, f) => s + size(f), 0);
  if (css > BUDGET.css) p.push(`CSS gesamt (${rootFiles('.css').join(', ')}): ${(css / KB).toFixed(1)} KB (Grenze 40 KB)`);
  const js = rootFiles('.js').reduce((s, f) => s + size(f), 0);
  if (js > BUDGET.js) p.push(`JavaScript gesamt (${rootFiles('.js').join(', ')}): ${(js / KB).toFixed(1)} KB (Grenze 30 KB)`);
  assert.equal(p.length, 0, report('Tempo-Grenzen überschritten', p));
});

/** Alle lokalen Dateien, die eine Seite beim Laden braucht (CSS, JS, Bilder, Icons, url() in CSS). */
function pageResources(file) {
  const res = new Set([file]);
  for (const t of tagsOf(file)) {
    const rel = (t.attrs.rel || '').toLowerCase().split(/\s+/);
    const urls = [];
    if (t.name === 'link' && rel.some((r) => ['stylesheet', 'icon', 'preload', 'modulepreload'].includes(r))) urls.push(t.attrs.href);
    if (['script', 'img', 'source', 'video', 'audio', 'iframe'].includes(t.name)) urls.push(t.attrs.src);
    for (const s of [t.attrs.srcset].filter(Boolean)) urls.push(...s.split(',').map((x) => x.trim().split(/\s+/)[0]));
    for (const u of urls) if (u && isLocalUrl(u)) res.add(localTarget(file, u));
  }
  for (const css of [...res].filter((f) => f.endsWith('.css') && exists(f))) {
    for (const m of read(css).matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) {
      if (isLocalUrl(m[1]) && !m[1].startsWith('#')) res.add(localTarget(css, m[1]));
    }
  }
  return [...res];
}

test('Startseite inkl. Bilder, CSS und JS ≤ 1 MB (REGELN J)', () => {
  const files = pageResources('index.html');
  const missing = files.filter((f) => !exists(f));
  assert.deepEqual(missing, [], 'Startseite verweist auf fehlende Dateien: ' + missing.join(', '));
  const total = files.reduce((s, f) => s + size(f), 0);
  assert.ok(total <= BUDGET.home, `Startseite wiegt ${(total / KB).toFixed(1)} KB (Grenze 1024 KB): ${files.map((f) => `${f} ${(size(f) / KB).toFixed(1)} KB`).join(', ')}`);
});

for (const file of htmlFiles()) {
  test(`Bilder mit width, height, alt; WebP; lazy ab dem zweiten Bild (REGELN G): ${file}`, () => {
    const p = [];
    const imgs = tagsOf(file).filter((t) => t.name === 'img');
    // Ausnahme: Platzhalter mit data:-URL (z. B. das leere Bild in der Galerie-Bildansicht <dialog id="lb">,
    // dessen Quelle erst per Skript gesetzt wird). Für die Darstellung zählt dort die CSS-Größe.
    const content = imgs.filter((t) => !(t.attrs.src || '').startsWith('data:'));
    for (const t of imgs) {
      if (t.attrs.alt === undefined) p.push(`${file}:${t.line} <img> ohne alt`);
    }
    content.forEach((t, i) => {
      for (const a of ['width', 'height']) {
        if (!/^\d+$/.test(t.attrs[a] || '')) p.push(`${file}:${t.line} <img src="${t.attrs.src}"> ohne gültiges ${a}`);
      }
      const src = t.attrs.src || '';
      if (isLocalUrl(src)) {
        const f = localTarget(file, src);
        if (!/\.(webp|avif|svg)$/i.test(f)) p.push(`${file}:${t.line} ${src}: Fotos als WebP einbinden`);
        if (exists(f) && size(f) > BUDGET.image) p.push(`${file}:${t.line} ${src}: ${(size(f) / KB).toFixed(0)} KB (höchstens 200 KB)`);
      }
      if (i > 0 && t.attrs.loading !== 'lazy') p.push(`${file}:${t.line} <img src="${src}">: ab dem zweiten Bild loading="lazy" setzen`);
      if (i === 0 && t.attrs.loading === 'lazy') p.push(`${file}:${t.line} <img src="${src}">: das erste Bild nicht lazy laden`);
    });
    assert.equal(p.length, 0, report('Bilder', p));
  });

  test(`Links mit target="_blank" haben rel="noopener": ${file}`, () => {
    const p = tagsOf(file)
      .filter((t) => (t.attrs.target || '').toLowerCase() === '_blank')
      .filter((t) => !(t.attrs.rel || '').toLowerCase().split(/\s+/).includes('noopener'))
      .map((t) => `${file}:${t.line} <${t.name} href="${t.attrs.href}" target="_blank"> ohne rel="noopener"`);
    assert.equal(p.length, 0, report('Fehlendes noopener', p));
  });

  test(`Keine Skripte, Stylesheets, Schriften oder iframes von fremden Servern (REGELN B, H): ${file}`, () => {
    const p = [];
    for (const t of tagsOf(file)) {
      const rel = (t.attrs.rel || '').toLowerCase().split(/\s+/);
      if (t.name === 'script' && t.attrs.src && !isLocalUrl(t.attrs.src)) p.push(`${file}:${t.line} fremdes Skript: ${t.attrs.src}`);
      if (t.name === 'link' && t.attrs.href && !isLocalUrl(t.attrs.href) &&
          rel.some((r) => ['stylesheet', 'preload', 'modulepreload', 'preconnect', 'dns-prefetch', 'prefetch', 'icon'].includes(r))) {
        p.push(`${file}:${t.line} <link rel="${t.attrs.rel}"> auf fremden Server: ${t.attrs.href}`);
      }
      if (['iframe', 'embed', 'object', 'img', 'video', 'audio', 'source'].includes(t.name)) {
        const u = t.attrs.src || t.attrs.data || '';
        if (u && !isLocalUrl(u) && !u.startsWith('data:')) p.push(`${file}:${t.line} <${t.name}> lädt ohne Klick von fremdem Server: ${u}`);
      }
    }
    for (const t of tagsOf(file).filter((x) => x.name === 'style')) {
      if (/@import|url\(\s*['"]?(https?:)?\/\//i.test(t.content || '')) p.push(`${file}:${t.line} <style> lädt von fremdem Server`);
    }
    assert.equal(p.length, 0, report('Fremde Server', p));
  });

  test(`Impressum und Datenschutz mit einem Klick erreichbar (REGELN H): ${file}`, () => {
    const hrefs = tagsOf(file).filter((t) => t.name === 'a' && t.attrs.href).map((t) => localTarget(file, t.attrs.href));
    const p = ['impressum.html', 'datenschutz.html'].filter((f) => !hrefs.includes(f)).map((f) => `${file}: kein Link auf ${f}`);
    assert.equal(p.length, 0, report('Rechtliche Seiten', p));
  });

  test(`Telefonnummern mit class="tel" gegen Umbruch (REGELN D): ${file}`, () => {
    const src = read(file);
    const p = [];
    for (const m of src.matchAll(/<a\b([^>]*\bhref="tel:[^"]*"[^>]*)>([\s\S]*?)<\/a>/g)) {
      const aHasTel = /\bclass="(?:[^"]*\s)?tel(?:\s[^"]*)?"/.test(m[1]);
      if (aHasTel) continue;
      // Text, der in einem Element mit Klasse "tel" steht, ist geschützt.
      const rest = m[2]
        .replace(/<(\w+)\b[^>]*\bclass="(?:[^"]*\s)?tel(?:\s[^"]*)?"[^>]*>[\s\S]*?<\/\1>/g, '')
        .replace(/<[^>]*>/g, '');
      if (/\d[\s\-–/]+\d/.test(rest)) p.push(`${file}:${lineAt(src, m.index)} Telefonnummer "${rest.trim()}" ohne class="tel"`);
    }
    assert.equal(p.length, 0, report('Telefonnummern', p));
  });

  test(`Kopfzeile höchstens 5 Menüpunkte, Handy-Leiste genau 3 Aktionen (REGELN D, E): ${file}`, () => {
    const src = read(file);
    const p = [];
    const nav = src.match(/<nav\b[^>]*class="(?:[^"]*\s)?d(?:\s[^"]*)?"[^>]*>([\s\S]*?)<\/nav>/);
    if (nav) {
      const n = (nav[1].match(/<a\b/g) || []).length;
      if (n > 5) p.push(`${file}:${lineAt(src, nav.index)} Hauptmenü hat ${n} Punkte (höchstens 5)`);
    }
    const bar = src.match(/<div\b[^>]*class="(?:[^"]*\s)?mbar(?:\s[^"]*)?"[^>]*>([\s\S]*?)<\/div>/);
    if (bar) {
      const n = (bar[1].match(/<(a|button)\b/g) || []).length;
      if (n !== 3) p.push(`${file}:${lineAt(src, bar.index)} Handy-Leiste hat ${n} Aktionen (genau 3)`);
    }
    assert.equal(p.length, 0, report('Aufbau', p));
  });

  test(`Platzhalter nur im Format [[EINTRAGEN: …]] (REGELN F): ${file}`, () => {
    const src = read(file);
    const p = [];
    for (const m of src.matchAll(/\[\[(?!EINTRAGEN: )/g)) p.push(`${file}:${lineAt(src, m.index)} Platzhalter "${src.slice(m.index, m.index + 30).split('\n')[0]}…" nicht im Format [[EINTRAGEN: …]]`);
    assert.equal(p.length, 0, report('Platzhalter-Format', p));
  });
}
