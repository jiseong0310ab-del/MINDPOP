import { addRelationshipEdition } from '../content/relationship/index.js';
// Loads test structures and per-language locale files.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { readArtBundle, duplicateArtSources } from './art-bundle.mjs';

export async function loadContent(root) {
  const imp = p => import(pathToFileURL(path.join(root, p)).href);
  const { TESTS: source } = await imp('content/tests/index.js');
  const TESTS = structuredClone(source);
  const ART_FILES = readArtBundle(root, TESTS);
  const dupes = duplicateArtSources(root, ART_FILES);
  if (dupes.length) throw Error('Artwork exists in both art-bundle.json and static/art. The bundle would silently win. Keep one source: ' + dupes.join(', '));
  // Automatic local art discovery. Vector definitions remain the fallback for locked
  // silhouettes and failed raster loads. Explicit overrides must exist on disk.
  const staticRoot = path.join(root, 'static');
  function attach(art, id, name) {
    if (!art) return;
    if (art.image) {
      if (!/^\/art\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.(?:webp|png|jpe?g)$/i.test(art.image) || (!ART_FILES.has(art.image.slice(5)) && !fs.existsSync(path.join(staticRoot, art.image)))) throw Error('Missing or invalid art path: ' + art.image);
      return;
    }
    for (const ext of ['webp', 'png', 'jpg', 'jpeg']) {
      const rel = `/art/${id}/${name}.${ext}`;
      if (ART_FILES.has(rel.slice(5)) || fs.existsSync(path.join(staticRoot, rel))) { art.image = rel; return; }
    }
  }
  // Where each raster character sits inside its frame (scripts/art-fit.mjs), so every view can
  // show characters at one size and on one baseline. Unknown or changed files keep their box
  // out; tests/art-fit.test.js reports them.
  const fitFile = path.join(root, 'content/art-fit.json');
  const FIT = fs.existsSync(fitFile) ? JSON.parse(fs.readFileSync(fitFile, 'utf8')).files : {};
  const fit = art => { const f = art?.image && FIT[art.image.slice(5)]; if (f) art.box = f.box; };
  for (const t of TESTS) {
    attach(t.cover, t.id, 'cover'); fit(t.cover);
    for (const r of t.results) { attach(r.art, t.id, r.id); fit(r.art); }
  }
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
  for (const [lang, locale] of Object.entries(LOCALES)) {
    const patches = (await imp('content/revisions/' + lang + '.js')).default;
    for (const [id, patch] of Object.entries(patches)) {
      const original = locale.tests[id];
      const revised = { ...original, ...patch, q: { ...original.q }, r: { ...original.r } };
      for (const key of ['q', 'r']) {
        for (const [item, fields] of Object.entries(patch[key] || {})) {
          revised[key][item] = { ...original[key][item], ...fields };
        }
      }
      locale.tests[id] = revised;
      (locale.legacy ??= {})[id] = original;
    }
  }
  const love = TESTS.find(t => t.id === "love");
  addRelationshipEdition(love, LOCALES);
  for (const result of love.relationship.results) { attach(result.art, love.id, result.id); fit(result.art); }
  return { TESTS, LOCALES, ART_FILES };
}
