// 6. Sicherheits-Einstellungen (netlify.toml) und CSP-taugliches HTML.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parse } from 'smol-toml';
import { htmlFiles, rootFiles, tagsOf, read, exists, report } from '../lib/site.mjs';

let cfg = null;
test('netlify.toml ist gültiges TOML', () => {
  assert.ok(exists('netlify.toml'), 'netlify.toml fehlt');
  try {
    cfg = parse(read('netlify.toml'));
  } catch (e) {
    assert.fail(`netlify.toml lässt sich nicht lesen: ${e.message}`);
  }
});

function headersFor(path) {
  const out = {};
  for (const h of (cfg && cfg.headers) || []) {
    if (h.for === path) Object.assign(out, h.values || {});
  }
  return out;
}

test('netlify.toml: Build-Befehl führt die Tests aus (Deploy nur bei grünen Tests)', () => {
  assert.ok(cfg, 'netlify.toml nicht gelesen');
  const cmd = (cfg.build && cfg.build.command) || '';
  assert.match(cmd, /\bnpm (run )?test\b/, `[build] command muss "npm test" ausführen, ist: ${JSON.stringify(cmd)}`);
});

test('netlify.toml: Sicherheits-Header für /*', () => {
  assert.ok(cfg, 'netlify.toml nicht gelesen');
  const h = headersFor('/*');
  const p = [];
  const csp = h['Content-Security-Policy'] || '';
  if (!csp) p.push('Content-Security-Policy fehlt');
  else {
    const dir = Object.fromEntries(csp.split(';').map((s) => s.trim()).filter(Boolean).map((s) => {
      const [k, ...v] = s.split(/\s+/);
      return [k.toLowerCase(), v.join(' ')];
    }));
    const need = { 'default-src': "'self'", 'script-src': "'self'", 'style-src': "'self'", 'object-src': "'none'", 'base-uri': "'self'", 'frame-ancestors': "'none'" };
    for (const [k, v] of Object.entries(need)) {
      if (dir[k] === undefined) p.push(`CSP: ${k} fehlt`);
      else if (!dir[k].split(/\s+/).includes(v)) p.push(`CSP: ${k} sollte ${v} enthalten (ist: ${dir[k]})`);
    }
    for (const k of ['script-src', 'style-src', 'default-src']) {
      if (/'unsafe-inline'|'unsafe-eval'|\*(?!\.)/.test(dir[k] || '')) p.push(`CSP: ${k} darf kein 'unsafe-inline', 'unsafe-eval' oder * enthalten (ist: ${dir[k]})`);
    }
  }
  if ((h['X-Content-Type-Options'] || '').toLowerCase() !== 'nosniff') p.push('X-Content-Type-Options = "nosniff" fehlt');
  if (!h['Referrer-Policy']) p.push('Referrer-Policy fehlt');
  const hsts = h['Strict-Transport-Security'] || '';
  const age = Number((hsts.match(/max-age=(\d+)/i) || [])[1] || 0);
  if (!hsts) p.push('Strict-Transport-Security (HSTS) fehlt');
  else if (age < 31536000) p.push(`Strict-Transport-Security: max-age mindestens 31536000 (1 Jahr), ist ${age}`);
  if (!h['Permissions-Policy']) p.push('Permissions-Policy fehlt');
  assert.equal(p.length, 0, report('netlify.toml Header', p));
});

/** Erste Weiterleitung, die auf einen Pfad passt (Netlify nimmt die erste passende Regel). */
function firstRedirect(path) {
  for (const r of (cfg && cfg.redirects) || []) {
    const from = String(r.from || '');
    if (from.endsWith('/*') ? path.startsWith(from.slice(0, -1)) || path === from.slice(0, -2) : from === path) return r;
  }
  return null;
}

test('netlify.toml: interne Dateien sind gesperrt (404 mit force)', () => {
  assert.ok(cfg, 'netlify.toml nicht gelesen');
  const internal = [
    ...rootFiles('.md').map((f) => '/' + f),
    ...rootFiles('.txt').filter((f) => f.endsWith('.base64.txt')).map((f) => '/' + f),
    '/package.json',
    '/package-lock.json',
    '/netlify.toml',
    '/.gitignore',
    '/.git/config',
    '/tests/static/seo.test.mjs',
    '/.github/workflows/tests.yml',
    // Netlify führt "npm install" im veröffentlichten Ordner (publish = ".") aus.
    '/node_modules/html-validate/package.json',
  ];
  const p = [];
  for (const path of internal) {
    const r = firstRedirect(path);
    if (!r) p.push(`${path}: keine Sperre (z. B. from = "${path.split('/').length > 2 ? '/' + path.split('/')[1] + '/*' : path}", to = "/404.html", status = 404, force = true)`);
    else if (Number(r.status) !== 404 || r.force !== true) p.push(`${path}: Regel from="${r.from}" muss status = 404 und force = true haben (ist: status ${r.status}, force ${r.force})`);
  }
  assert.equal(p.length, 0, report('Nicht gesperrte interne Dateien', p));
});

for (const file of htmlFiles()) {
  test(`CSP-tauglich (kein Inline-JS, keine Inline-Styles): ${file}`, () => {
    const p = [];
    for (const t of tagsOf(file)) {
      for (const a of Object.keys(t.attrs)) {
        if (/^on[a-z]+$/.test(a)) p.push(`${file}:${t.line} <${t.name} ${a}=…>: Inline-Event-Handler (blockiert durch script-src 'self')`);
      }
      if (t.attrs.style !== undefined) p.push(`${file}:${t.line} <${t.name} style="${t.attrs.style}">: Inline-Style (blockiert durch style-src 'self')`);
      for (const a of ['href', 'src', 'action', 'formaction']) {
        if (/^\s*javascript:/i.test(t.attrs[a] || '')) p.push(`${file}:${t.line} ${a}="javascript:…" nicht erlaubt`);
      }
      if (t.name === 'script' && !t.attrs.src) {
        const type = (t.attrs.type || '').toLowerCase();
        if (!['application/ld+json', 'application/json'].includes(type)) p.push(`${file}:${t.line} Inline-<script>${type ? ` type="${type}"` : ''} (blockiert durch script-src 'self')`);
      }
      if (t.name === 'style') p.push(`${file}:${t.line} <style>-Block (blockiert durch style-src 'self')`);
    }
    assert.equal(p.length, 0, report('Verstöße gegen die CSP', p));
  });
}
