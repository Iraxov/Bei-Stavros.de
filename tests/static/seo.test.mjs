// 3. Kopfbereich (SEO, Teilen), sitemap.xml und robots.txt.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { htmlFiles, indexablePages, tagsOf, meta, read, exists, stripTags, report, urlToFile, lineAt, SITE_ORIGIN } from '../lib/site.mjs';

const len = (s) => [...s].length; // Zeichen, nicht Bytes (Umlaute, Gedankenstrich)
const MAX_TITLE = 60;
const MAX_DESC = 155;

function canonicalOf(file) {
  return tagsOf(file).filter((t) => t.name === 'link' && (t.attrs.rel || '').split(/\s+/).includes('canonical'));
}

for (const file of htmlFiles()) {
  const is404 = file === '404.html';

  test(`Kopfbereich vollständig: ${file}`, () => {
    const tags = tagsOf(file);
    const p = [];

    const html = tags.find((t) => t.name === 'html');
    if (!html || html.attrs.lang !== 'de') p.push(`${file}:${html ? html.line : 1} <html> braucht lang="de" (ist: ${html ? JSON.stringify(html.attrs.lang) : 'fehlt'})`);

    const titles = tags.filter((t) => t.name === 'title');
    if (titles.length !== 1) p.push(`${file}: genau ein <title> erwartet, gefunden: ${titles.length}`);
    for (const t of titles) {
      const txt = stripTags(t.content || '');
      if (!txt) p.push(`${file}:${t.line} <title> ist leer`);
      if (len(txt) > MAX_TITLE) p.push(`${file}:${t.line} <title> hat ${len(txt)} Zeichen (höchstens ${MAX_TITLE}): "${txt}"`);
    }

    const desc = meta(file, 'description');
    if (desc.length !== 1) p.push(`${file}: genau eine meta description erwartet, gefunden: ${desc.length}`);
    for (const d of desc) {
      const c = (d.attrs.content || '').trim();
      if (!c) p.push(`${file}:${d.line} meta description ist leer`);
      if (len(c) > MAX_DESC) p.push(`${file}:${d.line} meta description hat ${len(c)} Zeichen (höchstens ${MAX_DESC})`);
    }

    const h1 = tags.filter((t) => t.name === 'h1');
    if (h1.length !== 1) p.push(`${file}: genau eine <h1> erwartet, gefunden: ${h1.length}${h1.length ? ' (Zeilen ' + h1.map((t) => t.line).join(', ') + ')' : ''}`);

    const vp = meta(file, 'viewport');
    if (vp.length !== 1) p.push(`${file}: meta viewport fehlt`);
    const cs = tags.filter((t) => t.name === 'meta' && t.attrs.charset !== undefined);
    if (cs.length !== 1 || cs[0].attrs.charset.toLowerCase() !== 'utf-8') p.push(`${file}: <meta charset="UTF-8"> fehlt`);

    if (is404) {
      const robots = meta(file, 'robots');
      if (!robots.some((r) => /noindex/i.test(r.attrs.content || ''))) p.push(`${file}: 404-Seite braucht <meta name="robots" content="noindex">`);
    } else {
      const can = canonicalOf(file);
      if (can.length !== 1) p.push(`${file}: genau ein <link rel="canonical"> erwartet, gefunden: ${can.length}`);
      for (const c of can) {
        const href = c.attrs.href || '';
        if (!href.startsWith(SITE_ORIGIN + '/')) p.push(`${file}:${c.line} canonical muss absolut mit ${SITE_ORIGIN}/ beginnen: "${href}"`);
        else if (urlToFile(href) !== file) p.push(`${file}:${c.line} canonical "${href}" zeigt auf ${urlToFile(href)}, nicht auf ${file}`);
      }
      for (const key of ['og:title', 'og:description', 'og:url', 'og:image']) {
        const m = meta(file, key);
        if (m.length !== 1) p.push(`${file}: genau ein <meta property="${key}"> erwartet, gefunden: ${m.length}`);
        else if (!(m[0].attrs.content || '').trim()) p.push(`${file}:${m[0].line} ${key} ist leer`);
      }
      const ogUrl = meta(file, 'og:url')[0];
      if (ogUrl && can[0] && ogUrl.attrs.content !== can[0].attrs.href) p.push(`${file}:${ogUrl.line} og:url "${ogUrl.attrs.content}" weicht von canonical "${can[0].attrs.href}" ab`);
      const ogImg = meta(file, 'og:image')[0];
      if (ogImg) {
        const u = ogImg.attrs.content || '';
        const f = urlToFile(u);
        if (!u.startsWith(SITE_ORIGIN + '/')) p.push(`${file}:${ogImg.line} og:image muss absolut mit ${SITE_ORIGIN}/ beginnen`);
        else if (!f || !exists(f)) p.push(`${file}:${ogImg.line} og:image-Datei ${f} fehlt`);
      }
    }
    assert.equal(p.length, 0, report('Probleme im Kopfbereich', p));
  });
}

