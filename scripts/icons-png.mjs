// Renders static/favicon.svg to the PNG icons (apple-touch-icon, 192, 512) with the
// pre-installed Chromium. Run once after changing the mark: node scripts/icons-png.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const svg = fs.readFileSync(path.join(root, 'static/favicon.svg'), 'utf8');
const b = await chromium.launch();
for (const [file, size, pad] of [['apple-touch-icon.png', 180, 0], ['icon-192.png', 192, 0], ['icon-512.png', 512, 0]]) {
  const p = await b.newPage({ viewport: { width: size, height: size } });
  // full-bleed square background so iOS/Android masks look right
  await p.setContent(`<html><body style="margin:0;background:#6a48f0"><div style="width:${size}px;height:${size}px;padding:${pad}px;box-sizing:border-box">${svg.replace('rx="22"', 'rx="0"').replace('<svg ', `<svg width="${size}" height="${size}" `)}</div></body></html>`);
  await p.screenshot({ path: path.join(root, 'static', file) });
  await p.close();
}
await b.close();
console.log('icons written');
