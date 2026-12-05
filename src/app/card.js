// High-resolution PNG cards (feed 1080×1350, story 1080×1920) drawn on canvas.
// Layout mirrors the on-screen .rcard. Text is measured and wrapped per language so it
// never overflows; long text shrinks, then truncates with an ellipsis as a last resort.
import { CATS } from './config.js';
import { artFit } from './character.js';

const FONTS = {
  ko: '"Apple SD Gothic Neo","Pretendard","Noto Sans KR","Malgun Gothic",system-ui,sans-serif',
  en: '-apple-system,BlinkMacSystemFont,"SF Pro Display","Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif',
  ja: '"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP","Yu Gothic","Meiryo",system-ui,sans-serif',
  'zh-hans': '"PingFang SC","Noto Sans SC","Microsoft YaHei","Source Han Sans SC",system-ui,sans-serif',
  'zh-hant': '"PingFang TC","Noto Sans TC","Microsoft JhengHei","Source Han Sans TC",system-ui,sans-serif',
};
const CLOSE = '、。，．,.!！?？」』）)】〕〉》ー〜…·:：;；%”’';
const OPEN = '「『（(【〔〈《“‘';
// Latin and Hangul words stay whole (Korean wraps between words, like CSS keep-all);
// Chinese and Japanese break between characters.
const TOKEN = /[A-Za-z0-9À-ÿ'’\-\u1100-\u11FF\u3130-\u318F\uAC00-\uD7A3]+[.,!?:;)~”’…]*|\s+|./gu;

/** Break text into lines that fit maxW. A word wider than the whole line is split by character. */
export function wrapLines(ctx, text, maxW) {
  const tokens = [];
  for (const m of String(text).matchAll(TOKEN)) tokens.push(m[0]);
  const lines = []; let line = '';
  for (let i = 0; i < tokens.length; i++) {
    const tk = tokens[i];
    if (/^\s+$/.test(tk)) { if (line) line += ' '; continue; }
    if (tk.length > 1 && ctx.measureText(tk).width > maxW) { tokens.splice(i + 1, 0, ...[...tk]); continue; }
    const next = line + tk;
    if (ctx.measureText(next).width <= maxW || !line.trim()) { line = next; continue; }
    // kinsoku: don't start a line with closing punctuation; don't end with opening.
    if (CLOSE.includes(tk)) { line = next; continue; }
    let carry = '';
    if (OPEN.includes(line.slice(-1))) { carry = line.slice(-1); line = line.slice(0, -1); }
    lines.push(line.trimEnd()); line = carry + tk;
  }
  if (line.trim()) lines.push(line.trim());
  return lines;
}

function fit(ctx, text, { maxW, maxLines, size, min, weight = 800, family }) {
  let s = size, lines;
  for (; s >= min; s -= 2) {
    ctx.font = `${weight} ${s}px ${family}`;
    lines = wrapLines(ctx, text, maxW);
    if (lines.length <= maxLines && lines.every(l => ctx.measureText(l).width <= maxW)) return { size: s, lines };
  }
  ctx.font = `${weight} ${min}px ${family}`;
  lines = wrapLines(ctx, text, maxW).slice(0, maxLines);
  if (!lines.length) return { size: min, lines: [''] };
  lines = lines.map((line, i) => { const needsEllipsis = ctx.measureText(line).width > maxW || (i === maxLines - 1 && wrapLines(ctx, text, maxW).length > maxLines); if (!needsEllipsis) return line; while (line && ctx.measureText(line + '…').width > maxW) line = line.slice(0, -1); return line + '…'; });
  return { size: min, lines };
}

function drawLines(ctx, fitted, x, y, lh, opts = {}) {
  ctx.textAlign = opts.align || 'center';
  fitted.lines.forEach((l, i) => ctx.fillText(l, x, y + i * fitted.size * lh));
  return y + fitted.lines.length * fitted.size * lh;
}

function loadSVG(svg, w, h) {
  return new Promise((res, rej) => {
    const sized = svg.replace('<svg ', `<svg width="${w}" height="${h}" `);
    const img = new Image();
    img.onload = () => res(img); img.onerror = rej;
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(sized);
  });
}

async function loadArt(svg, imagePath, w, h) {
  if (imagePath) {
    try {
      const url = new URL(imagePath, location.origin);
      if (url.origin !== location.origin) throw new Error('Only local artwork is allowed');
      return await new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => { img.raster = true; resolve(img); }; img.onerror = reject; img.src = url.href;
      });
    } catch { /* Keep the original vector as a fallback. */ }
  }
  return loadSVG(svg, w, h);
}
/** Draws art centred in the box. Raster characters get the same size and baseline as on
 * screen (artFit); the vector fallback is drawn as is. */
