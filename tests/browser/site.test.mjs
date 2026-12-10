// Browser-Tests mit dem installierten Google Chrome (playwright-core, kein Browser-Download).
// Aufruf: npm run test:browser
import { test, before, after, describe } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { htmlFiles, report } from '../lib/site.mjs';
import { startServer } from '../lib/server.mjs';
import { findChrome } from '../lib/chrome.mjs';

const WIDTHS = [320, 360, 390, 768, 1024, 1280, 1440]; // REGELN D
const MOBILE = { width: 390, height: 844 };
const MIN_TAP = 44; // REGELN D: alles Antippbare mindestens 44 × 44 px
// Zu kleine Tippflächen sind ein echter Regelverstoß. Mit TAP_STRICT=0 nur melden statt fehlschlagen.
const TAP_STRICT = process.env.TAP_STRICT !== '0';

let server;
let browser;

before(async () => {
  server = await startServer();
  browser = await chromium.launch({ executablePath: findChrome(), headless: true });
});

after(async () => {
  if (browser) await browser.close();
  if (server) await server.close();
});

/** Seite öffnen und alle Fehler, fehlgeschlagenen und fremden Anfragen mitschreiben. */
async function openPage(path, { viewport = MOBILE, javaScriptEnabled = true, expectStatus = 200 } = {}) {
  const context = await browser.newContext({ viewport, javaScriptEnabled, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const log = { console: [], pageErrors: [], failed: [], foreign: [], badStatus: [] };
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    // Die gewollte 404-Antwort der aufgerufenen Adresse selbst meldet Chrome ebenfalls als Konsolenfehler.
    if (expectStatus !== 200 && m.location().url === server.origin + path && /status of 404/.test(m.text())) return;
    log.console.push(`${m.text()}${m.location().url ? ` (${m.location().url.replace(server.origin, '')}:${m.location().lineNumber})` : ''}`);
  });
  page.on('pageerror', (e) => log.pageErrors.push(String(e && e.stack ? e.stack.split('\n')[0] : e)));
  page.on('request', (r) => {
    const u = r.url();
    if (!u.startsWith(server.origin) && !/^(data|blob|about):/.test(u)) log.foreign.push(`${r.resourceType()} ${u}`);
  });
  page.on('requestfailed', (r) => {
    const u = r.url();
    if (u.startsWith(server.origin)) log.failed.push(`${u.replace(server.origin, '')}: ${r.failure() ? r.failure().errorText : 'fehlgeschlagen'}`);
  });
  page.on('response', (r) => {
    const u = r.url();
    if (!u.startsWith(server.origin)) return;
    const isMain = r.request().isNavigationRequest() && r.frame() === page.mainFrame();
    if (isMain ? r.status() !== expectStatus : r.status() >= 400) log.badStatus.push(`${u.replace(server.origin, '')}: HTTP ${r.status()}`);
  });
  await page.goto(server.origin + path, { waitUntil: 'load' });
  await page.waitForTimeout(200); // verzögerte Skriptteile (z. B. Speisekarte nach 60 ms)
  return { page, context, log };
}

function problemsFrom(log, label) {
  return [
    ...log.pageErrors.map((e) => `${label} JavaScript-Fehler: ${e}`),
    ...log.console.map((e) => `${label} Konsolenfehler: ${e}`),
    ...log.failed.map((e) => `${label} Anfrage fehlgeschlagen: ${e}`),
    ...log.badStatus.map((e) => `${label} ${e}`),
    ...log.foreign.map((e) => `${label} Anfrage an fremden Server ohne Einwilligung: ${e}`),
  ];
}

/** Breite der Seite messen und überstehende Elemente benennen. */
async function overflow(page) {
  return page.evaluate(() => {
    const w = window.innerWidth;
    const sw = document.scrollingElement.scrollWidth;
    const off = [];
    if (sw > w) {
      const name = (el) => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.classList.length ? '.' + [...el.classList].join('.') : '');
      for (const el of document.querySelectorAll('body *')) {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.right > w + 1) {
          const parent = el.parentElement && el.parentElement.getBoundingClientRect();
          // Nur das äußerste überstehende Element melden
          if (!parent || parent.right <= w + 1) off.push(`${name(el)} (rechts ${Math.round(r.right)} px)`);
        }
        if (off.length >= 6) break;
      }
    }
    return { w, sw, off };
  });
}

const PAGES = htmlFiles().map((f) => ({ file: f, path: '/' + f }));

