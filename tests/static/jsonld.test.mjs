// 4. Strukturdaten (JSON-LD) und eingebettete JSON-Daten.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { htmlFiles, tagsOf, report } from '../lib/site.mjs';

const JSON_TYPES = ['application/ld+json', 'application/json'];

function jsonBlocks(file) {
  return tagsOf(file).filter((t) => t.name === 'script' && JSON_TYPES.includes((t.attrs.type || '').toLowerCase()));
}

const parsed = []; // { file, line, type, data }

for (const file of htmlFiles()) {
  test(`JSON-Blöcke sind gültig: ${file}`, () => {
    const p = [];
    for (const t of jsonBlocks(file)) {
      try {
        parsed.push({ file, line: t.line, type: t.attrs.type.toLowerCase(), id: t.attrs.id, data: JSON.parse(t.content) });
      } catch (e) {
        p.push(`${file}:${t.line} <script type="${t.attrs.type}"> ist kein gültiges JSON: ${e.message}`);
      }
    }
    assert.equal(p.length, 0, report('Ungültiges JSON', p));
  });
}

function flatten(data) {
  const out = [];
  const walk = (n) => {
    if (Array.isArray(n)) n.forEach(walk);
    else if (n && typeof n === 'object') { out.push(n); if (n['@graph']) walk(n['@graph']); }
  };
  walk(data);
  return out;
}

test('Strukturdaten Restaurant vollständig (REGELN I)', () => {
  const p = [];
  const restaurants = [];
  for (const b of parsed.filter((x) => x.type === 'application/ld+json')) {
    for (const node of flatten(b.data)) {
      if (!node['@context'] && !b.data['@context']) p.push(`${b.file}:${b.line} JSON-LD ohne @context`);
      const types = [].concat(node['@type'] || []);
      if (types.some((t) => /^(Restaurant|LocalBusiness|FoodEstablishment)$/.test(t))) restaurants.push({ ...b, node });
    }
  }
  assert.ok(restaurants.some((r) => r.file === 'index.html'), 'index.html braucht JSON-LD vom Typ Restaurant');
  for (const { file, line, node } of restaurants) {
    const at = `${file}:${line}`;
    if (node.acceptsReservations !== true) p.push(`${at} acceptsReservations muss der Wahrheitswert true sein (ist: ${JSON.stringify(node.acceptsReservations)})`);
    for (const k of ['name', 'url', 'image', 'menu', 'priceRange', 'geo', 'address', 'telephone']) {
      if (node[k] === undefined || node[k] === '') p.push(`${at} Feld "${k}" fehlt`);
    }
    for (const k of ['url', 'image', 'menu']) {
      if (typeof node[k] === 'string' && !node[k].startsWith('https://bei-stavros.de/')) p.push(`${at} "${k}" muss eine absolute https://bei-stavros.de/-Adresse sein`);
    }
    if (node.geo && (node.geo.latitude === undefined || node.geo.longitude === undefined)) p.push(`${at} geo braucht latitude und longitude`);
    // Ob geo schon echte Zahlen enthält, prüft erst "npm run check:live" (im Entwurf noch Platzhalter).
  }
  assert.equal(p.length, 0, report('Strukturdaten unvollständig', p));
});

test('Feier-Daten (#ev-data) passen zu den Anlass-Knöpfen', () => {
  const p = [];
  for (const b of parsed.filter((x) => x.id === 'ev-data')) {
    const ids = new Set((b.data.anlaesse || []).map((a) => a.id));
    for (const k of ['mail', 'anrede', 'einleitung', 'anlaesse']) if (!b.data[k]) p.push(`${b.file}:${b.line} #ev-data: Feld "${k}" fehlt`);
    for (const a of b.data.anlaesse || []) {
      for (const k of ['id', 'label', 'n', 's', 'h', 't', 'b']) if (!a[k]) p.push(`${b.file}:${b.line} #ev-data Anlass "${a.id}": Feld "${k}" fehlt`);
    }
    for (const t of tagsOf(b.file).filter((x) => x.attrs['data-ev'] !== undefined)) {
      if (!ids.has(t.attrs['data-ev'])) p.push(`${b.file}:${t.line} Knopf data-ev="${t.attrs['data-ev']}" hat keinen Eintrag in #ev-data`);
    }
  }
  assert.equal(p.length, 0, report('Feier-Daten', p));
});
