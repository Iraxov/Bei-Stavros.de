// Gemeinsame Hilfsfunktionen für alle Tests. Ohne Abhängigkeiten.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const SITE_ORIGIN = 'https://bei-stavros.de';

/** Alle HTML-Seiten im Hauptordner (die Website hat keine Unterordner mit Seiten). */
export function htmlFiles() {
  return readdirSync(ROOT).filter((f) => f.endsWith('.html')).sort();
}

/** Dateien mit bestimmten Endungen im Hauptordner. */
export function rootFiles(...exts) {
  return readdirSync(ROOT).filter((f) => exts.includes(extname(f)) && statSync(join(ROOT, f)).isFile()).sort();
}

const cache = new Map();
export function read(file) {
  if (!cache.has(file)) cache.set(file, readFileSync(join(ROOT, file), 'utf8'));
  return cache.get(file);
}
export function exists(file) {
  return existsSync(join(ROOT, file));
}
export function size(file) {
  return statSync(join(ROOT, file)).size;
}

/** Zeilennummer (1-basiert) zu einer Position im Text. */
export function lineAt(src, index) {
  let n = 1;
  for (let i = 0; i < index && i < src.length; i++) if (src.charCodeAt(i) === 10) n++;
  return n;
}

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
export function decodeEntities(s) {
  return String(s).replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') return String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
    return ENTITIES[e.toLowerCase()] ?? m;
  });
}

/**
 * Sehr einfacher, aber für diese Seite ausreichender HTML-Scanner.
 * Liefert alle Start-Tags mit Attributen und Zeilennummer. Kommentare werden übersprungen,
 * Inhalte von <script>/<style> werden nicht als Tags gelesen, sondern als `content` gespeichert.
 */
export function parseHtml(src) {
  const tags = [];
  const re = /<!--[\s\S]*?-->|<!DOCTYPE[^>]*>|<\/([a-zA-Z][\w-]*)\s*>|<([a-zA-Z][\w:-]*)((?:\s+[^\s"'>\/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+))?)*)\s*(\/?)>/g;
  let m;
  while ((m = re.exec(src))) {
    if (!m[2]) continue; // Kommentar, Doctype oder End-Tag
    const name = m[2].toLowerCase();
    const attrs = parseAttrs(m[3] || '');
    const tag = { name, attrs, line: lineAt(src, m.index), index: m.index, raw: m[0] };
    tags.push(tag);
    if ((name === 'script' || name === 'style' || name === 'title' || name === 'textarea') && !m[4]) {
      const endRe = new RegExp('</' + name + '\\s*>', 'gi');
      endRe.lastIndex = re.lastIndex;
      const e = endRe.exec(src);
      const end = e ? e.index : src.length;
      tag.content = src.slice(re.lastIndex, end);
      tag.contentLine = lineAt(src, re.lastIndex);
      re.lastIndex = e ? endRe.lastIndex : src.length;
    }
  }
  return tags;
}

function parseAttrs(s) {
  const attrs = {};
  const re = /([^\s"'>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let m;
  while ((m = re.exec(s))) {
    const key = m[1].toLowerCase();
    const val = m[2] ?? m[3] ?? m[4];
    attrs[key] = val === undefined ? '' : decodeEntities(val);
  }
  return attrs;
}

const parsed = new Map();
export function tagsOf(file) {
  if (!parsed.has(file)) parsed.set(file, parseHtml(read(file)));
  return parsed.get(file);
}

/** Meta-Tag-Inhalt (name= oder property=). */
export function meta(file, key) {
  return tagsOf(file).filter((t) => t.name === 'meta' && (t.attrs.name === key || t.attrs.property === key));
}

/** Text ohne Tags (für Titel usw.). */
export function stripTags(s) {
  return decodeEntities(String(s).replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim();
}

/** Ist die URL lokal (relativ oder Wurzel-relativ)? */
export function isLocalUrl(u) {
  return !/^[a-z][a-z0-9+.-]*:/i.test(u) && !u.startsWith('//');
}

/** Lokale URL relativ zu einer HTML-Datei in einen Dateipfad im Hauptordner (ohne # und ?) auflösen. */
export function localTarget(fromFile, url) {
  const clean = url.split('#')[0].split('?')[0];
  if (clean === '') return fromFile; // nur Anker: gleiche Seite
  let p = decodeURIComponent(clean);
  if (p.startsWith('/')) p = p.slice(1);
  else p = join(dirname(fromFile), p).replace(/\\/g, '/');
  if (p === '' || p.endsWith('/')) p += 'index.html';
  return p;
}

/** Fehlerliste schön formatieren, damit die Ausgabe im Test-Report lesbar ist. */
export function report(title, problems) {
  if (!problems.length) return '';
  return `${title} (${problems.length}):\n  - ` + problems.join('\n  - ');
}

/** Seiten, die indexiert werden sollen (alle außer 404). */
export function indexablePages() {
  return htmlFiles().filter((f) => f !== '404.html');
}

/** Canonical-URL -> Datei. */
export function urlToFile(u) {
  if (!u.startsWith(SITE_ORIGIN + '/')) return null;
  let p = u.slice(SITE_ORIGIN.length + 1).split('#')[0].split('?')[0];
  if (p === '' || p.endsWith('/')) p += 'index.html';
  return decodeURIComponent(p);
}