for (const { file, path } of PAGES) {
  describe(file, () => {
    test('lädt ohne Fehler und ohne Anfragen an fremde Server', async () => {
      const { page, context, log } = await openPage(path);
      try {
        // Auch einmal ganz nach unten scrollen (Lazy-Inhalte, Einblenden beim Scrollen)
        await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
        await page.waitForTimeout(300);
        const p = problemsFrom(log, file);
        assert.equal(p.length, 0, report('Fehler beim Laden', p));
      } finally {
        await context.close();
      }
    });

    test(`kein waagerechtes Scrollen bei ${WIDTHS.join(', ')} px`, async () => {
      const { page, context } = await openPage(path, { viewport: { width: WIDTHS[0], height: 800 } });
      try {
        const p = [];
        for (const width of WIDTHS) {
          await page.setViewportSize({ width, height: 800 });
          await page.waitForTimeout(80);
          const o = await overflow(page);
          if (o.sw > o.w) p.push(`${file} bei ${width} px: Seite ist ${o.sw} px breit (${o.sw - o.w} px zu viel). Überstehend: ${o.off.join(', ') || 'unbekannt'}`);
        }
        if (file === 'speisekarte.html') {
          // Mit allen Gruppen aufgeklappt noch einmal in der schmalsten Breite prüfen
          await page.setViewportSize({ width: 320, height: 800 });
          if (await page.locator('#mtoggle').isVisible()) await page.click('#mtoggle');
          await page.waitForTimeout(100);
          const o = await overflow(page);
          if (o.sw > o.w) p.push(`${file} bei 320 px (alle Gruppen offen): ${o.sw} px breit. Überstehend: ${o.off.join(', ')}`);
        }
        assert.equal(p.length, 0, report('Waagerechtes Scrollen', p));
      } finally {
        await context.close();
      }
    });

    test('Menü (Burger) öffnet und schließt bei 390 px, Escape schließt', async () => {
      const { page, context, log } = await openPage(path);
      try {
        const burger = page.locator('#burger');
        if (!(await burger.count())) return;
        assert.ok(await burger.isVisible(), 'Burger-Knopf ist bei 390 px nicht sichtbar');
        await burger.click();
        await page.waitForTimeout(350);
        assert.equal(await burger.getAttribute('aria-expanded'), 'true', 'aria-expanded wird beim Öffnen nicht "true"');
        assert.ok(await page.locator('#drawer').evaluate((d) => d.classList.contains('on')), '#drawer bekommt beim Öffnen nicht die Klasse "on"');
        assert.ok(await page.locator('#drawer nav a').first().isVisible(), 'Menülinks sind nach dem Öffnen nicht sichtbar');
        assert.equal(await page.evaluate(() => document.activeElement && document.activeElement.id), 'drawerx', 'Fokus springt nach dem Öffnen nicht auf "Menü schließen"');

        await page.keyboard.press('Escape');
        await page.waitForTimeout(350);
        assert.equal(await burger.getAttribute('aria-expanded'), 'false', 'Escape schließt das Menü nicht');
        assert.ok(!(await page.locator('#drawer').evaluate((d) => d.classList.contains('on'))), '#drawer bleibt nach Escape offen');
        assert.equal(await page.evaluate(() => document.activeElement && document.activeElement.id), 'burger', 'Fokus kehrt nach Escape nicht zum Burger zurück');

        await burger.click();
        await page.waitForTimeout(350);
        await page.click('#drawerx');
        await page.waitForTimeout(350);
        assert.equal(await burger.getAttribute('aria-expanded'), 'false', 'Knopf "Menü schließen" schließt das Menü nicht');
        const p = problemsFrom(log, file);
        assert.equal(p.length, 0, report('Fehler bei der Menü-Bedienung', p));
      } finally {
        await context.close();
      }
    });

    test(`Tippflächen (.btn, Menü, Chips) mindestens ${MIN_TAP} × ${MIN_TAP} px bei 390 px`, async (t) => {
      const { page, context } = await openPage(path);
      try {
        const small = await page.evaluate((min) => {
          const sel = '.btn, header a, header button, nav a, .mbar a, .chip, .tag:not([hidden]), .chead, #mtoggle, footer a.lnk, footer button.lnk:not([hidden]), #loadmap:not([hidden])';
          const name = (el) => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.classList.length ? '.' + [...el.classList].join('.') : '');
          const out = [];
          for (const el of document.querySelectorAll(sel)) {
            if (el.closest('#drawer')) continue; // Seitenmenü ist geschlossen, eigene Prüfung beim Öffnen
            const visible = el.checkVisibility ? el.checkVisibility({ visibilityProperty: true, opacityProperty: false }) : el.offsetParent !== null;
            const r = el.getBoundingClientRect();
            if (!visible || r.width === 0 || r.height === 0) continue;
            if (r.width + 0.5 < min || r.height + 0.5 < min) out.push(`${name(el)} "${(el.textContent || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 30)}": ${Math.round(r.width)} × ${Math.round(r.height)} px`);
          }
          return [...new Set(out)];
        }, MIN_TAP);
        // Seitenmenü geöffnet prüfen
        if (await page.locator('#burger').count()) {
          await page.click('#burger');
          await page.waitForTimeout(350);
          small.push(...await page.evaluate((min) => {
            const out = [];
            for (const el of document.querySelectorAll('#drawer a, #drawer button')) {
              const r = el.getBoundingClientRect();
              if (r.width && (r.width + 0.5 < min || r.height + 0.5 < min)) out.push(`#drawer ${el.tagName.toLowerCase()} "${el.textContent.trim().slice(0, 30)}": ${Math.round(r.width)} × ${Math.round(r.height)} px`);
            }
            return out;
          }, MIN_TAP));
        }
        const p = small.map((s) => `${file}: ${s}`);
        if (!TAP_STRICT) { if (p.length) t.diagnostic(report('Zu kleine Tippflächen (nur Hinweis)', p)); return; }
        assert.equal(p.length, 0, report('Zu kleine Tippflächen', p));
      } finally {
        await context.close();
      }
    });

    test('ohne JavaScript ist der Inhalt sichtbar', async () => {
      const { page, context, log } = await openPage(path, { javaScriptEnabled: false });
      try {
        const res = await page.evaluate(() => {
          const vis = (el) => { const s = getComputedStyle(el); const r = el.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && Number(s.opacity) > 0.05 && r.height > 0; };
          const h1 = document.querySelector('h1');
          const hiddenRv = [...document.querySelectorAll('.rv')].filter((el) => Number(getComputedStyle(el).opacity) < 0.5).length;
          const items = [...document.querySelectorAll('#mlist .it')];
          return {
            h1: !!h1 && vis(h1),
            text: (document.querySelector('main') || document.body).innerText.trim().length,
            hiddenRv,
            items: items.length,
            visibleItems: items.filter(vis).length,
          };
        });
        assert.ok(res.h1, 'Überschrift <h1> ist ohne JavaScript nicht sichtbar');
        assert.ok(res.text > 100, `Hauptinhalt ohne JavaScript fast leer (${res.text} Zeichen)`);
        assert.equal(res.hiddenRv, 0, `${res.hiddenRv} Elemente mit Klasse .rv bleiben ohne JavaScript unsichtbar`);
        if (res.items) assert.equal(res.visibleItems, res.items, `Speisekarte ohne JavaScript: nur ${res.visibleItems} von ${res.items} Gerichten sichtbar`);
        const p = problemsFrom(log, file + ' (ohne JS)');
        assert.equal(p.length, 0, report('Fehler ohne JavaScript', p));
      } finally {
        await context.close();
      }
    });
  });
}

