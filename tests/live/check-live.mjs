#!/usr/bin/env node
// Livegang-Prüfung: Darf die Seite öffentlich (indexierbar) werden?
// Aufruf: npm run check:live
// Solange der Entwurf läuft, schlägt diese Prüfung absichtlich fehl. Sie listet jede offene Stelle mit Datei:Zeile.
import { parse } from 'smol-toml';
import { htmlFiles, rootFiles, read, tagsOf, meta, lineAt } from '../lib/site.mjs';

const groups = [];
function group(title, hint) {
  const g = { title, hint, items: [] };
  groups.push(g);
  return g;
}
const lines = (src) => src.split(/\r?\n/);
const short = (s, n = 110) => (s.length > n ? s.slice(0, n - 1) + '…' : s);

// 1. Platzhalter
const ph = group('Platzhalter [[EINTRAGEN: …]]', 'Jede Stelle ausfüllen bzw. erledigen und den Platzhalter entfernen.');
for (const f of rootFiles('.html', '.xml', '.txt', '.toml')) {
  lines(read(f)).forEach((l, i) => {
    for (const m of l.matchAll(/\[\[EINTRAGEN[^\]]*\]\]?/g)) ph.items.push(`${f}:${i + 1}  ${short(m[0])}`);
  });
}

// 2. noindex in den Seiten
const ni = group('noindex in indexierbaren Seiten', 'In diesen Seiten <meta name="robots" content="index,follow"> setzen (404.html behält noindex).');
for (const f of htmlFiles().filter((x) => x !== '404.html')) {
  for (const m of meta(f, 'robots')) {
    if (/noindex|nofollow|none/i.test(m.attrs.content || '')) ni.items.push(`${f}:${m.line}  <meta name="robots" content="${m.attrs.content}">`);
  }
}
const ni404 = group('404-Seite ohne noindex', '404.html muss noindex behalten.');
if (!meta('404.html', 'robots').some((m) => /noindex/i.test(m.attrs.content || ''))) ni404.items.push('404.html  <meta name="robots" content="noindex"> fehlt');

// 3. X-Robots-Tag in netlify.toml
const xr = group('Indexsperre X-Robots-Tag in netlify.toml', 'Den Block mit X-Robots-Tag in netlify.toml löschen.');
try {
  const toml = read('netlify.toml');
  const cfg = parse(toml);
  for (const h of cfg.headers || []) {
    for (const [k, v] of Object.entries(h.values || {})) {
      if (k.toLowerCase() === 'x-robots-tag' && /noindex|nofollow|none/i.test(String(v))) {
        const idx = toml.search(/X-Robots-Tag\s*=/i);
        xr.items.push(`netlify.toml:${idx >= 0 ? lineAt(toml, idx) : '?'}  for = "${h.for}": X-Robots-Tag = "${v}"`);
      }
    }
  }
} catch (e) {
  xr.items.push(`netlify.toml  lässt sich nicht lesen: ${e.message}`);
}

// 4. Entwurfs-Texte (REGELN Abnahme-Liste: kein "Entwurf", kein "bitte bestätigen", kein "Foto folgt")
const dr = group('Entwurfs-Hinweise im Seitentext', 'Hinweise wie "Beispielentwurf …", "Entwurf: …", "Foto folgt", "bitte bestätigen" entfernen bzw. erledigen.');
for (const f of htmlFiles()) {
  const src = read(f);
  // Kommentare ausblenden: dort stehen nur Bearbeitungshinweise (die meldet Punkt 1).
  const visible = src.replace(/<!--[\s\S]*?-->/g, (c) => c.replace(/[^\n]/g, ' '));
  lines(visible).forEach((l, i) => {
    const m = l.match(/Beispielentwurf|Entwurf|Foto folgt|bitte bestätigen/i);
    if (m) dr.items.push(`${f}:${i + 1}  "${m[0]}": ${short(l.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(), 90)}`);
  });
}

// 5. Strukturdaten: geo mit echten Zahlen
const geo = group('Strukturdaten: Koordinaten (geo)', 'Im JSON-LD (index.html) latitude und longitude als Zahlen eintragen, z. B. 51.93.');
for (const f of htmlFiles()) {
  for (const t of tagsOf(f).filter((x) => x.name === 'script' && (x.attrs.type || '').toLowerCase() === 'application/ld+json')) {
    let data;
    try { data = JSON.parse(t.content); } catch { geo.items.push(`${f}:${t.line}  JSON-LD ist kein gültiges JSON`); continue; }
    const nodes = [].concat(data['@graph'] || data);
    for (const n of nodes) {
      if (!n || !n.geo) continue;
      for (const [k, min, max] of [['latitude', -90, 90], ['longitude', -180, 180]]) {
        const v = n.geo[k];
        const num = typeof v === 'number' ? v : NaN;
        if (!Number.isFinite(num) || num < min || num > max) {
          const at = t.content.indexOf(`"${k}"`);
          geo.items.push(`${f}:${at >= 0 ? t.contentLine + lineAt(t.content, at) - 1 : t.line}  geo.${k} = ${JSON.stringify(v)} (erwartet: Zahl zwischen ${min} und ${max})`);
        }
      }
    }
  }
}

// Ausgabe
const open = groups.filter((g) => g.items.length);
const total = open.reduce((s, g) => s + g.items.length, 0);
console.log('Livegang-Prüfung Bei Stavros');
console.log('============================\n');
for (const g of groups) {
  console.log(`${g.items.length ? '✖' : '✔'} ${g.title}${g.items.length ? ` – ${g.items.length} offen` : ''}`);
  if (g.items.length) {
    console.log(`  → ${g.hint}`);
    for (const it of g.items) console.log(`    ${it}`);
  }
  console.log('');
}
if (total) {
  console.log(`ERGEBNIS: NICHT BEREIT für den Livegang. ${total} offene Punkte in ${open.length} von ${groups.length} Prüfungen.`);
  console.log('Hinweis: Im Entwurf ist das gewollt. Vor dem Livegang müssen alle Punkte erledigt sein (siehe checkliste-inhaber.md, Abschnitt D).');
  process.exitCode = 1;
} else {
  console.log('ERGEBNIS: Bereit für den Livegang. Bitte zusätzlich "npm test", "npm run test:browser" und "npm run test:lighthouse -- --live" ausführen.');
}
