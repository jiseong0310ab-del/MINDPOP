// Loads test structures and per-language locale files.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export async function loadContent(root) {
  const imp = p => import(pathToFileURL(path.join(root, p)).href);
  const { TESTS } = await imp('content/tests/index.js');
  const { LANGS } = await imp('src/app/config.js');
  const LOCALES = {};
  for (const { code } of LANGS) {
    const dir = path.join(root, 'content/locales', code);
    const ui = fs.existsSync(path.join(dir, 'ui.js')) ? (await imp(`content/locales/${code}/ui.js`)).default : null;
    const tests = {};
    for (const t of TESTS) {
      const f = path.join(dir, t.id + '.js');
      if (fs.existsSync(f)) tests[t.id] = (await imp(`content/locales/${code}/${t.id}.js`)).default;
    }
    LOCALES[code] = { ui, tests };
  }
  return { TESTS, LOCALES };
}