describe('Funktionen', () => {
  test('unbekannte Adresse zeigt die 404-Seite gestaltet (Status 404)', async () => {
    const { page, context, log } = await openPage('/gibt-es-nicht/seite.html', { expectStatus: 404 });
    try {
      assert.match(await page.locator('h1').innerText(), /nicht gefunden/i);
      const styled = await page.evaluate(() => getComputedStyle(document.body).fontFamily !== '' && document.styleSheets.length >= 2);
      assert.ok(styled, '404-Seite lädt in Unterordnern ihre Stylesheets nicht');
      assert.equal(problemsFrom(log, '404').length, 0, report('Fehler', problemsFrom(log, '404')));
    } finally {
      await context.close();
    }
  });

  test('Speisekarte: Suche filtert die Gerichte', async () => {
    const { page, context, log } = await openPage('/speisekarte.html');
    try {
      const q = page.locator('#mq');
      assert.ok(await q.isVisible(), 'Suchfeld ist mit JavaScript nicht sichtbar');
      const total = await page.locator('#mlist .it').count();
      assert.ok(total > 50, `zu wenige Gerichte gefunden (${total})`);

      await q.fill('gyros');
      await page.waitForTimeout(150);
      const r1 = await page.evaluate(() => {
        const vis = [...document.querySelectorAll('#mlist .it')].filter((li) => !li.hidden && li.closest('.cat') && !li.closest('.cat').hidden && li.getBoundingClientRect().height > 0);
        return { n: vis.length, wrong: vis.filter((li) => !/gyros/i.test(li.textContent)).map((li) => li.textContent.trim().slice(0, 40)) };
      });
      assert.ok(r1.n > 0, 'Suche "gyros" findet nichts');
      assert.ok(r1.n < total, 'Suche "gyros" filtert nicht (alle Gerichte sichtbar)');
      assert.deepEqual(r1.wrong, [], 'Suche "gyros" zeigt Gerichte ohne "gyros"');

      // Umlaute und ß: "suesses" soll "Süßes" finden wie "süß"
      await q.fill('Hähnchen');
      await page.waitForTimeout(150);
      const n2 = await page.locator('#mlist .it:visible').count();
      await q.fill('hahnchen');
      await page.waitForTimeout(150);
      assert.equal(await page.locator('#mlist .it:visible').count(), n2, 'Suche ohne Umlaut findet nicht dasselbe wie mit Umlaut');

      await q.fill('xyzxyzxyz');
      await page.waitForTimeout(150);
      assert.ok(await page.locator('#mnone').isVisible(), 'Hinweis "nichts gefunden" (#mnone) erscheint nicht');
      assert.equal(await page.locator('#mlist .it:visible').count(), 0, 'bei sinnloser Suche bleiben Gerichte sichtbar');

      await q.fill('');
      await page.waitForTimeout(150);
      assert.ok(!(await page.locator('#mnone').isVisible()), '#mnone bleibt nach dem Leeren sichtbar');
      assert.equal(await page.locator('#mlist .cat:visible').count(), await page.locator('#mlist .cat').count(), 'nach dem Leeren fehlen Gruppen');
      assert.equal(problemsFrom(log, 'speisekarte').length, 0, report('Fehler', problemsFrom(log, 'speisekarte')));
    } finally {
      await context.close();
    }
  });

  test('Speisekarte: Sprung von der Startseite öffnet die Gruppe (#grill)', async () => {
    const { page, context } = await openPage('/speisekarte.html#grill');
    try {
      await page.waitForTimeout(400);
      assert.equal(await page.locator('#grill .chead').getAttribute('aria-expanded'), 'true', 'Gruppe #grill ist nach dem Sprung nicht aufgeklappt');
      assert.ok(await page.locator('#grill .it').first().isVisible(), 'Gerichte in #grill nicht sichtbar');
    } finally {
      await context.close();
    }
  });

  test('Startseite: heutiger Tag markiert, Feier-Auswahl ändert Text und E-Mail', async () => {
    const { page, context, log } = await openPage('/index.html');
    try {
      assert.equal(await page.locator('#hours .today').count(), 1, 'genau ein Tag sollte als "heute" markiert sein');
      const tag = page.locator('[data-ev="hochzeit"]');
      assert.ok(await tag.isVisible(), 'Anlass-Knöpfe sind mit JavaScript nicht sichtbar');
      await tag.click();
      assert.equal(await tag.getAttribute('aria-pressed'), 'true');
      assert.match(await page.locator('#ev-h').innerText(), /Hochzeit/);
      assert.match(await page.locator('#ev-mail').getAttribute('href'), /^mailto:.*subject=Anfrage%20Hochzeitsfeier&body=/);
      assert.equal(problemsFrom(log, 'index').length, 0, report('Fehler', problemsFrom(log, 'index')));
    } finally {
      await context.close();
    }
  });

  test('Startseite: Google-Karte erst nach Klick (keine Anfrage an Google vorher)', async () => {
    const { page, context, log } = await openPage('/index.html');
    try {
      assert.equal(await page.locator('#mapbox iframe').count(), 0, 'Karte ist ohne Einwilligung eingebettet');
      assert.ok(await page.locator('#loadmap').isVisible(), 'Knopf "Karte laden" fehlt');
      assert.deepEqual(log.foreign, [], 'Vor der Einwilligung wurde ein fremder Server angefragt');
      // Klick lädt das iframe (die Anfrage an Google wird hier abgefangen, damit der Test offline läuft)
      await page.route(/^https:\/\/(www|maps)\.google\.com\//, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<p>Karte</p>' }));
      await page.click('#loadmap');
      await page.waitForTimeout(300);
      assert.equal(await page.locator('#mapbox iframe').count(), 1, 'Nach dem Klick erscheint keine Karte');
      const src = await page.locator('#mapbox iframe').getAttribute('src');
      assert.match(src, /^https:\/\/www\.google\.com\/maps/);
    } finally {
      await context.close();
    }
  });
});
