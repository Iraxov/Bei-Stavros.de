// Kleiner statischer Webserver für Browser-Tests und Lighthouse (ohne Abhängigkeiten).
// Verhält sich wie Netlify in den wichtigen Punkten: / -> index.html, unbekannte Adresse -> 404.html mit Status 404,
// und er sendet die Sicherheits-Header aus netlify.toml (dadurch fallen CSP-Verstöße schon lokal auf).
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname, normalize, sep } from 'node:path';
import { parse } from 'smol-toml';
import { ROOT, read } from './site.mjs';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
};

/** Header aus netlify.toml für "/*". HSTS und upgrade-insecure-requests passen nicht zu http://127.0.0.1 und werden lokal weggelassen. */
export function netlifyHeaders() {
  try {
    const cfg = parse(read('netlify.toml'));
    const out = {};
    for (const h of cfg.headers || []) if (h.for === '/*') Object.assign(out, h.values || {});
    delete out['Strict-Transport-Security'];
    if (out['Content-Security-Policy']) {
      out['Content-Security-Policy'] = out['Content-Security-Policy']
        .split(';').map((s) => s.trim()).filter((s) => s && !/^upgrade-insecure-requests$/i.test(s)).join('; ');
    }
    return out;
  } catch {
    return {};
  }
}

export async function startServer({ headers = netlifyHeaders() } = {}) {
  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    let p = decodeURIComponent(url.pathname);
    if (p.endsWith('/')) p += 'index.html';
    const file = normalize(join(ROOT, p));
    let status = 200;
    let target = file;
    const blocked = !file.startsWith(ROOT + sep) || /[\\/](node_modules|tests|\.git|\.github)[\\/]/.test(file.slice(ROOT.length));
    try {
      if (blocked) throw new Error('blocked');
      const s = await stat(target);
      if (!s.isFile()) throw new Error('no file');
    } catch {
      status = 404;
      target = join(ROOT, '404.html');
    }
    try {
      const body = await readFile(target);
      res.writeHead(status, { 'Content-Type': TYPES[extname(target).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store', ...headers });
      res.end(req.method === 'HEAD' ? undefined : body);
    } catch (e) {
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end(String(e));
    }
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  return {
    origin: `http://127.0.0.1:${port}`,
    port,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}
