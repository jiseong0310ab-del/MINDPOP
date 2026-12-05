// Social preview images (og:image): which files exist and what each one is made from.
// Shared by the generator (scripts/og.mjs, needs Playwright + Noto CJK fonts) and the
// checks that run without a browser (tests, scripts/check-dist.mjs, Cloudflare build).
//
// Images are committed under static/og/ because the Cloudflare Pages build has no browser.
// static/og/manifest.json stores a fingerprint of each image's inputs (title, hook, artwork,
// renderer), so a check can tell when an image no longer matches the current content.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { outcomes } from '../src/app/love-edition.js';

export const OG_DIR = 'static/og';
export const OG_EXT = 'jpg';
export const OG_SIZE = { width: 1200, height: 630 };

/** Site path of the preview for a page: the test's own image, or the language's home image. */
export const ogPath = (lang, testId, resultId) => `/og/${lang}/${testId || 'home'}${resultId ? '/'+resultId : ''}.${OG_EXT}`;

function artBytes(root, ART_FILES, art) {
  if (!art?.image) return Buffer.from(JSON.stringify(art || null)); // vector fallback is drawn from the cover spec
  return ART_FILES.get(art.image.slice(5)) || fs.readFileSync(path.join(root, 'static', art.image));
}

/** Every preview image with the fingerprint of what it shows. */
export function ogJobs(root, { TESTS, LOCALES, ART_FILES }) {
  const renderer = fs.readFileSync(path.join(root, 'scripts/og.mjs'));
  const logo = fs.readFileSync(path.join(root,'static/favicon.svg'));
  const fp = (...parts) => { const h = crypto.createHash('sha256'); for (const p of parts) h.update(typeof p === 'string' ? p : p).update('\0'); return h.digest('hex').slice(0, 16); };
  const jobs = [];
  for (const lang of Object.keys(LOCALES)) {
    const L = LOCALES[lang];
    const homeCast = TESTS.slice(0, 4);
    jobs.push({ file: ogPath(lang).slice(4), lang, test: null, title: L.ui.meta.homeTitle, sub: L.ui.meta.homeDesc,
      hash: fp(renderer, logo, lang, L.ui.meta.homeTitle, L.ui.meta.homeDesc, ...homeCast.map(t => artBytes(root, ART_FILES, t.cover))) });
    for (const t of TESTS) {
      const T = L.tests[t.id];
      jobs.push({ file: ogPath(lang, t.id).slice(4), lang, test: t, title: T.title, sub: T.hook,
        hash: fp(renderer, logo, lang, t.cat, T.title, T.hook, artBytes(root, ART_FILES, t.cover)) });
      for(const r of outcomes(t)) {
        const R=T.r[r.id];
        jobs.push({file:ogPath(lang,t.id,r.id).slice(4),lang,test:t,outcome:r,title:R.name,sub:R.line,
          hash:fp(renderer,logo,lang,t.cat,R.name,R.line,T.short,artBytes(root,ART_FILES,r.art))});
      }
    }
  }
  return jobs;
}

export function readManifest(root) {
  try { return JSON.parse(fs.readFileSync(path.join(root, OG_DIR, 'manifest.json'), 'utf8')); } catch { return { files: {} }; }
}

/** Compare committed images with the current content. */
export function ogStatus(root, content) {
  const manifest = readManifest(root);
  const missing = [], stale = [];
  for (const j of ogJobs(root, content)) {
    if (!fs.existsSync(path.join(root, OG_DIR, j.file))) missing.push(j.file);
    else if (manifest.files?.[j.file] !== j.hash) stale.push(j.file);
  }
  return { missing, stale };
}

/** Width and height from a JPEG's SOF segment (no dependencies). */
export function jpegSize(buf) {
  if (buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  for (let i = 2; i < buf.length - 9;) {
    if (buf[i] !== 0xff) { i++; continue; }
    const m = buf[i + 1], len = buf.readUInt16BE(i + 2);
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
    i += 2 + len;
  }
  return null;
}
