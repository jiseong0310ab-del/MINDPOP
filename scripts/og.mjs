// Build 1200×630 localized social previews (og:image) using the existing character art.
// Development-only: needs Playwright and Noto CJK fonts (fonts-noto-cjk). The output is
// committed under static/og/ because the Cloudflare Pages build has no browser.
//   npm run og            regenerate every image
//   npm run og -- --stale only images that are missing or no longer match the content
import { chromium } from 'playwright';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadContent } from './content.mjs';
import { ogJobs, readManifest, OG_DIR, OG_SIZE } from './og-jobs.mjs';
import { characterSVG } from '../src/app/character.js';
import { CATS } from '../src/app/config.js';
import { esc } from '../src/app/views/common.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const content = await loadContent(root);
const { TESTS, ART_FILES, LOCALES } = content;
const logo = 'data:image/svg+xml;base64,' + (await readFile(path.join(root,'static/favicon.svg'))).toString('base64');
const onlyStale = process.argv.includes('--stale');
const manifest = readManifest(root);
const jobs = ogJobs(root, content).filter(j => !onlyStale || manifest.files?.[j.file] !== j.hash || !fs.existsSync(path.join(root, OG_DIR, j.file)));
// Han characters differ by region; pick the matching Noto CJK face first.
const FONT = { ko: 'Noto Sans CJK KR', ja: 'Noto Sans CJK JP', 'zh-hans': 'Noto Sans CJK SC', 'zh-hant': 'Noto Sans CJK TC', en: 'Noto Sans CJK KR' };

const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage({ viewport: OG_SIZE, deviceScaleFactor: 1 });
  const artFor = async (t, i) => {
    if (t.cover.image) {
      const ext = t.cover.image.split('.').pop().toLowerCase(); const mime = ext === 'jpg' || ext === 'jpeg' ? 'jpeg' : ext;
      const data = ART_FILES.get(t.cover.image.slice(5)) || await readFile(path.join(root, 'static', t.cover.image));
      return '<img alt="" src="data:image/' + mime + ';base64,' + data.toString('base64') + '">';
    }
    return characterSVG(t.cover, { forceVector: true, uid: 'og' + i });
  };
  for (const j of jobs) {
    const c = j.test ? CATS[j.test.cat] : null;
    const dark = !!c?.dark, accent = c?.c1 || '#7656ff', bg = c?.bg || '#e9e3ff', ink = dark ? '#f8f4ff' : '#211933';
    const art = j.test ? await artFor(j.outcome ? {...j.test,cover:j.outcome.art} : j.test, 1) : (await Promise.all(TESTS.slice(0, 4).map(artFor))).join('');
    await page.setContent('<!doctype html><html lang="' + esc(j.lang) + '"><meta charset="utf-8"><style>*{box-sizing:border-box}body{margin:0;font-family:Arial,"' + FONT[j.lang] + '","Noto Sans CJK KR",sans-serif;background:' + bg + ';color:' + ink + '}main{height:630px;padding:58px 64px;display:grid;grid-template-columns:630px 1fr;gap:12px;position:relative;overflow:hidden}main:before{content:"";position:absolute;inset:18px;border:1px solid ' + (dark ? '#ffffff33' : '#21193322') + ';border-radius:30px;pointer-events:none}.logo{display:flex;align-items:center;gap:12px;font-size:38px;font-weight:800;letter-spacing:0}.logo img{width:49px;height:49px}.logo b{color:' + accent + '}.tag{margin:42px 0 10px;font-size:17px;font-weight:bold;letter-spacing:3px;color:' + (dark ? '#d8ccff' : '#675280') + '}h1{margin:0;font-weight:850;font-size:55px;line-height:1.18;letter-spacing:0;overflow-wrap:anywhere}p{margin:22px 0;font-size:23px;line-height:1.4;opacity:.85}h1,p{line-break:strict;' + (j.lang === 'ko' ? 'word-break:keep-all' : '') + '}footer{position:absolute;bottom:55px;left:64px;font-size:19px;font-weight:bold}.art{display:grid;align-content:center;justify-content:center;position:relative;isolation:isolate}.art:before{content:"";position:absolute;width:400px;height:400px;border-radius:50%;background:' + accent + ';opacity:.25;left:50%;top:50%;transform:translate(-50%,-50%);z-index:-1}.art svg,.art img{display:block;width:415px;height:456px;object-fit:contain}.cast{grid-template-columns:190px 190px;gap:0}.cast svg,.cast img{width:190px;height:209px;object-fit:contain}</style><main><div><div class="logo"><img src="' + logo + '" alt=""><span>mind<b>pop.</b></span></div><div class="tag">' + esc(j.outcome ? LOCALES[j.lang].tests[j.test.id].short : LOCALES[j.lang].ui.home.featured) + '</div><h1>' + esc(j.title) + '</h1><p>' + esc(j.sub) + '</p></div><div class="art ' + (j.test ? '' : 'cast') + '">' + art + '</div><footer>FREE · MINDPOP</footer></main></html>');
    await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode().catch(() => {}))); const h = document.querySelector('h1'), p = document.querySelector('main p'), f = document.querySelector('footer'); for (let size = 55; size > 30 && p.getBoundingClientRect().bottom > f.getBoundingClientRect().top - 20; size -= 2) h.style.fontSize = size + 'px'; if (p.getBoundingClientRect().bottom > f.getBoundingClientRect().top - 12) { p.style.fontSize = '19px'; p.style.display = '-webkit-box'; p.style.webkitLineClamp = '3'; p.style.webkitBoxOrient = 'vertical'; p.style.overflow = 'hidden'; } });
    const file = path.join(root, OG_DIR, j.file);
    await mkdir(path.dirname(file), { recursive: true });
    await page.screenshot({ path: file, type: 'jpeg', quality: 82 });
    manifest.files = { ...manifest.files, [j.file]: j.hash };
  }
  // Drop entries for images that are no longer produced (e.g. a removed test).
  const current = new Set(ogJobs(root, content).map(j => j.file));
  manifest.files = Object.fromEntries(Object.entries(manifest.files || {}).filter(([f]) => current.has(f)).sort(([a], [b]) => a.localeCompare(b)));
  await writeFile(path.join(root, OG_DIR, 'manifest.json'), JSON.stringify({ note: 'Fingerprints of each image\'s inputs. Regenerate with npm run og.', files: manifest.files }, null, 1) + '\n');
  console.log(`Generated ${jobs.length} social preview image(s)${onlyStale ? ' (missing or stale only)' : ''}`);
} finally { await browser.close(); }
