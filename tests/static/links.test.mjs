// 2. Interne Links, Anker und IDs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { htmlFiles, tagsOf, exists, isLocalUrl, localTarget, report } from '../lib/site.mjs';

const URL_ATTRS = ['href', 'src', 'poster', 'data-embed'];
const IDREF_ATTRS = ['aria-controls', 'aria-labelledby', 'aria-describedby', 'aria-owns', 'for', 'list', 'form'];

function idsOf(file) {
  return new Set(tagsOf(file).filter((t) => t.attrs.id !== undefined).map((t) => t.attrs.id));
}

for (const file of htmlFiles()) {
  test(`Keine doppelten IDs: ${file}`, () => {
    const seen = new Map();
    const problems = [];
    for (const t of tagsOf(file)) {
      const id = t.attrs.id;
      if (id === undefined) continue;
      if (id.trim() === '') problems.push(`${file}:${t.line} leeres id-Attribut`);
      else if (seen.has(id)) problems.push(`${file}:${t.line} id="${id}" gibt es schon in Zeile ${seen.get(id)}`);
      else seen.set(id, t.line);
    }
    assert.equal(problems.length, 0, report('Doppelte IDs', problems));
  });

  test(`Lokale Links, Dateien und Anker existieren: ${file}`, () => {
    const problems = [];
    for (const t of tagsOf(file)) {
      for (const attr of URL_ATTRS) {
        const raw = t.attrs[attr];
        if (raw === undefined) continue;
        const url = raw.trim();
        if (url === '') { problems.push(`${file}:${t.line} <${t.name} ${attr}=""> ist leer`); continue; }
        if (!isLocalUrl(url)) continue; // https:, mailto:, tel:, data: ...
        if (url === '#') { problems.push(`${file}:${t.line} <${t.name} ${attr}="#"> zeigt ins Leere`); continue; }
        const target = localTarget(file, url);
        if (!exists(target)) { problems.push(`${file}:${t.line} ${attr}="${url}": Datei ${target} fehlt`); continue; }
        const hash = url.includes('#') ? decodeURIComponent(url.split('#')[1]) : '';
        if (hash && target.endsWith('.html')) {
          // "#top" ist laut HTML-Standard immer gültig, wir verlangen trotzdem eine echte ID.
          if (!idsOf(target).has(hash)) problems.push(`${file}:${t.line} ${attr}="${url}": Anker #${hash} fehlt in ${target}`);
        }
      }
      for (const attr of IDREF_ATTRS) {
        const raw = t.attrs[attr];
        if (raw === undefined) continue;
        for (const id of raw.split(/\s+/).filter(Boolean)) {
          if (!idsOf(file).has(id)) problems.push(`${file}:${t.line} ${attr}="${raw}": ID "${id}" fehlt`);
        }
      }
    }
    assert.equal(problems.length, 0, report('Kaputte interne Verweise', problems));
  });
}