test('Titel und Beschreibungen sind je Seite eindeutig', () => {
  const p = [];
  for (const key of ['title', 'description']) {
    const seen = new Map();
    for (const file of indexablePages()) {
      const v = key === 'title'
        ? stripTags((tagsOf(file).find((t) => t.name === 'title') || {}).content || '')
        : ((meta(file, 'description')[0] || { attrs: {} }).attrs.content || '');
      if (!v) continue;
      if (seen.has(v)) p.push(`${file}: ${key} ist identisch mit ${seen.get(v)}`);
      else seen.set(v, file);
    }
  }
  assert.equal(p.length, 0, report('Doppelte Titel/Beschreibungen', p));
});

test('sitemap.xml ist gültig und passt zu den Seiten', () => {
  assert.ok(exists('sitemap.xml'), 'sitemap.xml fehlt');
  const xml = read('sitemap.xml');
  const p = [];
  if (!/^\s*<\?xml version="1\.0" encoding="UTF-8"\?>/.test(xml)) p.push('sitemap.xml:1 XML-Deklaration mit UTF-8 fehlt');
  if (!/<urlset\s+xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9"\s*>/.test(xml)) p.push('sitemap.xml: <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"> fehlt');
  // Wohlgeformtheit: Tags müssen sauber geschachtelt sein.
  const stack = [];
  const tagRe = /<(\/?)([a-zA-Z][\w:.-]*)[^>]*?(\/?)>/g;
  let m;
  const body = xml.replace(/<\?[\s\S]*?\?>/g, (s) => ' '.repeat(s.length)).replace(/<!--[\s\S]*?-->/g, (s) => s.replace(/[^\n]/g, ' '));
  while ((m = tagRe.exec(body))) {
    if (m[3]) continue;
    if (!m[1]) stack.push([m[2], lineAt(body, m.index)]);
    else {
      const top = stack.pop();
      if (!top || top[0] !== m[2]) { p.push(`sitemap.xml:${lineAt(body, m.index)} </${m[2]}> passt nicht zu <${top ? top[0] : '–'}>`); break; }
    }
  }
  if (stack.length) p.push(`sitemap.xml: nicht geschlossene Tags: ${stack.map((s) => `<${s[0]}> (Zeile ${s[1]})`).join(', ')}`);
  if (/&(?!amp;|lt;|gt;|quot;|apos;)/.test(body)) p.push('sitemap.xml: unmaskiertes & (muss &amp; sein)');

  const locs = [...xml.matchAll(/<loc>\s*([^<]*?)\s*<\/loc>/g)].map((x) => ({ url: x[1], line: lineAt(xml, x.index) }));
  if (!locs.length) p.push('sitemap.xml: keine <loc>-Einträge');
  const seen = new Set();
  for (const { url, line } of locs) {
    if (seen.has(url)) p.push(`sitemap.xml:${line} doppelt: ${url}`);
    seen.add(url);
    const f = urlToFile(url);
    if (!f) { p.push(`sitemap.xml:${line} URL muss mit ${SITE_ORIGIN}/ beginnen: ${url}`); continue; }
    if (!exists(f)) { p.push(`sitemap.xml:${line} ${url}: Datei ${f} fehlt`); continue; }
    if (f === '404.html') { p.push(`sitemap.xml:${line} 404-Seite gehört nicht in die Sitemap`); continue; }
    const can = canonicalOf(f)[0];
    if (!can) p.push(`sitemap.xml:${line} ${f} hat kein canonical`);
    else if (can.attrs.href !== url) p.push(`sitemap.xml:${line} ${url} weicht vom canonical in ${f} ab (${can.attrs.href})`);
  }
  for (const f of indexablePages()) {
    const can = canonicalOf(f)[0];
    if (can && !seen.has(can.attrs.href)) p.push(`sitemap.xml: Seite ${f} (${can.attrs.href}) fehlt in der Sitemap`);
  }
  assert.equal(p.length, 0, report('Probleme in sitemap.xml', p));
});

test('robots.txt verweist auf die Sitemap und sperrt nichts', () => {
  assert.ok(exists('robots.txt'), 'robots.txt fehlt');
  const txt = read('robots.txt');
  const p = [];
  if (!/^Sitemap:\s*https:\/\/bei-stavros\.de\/sitemap\.xml\s*$/im.test(txt)) p.push('robots.txt: Zeile "Sitemap: https://bei-stavros.de/sitemap.xml" fehlt');
  if (!/^User-agent:\s*\*/im.test(txt)) p.push('robots.txt: "User-agent: *" fehlt');
  txt.split(/\r?\n/).forEach((l, i) => {
    if (/^\s*Disallow:\s*\/\s*$/i.test(l)) p.push(`robots.txt:${i + 1} "Disallow: /" sperrt die ganze Seite`);
  });
  assert.equal(p.length, 0, report('Probleme in robots.txt', p));
});
