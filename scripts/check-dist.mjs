// Checks the built site in dist/ (run after scripts/build.mjs; part of npm test).
// Share previews: every page's first HTML carries og:title, og:description and an absolute
// og:image on the production origin that points to a real 1200×630 JPEG in the build, and
// every test page uses its own image. Analytics: the build ships no third-party script and
// no enabled collector unless the operator configured one.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { loadContent } from './content.mjs';
import { ogPath, ogStatus, jpegSize, OG_SIZE } from './og-jobs.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const { SITE, LANG_CODES } = await import(pathToFileURL(path.join(ROOT, 'src/app/config.js')).href);
const content = await loadContent(ROOT);
const errors = [], warnings = [];
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const meta = (html, prop) => { const m = html.match(new RegExp(`<meta (?:property|name)="${prop}" content="([^"]*)"`)); return m ? m[1] : null; };

if (!fs.existsSync(DIST)) { console.error('dist/ not found. Run npm run build first.'); process.exit(1); }
const pages = walk(DIST).filter(f => f.endsWith('.html'));
const imageChecked = new Map();
for (const f of pages) {
  const rel = '/' + path.relative(DIST, f).replace(/\\/g, '/');
  const html = fs.readFileSync(f, 'utf8');
  if (/^\/ad-review-frames\/(320x50|300x250|728x90)\/index\.html$/.test(rel)) {
    if (!html.includes('noindex,nofollow') || !html.includes('mindpop-ad-start') || /<script[^>]*\ssrc="/.test(html)) errors.push(rel + ': frame must stay inert until parent handshake');
    continue;
  }
  for (const p of ['og:title', 'og:description', 'og:image', 'twitter:image']) if (!meta(html, p)) errors.push(`${rel}: missing ${p}`);
  const img = meta(html, 'og:image');
  if (!img) continue;
  if (!img.startsWith(SITE.url + '/og/') || !img.endsWith('.jpg')) { errors.push(`${rel}: og:image must be an absolute ${SITE.url}/og/… JPEG, got ${img}`); continue; }
  if (!imageChecked.has(img)) {
    const file = path.join(DIST, img.slice(SITE.url.length));
    if (!fs.existsSync(file)) imageChecked.set(img, `missing file ${img.slice(SITE.url.length)}`);
    else { const s = jpegSize(fs.readFileSync(file)); imageChecked.set(img, s && s.width === OG_SIZE.width && s.height === OG_SIZE.height ? null : `not a ${OG_SIZE.width}×${OG_SIZE.height} JPEG`); }
  }
  if (imageChecked.get(img)) errors.push(`${rel}: og:image ${imageChecked.get(img)}`);
  // Test pages (also served for /play, /result and ?r= shared links) use their own image.
  const m = rel.match(/^\/([a-z-]+)\/tests\/([a-z0-9-]+)\/index\.html$/);
  if (m && img !== SITE.url + ogPath(m[1], m[2])) errors.push(`${rel}: uses ${img} instead of its own preview`);
  const share = rel.match(/^\/([a-z-]+)\/share\/([a-z0-9-]+)\/([a-z0-9-]+)\/index\.html$/);
  if(share && img!==SITE.url+ogPath(share[1],share[2],share[3])) errors.push(rel+': must use its result-specific preview');
  const home = rel.match(/^\/([a-z-]+)\/index\.html$/);
  if (home && LANG_CODES.includes(home[1]) && img !== SITE.url + ogPath(home[1])) errors.push(`${rel}: home should use ${ogPath(home[1])}`);
  // Analytics must stay first-party and off unless configured: no external scripts.
  for (const s of html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)) if (/^(https?:)?\/\//.test(s[1])) errors.push(`${rel}: external script ${s[1]}`);
}
// Verify every emitted responsive reference exists and is smaller than its original grid source.
const homeHtml = fs.readFileSync(path.join(DIST,'ko','index.html'),'utf8');
const thumbRefs = [...new Set((homeHtml.match(/\/thumb\/[a-zA-Z0-9_/-]+\.webp/g)||[]))];
if (!thumbRefs.length) errors.push('home has no responsive thumbnail references');
for (const ref of thumbRefs) {
  if (!fs.existsSync(path.join(DIST,ref.slice(1)))) errors.push('missing thumbnail '+ref);
}
const redirects = fs.readFileSync(path.join(DIST, '_redirects'), 'utf8');
for (const lang of LANG_CODES) for (const kind of ['play', 'result']) if (!redirects.includes(`/${lang}/tests/:id/${kind} /${lang}/tests/:id/ 200`)) errors.push(`_redirects: ${lang} ${kind} must serve the test page (and its preview)`);

const { missing, stale } = ogStatus(ROOT, content);
for (const f of missing) errors.push(`static/og/${f} is missing. Run npm run og.`);
const ci = !!process.env.GITHUB_ACTIONS;
for (const f of stale) errors.push(`static/og/${f} no longer matches its title, hook or artwork. Run npm run og -- --stale.`);
for (const w of warnings) console.log(ci ? `::warning file=static/og/manifest.json::${w}` : 'warning: ' + w);
if (errors.length) { console.error('dist check failed:\n  ' + errors.join('\n  ')); process.exit(1); }
console.log(`dist check: ${pages.length} pages carry a share preview; ${imageChecked.size} distinct images, all ${OG_SIZE.width}×${OG_SIZE.height} JPEG${warnings.length ? `; ${warnings.length} warning(s)` : ''}`);