function containArt(ctx, img, x, y, w, h, box) {
  const ratio = Math.min(w / img.naturalWidth, h / img.naturalHeight);
  let iw = img.naturalWidth * ratio, ih = img.naturalHeight * ratio, ix = x + (w - iw) / 2, iy = y + (h - ih) / 2;
  const f = img.raster ? artFit(box) : null;
  if (f) { const cx = ix + iw / 2 + f.x * iw, cy = iy + ih / 2 + f.y * ih; iw *= f.s; ih *= f.s; ix = cx - iw / 2; iy = cy - ih / 2; }
  ctx.drawImage(img, ix, iy, iw, ih);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

function background(ctx, W, H, cat) {
  const c = CATS[cat];
  ctx.fillStyle = c.dark ? '#312140' : c.c2;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = c.dark ? '#ffffff26' : '#ffffffb0';
  ctx.lineWidth = 3;
  roundRect(ctx, 26, 26, W - 52, H - 52, 42); ctx.stroke();
}

async function brand(ctx, x, y, size, ink, accent, family) {
  // Same mascot asset as the site header. A failed image load must not block export.
  if (typeof location !== 'undefined') {
    try {
      const mark = await loadArt('', '/favicon.svg', 64, 64);
      const side = size * 1.08;
      ctx.drawImage(mark, x, y - side * .82, side, side);
      x += side + size * .18;
    } catch { /* The wordmark is still readable without the icon. */ }
  }
  ctx.textAlign = 'left';
  ctx.font = `800 ${size}px ui-rounded,"SF Pro Rounded","Avenir Next",${FONTS.en}`;
  ctx.fillStyle = ink; ctx.fillText('mind', x, y);
  const w = ctx.measureText('mind').width;
  ctx.fillStyle = ink === '#f4efff' ? '#c1a6ff' : '#7437d5';
  ctx.fillText('pop.', x + w + size * .025, y);
  return w + ctx.measureText('pop.').width;
}

function pill(ctx, text, xRight, y, size, bg, fg, family) {
  ctx.font = `700 ${size}px ${family}`;
  const w = ctx.measureText(text).width + size * 1.6, h = size * 1.9;
  roundRect(ctx, xRight - w, y - h * 0.68, w, h, h / 2); ctx.fillStyle = bg; ctx.fill();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.fillText(text, xRight - w / 2, y);
}

/**
 * d = { lang, cat, svg, testTitle, catName, name, line, score, tagline, host, cta, format }
 */
export async function drawResultCard(d) {
  const story = d.format === 'story';
  const W = 1080, H = story ? 1920 : 1350;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  const fam = FONTS[d.lang] || FONTS.en;
  const c = CATS[d.cat];
  const ink = c.dark ? '#f4efff' : '#1d1830', sub = c.dark ? '#cfc6ef' : '#4a4560';
  try { await document.fonts.ready; } catch { /* ignore */ }
  background(ctx, W, H, d.cat);
  const pad = 80;
  const top = story ? 150 : 110;
  await brand(ctx, pad, top, story ? 58 : 50, ink, c.dark ? c.c2 : c.c1, fam);
  pill(ctx, d.catName.toUpperCase(), W - pad, top - 8, story ? 30 : 26, c.dark ? '#ffffff1f' : '#ffffffcc', c.dark ? c.c2 : c.deep, fam);

  ctx.fillStyle = sub;
  const tFit = fit(ctx, d.testTitle, { maxW: W - pad * 2, maxLines: 2, size: story ? 40 : 34, min: 26, weight: 600, family: fam });
  let y = drawLines(ctx, tFit, W / 2, top + (story ? 110 : 84), 1.35);

  // Reserve the title, quote, and footer before sizing artwork. All five locales
  // and both export formats share the same bounded vertical layout.
  const nFit = fit(ctx, d.name, { maxW: W - pad * 2, maxLines: 2, size: story ? 90 : 70, min: 46, weight: 900, family: fam });
  const lFit = fit(ctx, '“' + d.line + '”', { maxW: W - pad * 2 - 40, maxLines: story ? 4 : 3, size: story ? 46 : 38, min: 28, weight: 600, family: fam });
  const cy = y + (story ? 30 : 12);
  const footerLimit = H - (story ? 240 : 175);
  const scoreSpace = d.score ? 82 : 20;
  const titleSpace = nFit.lines.length * nFit.size * 1.18;
  const quoteSpace = lFit.lines.length * lFit.size * 1.4;
  const artH = Math.max(100, Math.min(story ? 820 : 600, footerLimit - cy - scoreSpace - titleSpace - quoteSpace - 66));
  const artW = Math.min(W - pad * 2, artH / 1.1);
  // Thin elliptical rings match the on-screen collectible poster.
  if (typeof ctx.ellipse === 'function') {
    ctx.strokeStyle = c.dark ? '#ffffff40' : '#ffffffc0'; ctx.lineWidth = 3;
    for (const angle of [-0.44,0.56]) {
      ctx.beginPath(); ctx.ellipse(W/2,cy+artH/2,Math.min(W*.40,artH*.65),artH*.34,angle,0,Math.PI*2); ctx.stroke();
    }
  }
  try {
    const img = await loadArt(d.svg, d.imagePath, artW * 2, artH * 2);
    containArt(ctx, img, (W - artW) / 2, cy, artW, artH, d.box);
  } catch { /* card remains usable without art */ }
  y = cy + artH + 26;
  if (d.score) {
    ctx.font = `800 34px ${fam}`;
    const w = ctx.measureText(d.score).width + 56, h = 60;
    roundRect(ctx, (W - w) / 2, y, w, h, h / 2); ctx.fillStyle = c.dark ? c.c2 : c.deep; ctx.fill();
    ctx.fillStyle = c.dark ? '#20172d' : '#fff'; ctx.textAlign = 'center'; ctx.fillText(d.score, W / 2, y + 42);
    y += 82;
  } else y += 20;
  ctx.font = `900 ${nFit.size}px ${fam}`; ctx.fillStyle = ink;
  y = drawLines(ctx, nFit, W / 2, y + nFit.size * .82, 1.18);
  ctx.font = `600 ${lFit.size}px ${fam}`; ctx.fillStyle = sub;
  drawLines(ctx, lFit, W / 2, y + 14, 1.4);

  // footer
  const fy = H - (story ? 140 : 80);
  if (story) {
    ctx.font = `700 34px ${fam}`;
    const w = ctx.measureText(d.cta).width + 90, h = 86;
    roundRect(ctx, (W - w) / 2, fy - 70, w, h, 43); ctx.fillStyle = c.dark ? '#ffffff' : '#1d1830'; ctx.fill();
    ctx.fillStyle = c.dark ? '#1d1830' : '#ffffff'; ctx.textAlign = 'center'; ctx.fillText(d.cta, W / 2, fy - 16);
    ctx.fillStyle = sub; ctx.font = `600 28px ${FONTS.en}`; ctx.fillText(d.host, W / 2, fy + 70);
  } else {
    ctx.strokeStyle = c.dark ? '#ffffff22' : '#1d183014'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(pad, fy - 56); ctx.lineTo(W - pad, fy - 56); ctx.stroke();
    ctx.fillStyle = sub; ctx.font = `600 28px ${fam}`; ctx.textAlign = 'left'; ctx.fillText(d.tagline, pad, fy);
    ctx.textAlign = 'right'; ctx.font = `700 28px ${FONTS.en}`; ctx.fillText(d.host, W - pad, fy);
  }
  return cv;
}

export const canvasToBlob = cv => new Promise((res, rej) => cv.toBlob(b => (b ? res(b) : rej(new Error('toBlob failed'))), 'image/png'));

/**
 * "나 사용설명서" export: one row per completed test with its art, name and one-liner.
 * A personal record of results actually received, not a composite personality label.
 * d = { lang, eyebrow, title, sub, note, rows:[{ test, result, line, score, svg, imagePath, box }], host }
 */
export async function drawHistoryCard(d) {
  const W = 1080, pad = 64, rowH = 168, gap = 16, top = 330;
  const H = Math.max(1080, top + d.rows.length * (rowH + gap) + 150);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d'), fam = FONTS[d.lang] || FONTS.en;
  try { await document.fonts.ready; } catch { /* ignore */ }
  const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#f4f0ff'); g.addColorStop(0.55, '#f7f2ff'); g.addColorStop(1, '#ffe9f1');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  await brand(ctx, pad, 100, 44, '#1d1830', '#6d4aff', fam);
  if (d.eyebrow) pill(ctx, d.eyebrow, W - pad, 92, 26, '#1d1830', '#ffffff', fam);
  ctx.fillStyle = '#1d1830';
  const tf = fit(ctx, d.title, { maxW: W - pad * 2, maxLines: 1, size: 84, min: 52, weight: 900, family: fam });
  drawLines(ctx, tf, pad, 210, 1.1, { align: 'left' });
  ctx.fillStyle = '#5b5470';
  const sf = fit(ctx, d.sub || '', { maxW: W - pad * 2, maxLines: 2, size: 34, min: 24, weight: 600, family: fam });
  drawLines(ctx, sf, pad, 268, 1.35, { align: 'left' });
  const imgs = await Promise.all(d.rows.map(r => (r.svg || r.imagePath ? loadArt(r.svg, r.imagePath, 280, 300).catch(() => null) : null)));
  d.rows.forEach((r, i) => {
    const y = top + i * (rowH + gap), artW = 132, tx = pad + 28 + artW + 24, maxW = W - pad - 28 - tx;
    roundRect(ctx, pad, y, W - pad * 2, rowH, 28); ctx.fillStyle = '#ffffff'; ctx.fill();
    if (imgs[i]) containArt(ctx, imgs[i], pad + 22, y + 12, artW, rowH - 24, r.box);
    ctx.fillStyle = '#7a7290';
    drawLines(ctx, fit(ctx, r.test + (r.score ? ' · ' + r.score : ''), { maxW, maxLines: 1, size: 26, min: 18, weight: 600, family: fam }), tx, y + 46, 1.1, { align: 'left' });
    ctx.fillStyle = '#1d1830';
    drawLines(ctx, fit(ctx, r.result, { maxW, maxLines: 1, size: 42, min: 24, weight: 800, family: fam }), tx, y + 96, 1.1, { align: 'left' });
    if (r.line) {
      ctx.fillStyle = '#5b5470';
      drawLines(ctx, fit(ctx, r.line, { maxW, maxLines: 1, size: 27, min: 18, weight: 500, family: fam }), tx, y + 140, 1.1, { align: 'left' });
    }
  });
  ctx.fillStyle = '#7a7290'; ctx.font = `500 24px ${fam}`; ctx.textAlign = 'left';
  if (d.note) ctx.fillText(d.note, pad, H - 70);
  ctx.textAlign = 'right'; ctx.font = `700 26px ${FONTS.en}`; ctx.fillText(d.host, W - pad, H - 70);
  return cv;
}
