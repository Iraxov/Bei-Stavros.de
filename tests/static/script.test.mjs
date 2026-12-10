// 7. JavaScript: Syntax und gefährliche Muster.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { ROOT, rootFiles, read, lineAt, report } from '../lib/site.mjs';

/** Kommentare und Zeichenketten unkenntlich machen, Zeilen bleiben erhalten (grob, reicht hier). */
function codeOnly(src) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '))
    .replace(/(^|[^:\\])\/\/[^\n]*/g, (c, pre) => pre + ' '.repeat(c.length - pre.length));
}

for (const file of rootFiles('.js')) {
  test(`Syntax ok (node --check): ${file}`, () => {
    try {
      execFileSync(process.execPath, ['--check', join(ROOT, file)], { stdio: 'pipe' });
    } catch (e) {
      assert.fail(`${file}: Syntaxfehler\n${String(e.stderr || e.message)}`);
    }
  });

  test(`Keine gefährlichen Muster (eval, new Function, document.write, Strings in setTimeout): ${file}`, () => {
    const src = codeOnly(read(file));
    const p = [];
    const bad = [
      [/\beval\s*\(/g, 'eval()'],
      [/\bnew\s+Function\s*\(/g, 'new Function()'],
      [/\bdocument\s*\.\s*write(ln)?\s*\(/g, 'document.write()'],
      [/\b(?:doc|document)\s*\.\s*write(ln)?\s*\(/g, 'document.write() (über Alias)'],
      [/\bset(?:Timeout|Interval)\s*\(\s*['"`]/g, 'setTimeout/setInterval mit Text statt Funktion'],
      [/\binsertAdjacentHTML\s*\(/g, 'insertAdjacentHTML()'],
    ];
    const seen = new Set();
    for (const [re, label] of bad) {
      for (const m of src.matchAll(re)) {
        const line = lineAt(src, m.index);
        if (seen.has(line)) continue;
        seen.add(line);
        p.push(`${file}:${line} ${label}`);
      }
    }
    assert.equal(p.length, 0, report('Gefährliche Muster', p));
  });
}
