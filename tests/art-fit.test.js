// Characters are shown at one size and on one baseline from their measured visible area.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadContent } from '../scripts/content.mjs';
import { artFit, characterSVG } from '../src/app/character.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FIT = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/art-fit.json'), 'utf8')).files;
const { TESTS, ART_FILES } = await loadContent(ROOT);

test('every artwork has a current visible-area measurement', () => {
  for (const [name, bytes] of ART_FILES) {
    const sha = crypto.createHash('sha256').update(bytes).digest('hex').slice(0, 16);
    assert.ok(FIT[name], `${name} is not measured. Run node scripts/art-fit.mjs`);
    assert.equal(FIT[name].sha, sha, `${name} changed since it was measured. Run node scripts/art-fit.mjs`);
    const [x0, y0, x1, y1] = FIT[name].box;
    assert.ok(0 <= x0 && x0 < x1 && x1 <= 512 && 0 <= y0 && y0 < y1 && y1 <= 512, name);
  }
  assert.equal(Object.keys(FIT).length, ART_FILES.size, 'no measurements for removed artwork');
});

test('the catalog carries the box of every raster character', () => {
  for (const t of TESTS) for (const art of [t.cover, ...t.results.map(r => r.art)]) {
    if (art.image) assert.equal(art.box?.length, 4, art.image);
  }
});

test('fitted characters share one bottom line and stay inside the frame', () => {
  const edges = Object.values(FIT).map(({ box: [x0, y0, x1, y1] }) => {
    const f = artFit([x0, y0, x1, y1]), at = v => 256 + f.s * (v - 256);
    return { left: at(x0) + f.x * 512, right: at(x1) + f.x * 512, top: at(y0) + f.y * 512, bottom: at(y1) + f.y * 512, s: f.s };
  });
  for (const e of edges) {
    assert.ok(Math.abs(e.bottom - 0.95 * 512) < 0.01, 'bottom line');
    assert.ok(e.left >= 0.04 * 512 - 0.01 && e.right <= 0.96 * 512 + 0.01 && e.top >= 0.05 * 512 - 0.01, 'inside the frame');
    assert.ok(e.s <= 1.25, 'never enlarged more than 25%');
  }
  // The small ones (startup results) grow; edge-to-edge ones shrink slightly.
  assert.ok(artFit(FIT['startup/fixer.webp'].box).s > 1.15);
  assert.ok(artFit(FIT['brain/architect.webp'].box).s < 1);
});

test('the image tag carries the fit; vector art and boxless images are untouched', () => {
  const shadow = TESTS.find(t => t.id === 'shadow');
  assert.match(characterSVG(shadow.cover), /style="--as:[\d.]+;--ax:-?[\d.]+;--ay:-?[\d.]+"/);
  assert.doesNotMatch(characterSVG({ ...shadow.cover, box: undefined }), /--as/);
  assert.doesNotMatch(characterSVG(shadow.cover, { silhouette: true }), /--as/);
  assert.equal(artFit(null), null);
  assert.equal(artFit([10, 10, 10, 20]), null);
});
