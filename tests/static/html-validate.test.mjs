// 1. HTML-Validierung aller Seiten mit html-validate.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HtmlValidate } from 'html-validate';
import { join } from 'node:path';
import { ROOT, htmlFiles } from '../lib/site.mjs';
import config from './htmlvalidate.config.mjs';

const validator = new HtmlValidate(config);

for (const file of htmlFiles()) {
  test(`HTML gültig: ${file}`, async () => {
    const res = await validator.validateFile(join(ROOT, file));
    const problems = res.results.flatMap((r) =>
      r.messages.map((m) => `${file}:${m.line}:${m.column} [${m.ruleId}] ${m.message}`),
    );
    assert.equal(problems.length, 0, `html-validate meldet ${problems.length} Fehler:\n  - ${problems.join('\n  - ')}`);
  });
}
