// High-resolution PNG cards (feed 1080×1350, story 1080×1920) drawn on canvas.
// Layout mirrors the on-screen .rcard. Text is measured and wrapped per language so it
// never overflows; long text shrinks, then truncates with an ellipsis as a last resort.
import { CATS } from './config.js';

const FONTS = {
  ko: '"Apple SD Gothic Neo","Pretendard","Noto Sans KR","Malgun Gothic",system-ui,sans-serif',
  en: '-apple-system,BlinkMacSystemFont,"SF Pro Display","Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif',
  ja: '"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP","Yu Gothic","Meiryo",system-ui,sans-serif',
  'zh-hans': '"PingFang SC","Noto Sans SC","Microsoft YaHei","Source Han Sans SC",system-ui,sans-serif',
  'zh-hant': '"PingFang TC","Noto Sans TC","Microsoft JhengHei","Source Han Sans TC",system-ui,sans-serif',
};
const CLOSE = '、。，．,.!！?？」』）)】〕〉》ー〜…·:：;；%';
const OPEN = '「『（(【〔〈《“‘';

/** Break text into lines that fit maxW. CJK breaks between characters; Latin words stay whole. */
export function wrapLines(ctx, text, maxW) {
  const tokens = [];
  for (const m of String(text).matchAll(/[A-Za-z0-9À-ÿ'’\-]+[.,!?:;)]*|\s+|./gu)) tokens.push(m[0]);
  const lines = []; let line = '';
  for (let i = 0; i < tokens.length; i++) {
    const tk = tokens[i];
    if (/^\s+$/.test(tk)) { if (line) line += ' '; continue; }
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
    if (lines.length <= maxLines) return { size: s, lines };
  }
  ctx.font = `${weight} ${min}px ${family}`;
  lines = wrapLines(ctx, text, maxW).slice(0, maxLines);
  let last = lines[maxLines - 1];
  while (last && ctx.measureText(last + '…').width > maxW) last = last.slice(0, -1);
  lines[maxLines - 1] = last + '…';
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

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

function background(ctx, W, H, cat) {
  const c = CATS[cat];
  const g = ctx.createLinearGradient(0, 0, W, H);
  if (c.dark) { g.addColorStop(0, '#2a2147'); g.addColorStop(1, '#120e22'); }
  else { g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, c.bg); g.addColorStop(1, c.c2); }
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const blob = (x, y, r, col, a) => { const rg = ctx.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, col + a); rg.addColorStop(1, col + '00'); ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H); };
  blob(W * 0.85, H * 0.12, W * 0.55, c.c1, c.dark ? '55' : '33');
  blob(W * 0.1, H * 0.7, W * 0.6, c.c2, c.dark ? '33' : '55');
  // subtle dot grid
  ctx.fillStyle = c.dark ? '#ffffff10' : '#1d183010';
  for (let x = 40; x < W; x += 48) for (let y = 40; y < H; y += 48) { ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2); ctx.fill(); }
}

function brand(ctx, x, y, size, ink, accent, family) {
  ctx.textAlign = 'left'; ctx.font = `800 ${size}px ${FONTS.en}`;
  ctx.fillStyle = ink; ctx.fillText('mind', x, y);
  const w = ctx.measureText('mind').width;
  ctx.fillStyle = accent; ctx.fillText('pop', x + w, y);
  return w + ctx.measureText('pop').width;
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
  brand(ctx, pad, top, story ? 58 : 50, ink, c.dark ? c.c2 : c.c1, fam);
  pill(ctx, d.catName.toUpperCase(), W - pad, top - 8, story ? 30 : 26, c.dark ? '#ffffff1f' : '#ffffffcc', c.dark ? c.c2 : c.deep, fam);

  ctx.fillStyle = sub;
  const tFit = fit(ctx, d.testTitle, { maxW: W - pad * 2, maxLines: 2, size: story ? 40 : 34, min: 26, weight: 600, family: fam });
  let y = drawLines(ctx, tFit, W / 2, top + (story ? 110 : 84), 1.35);

  // character stage
  const artH = story ? 820 : 600, artW = artH / 1.1;
  const cy = y + (story ? 40 : 16);
  const glow = ctx.createRadialGradient(W / 2, cy + artH * 0.5, 10, W / 2, cy + artH * 0.5, artH * 0.55);
  glow.addColorStop(0, c.dark ? '#8a6bff55' : '#ffffffee'); glow.addColorStop(1, c.dark ? '#8a6bff00' : '#ffffff00');
  ctx.fillStyle = glow; ctx.fillRect(0, cy - 40, W, artH + 80);
  try { const img = await loadSVG(d.svg, artW * 2, artH * 2); ctx.drawImage(img, (W - artW) / 2, cy, artW, artH); } catch { /* card still works without art */ }
  y = cy + artH + (story ? 50 : 30);

  if (d.score) {
    ctx.font = `800 ${story ? 40 : 34}px ${fam}`;
    const w = ctx.measureText(d.score).width + 56, h = story ? 70 : 60;
    roundRect(ctx, (W - w) / 2, y - h * 0.72, w, h, h / 2); ctx.fillStyle = c.c1; ctx.fill();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(d.score, W / 2, y);
    y += story ? 90 : 76;
  } else y += story ? 40 : 30;

  ctx.fillStyle = ink;
  const nFit = fit(ctx, d.name, { maxW: W - pad * 2, maxLines: 2, size: story ? 96 : 80, min: 52, weight: 900, family: fam });
  y = drawLines(ctx, nFit, W / 2, y + nFit.size * 0.2, 1.18);
  ctx.fillStyle = sub;
  const lFit = fit(ctx, '“' + d.line + '”', { maxW: W - pad * 2 - 40, maxLines: story ? 4 : 3, size: story ? 50 : 42, min: 30, weight: 600, family: fam });
  drawLines(ctx, lFit, W / 2, y + (story ? 40 : 26), 1.4);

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

/** Collection profile card (4:5). d = { lang, title, level, sub, kws:[], svgs:[], host, tagline, n, total } */
export async function drawProfileCard(d) {
  const W = 1080, H = 1350;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  const fam = FONTS[d.lang] || FONTS.en;
  try { await document.fonts.ready; } catch { /* ignore */ }
  const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#f4f0ff'); g.addColorStop(0.5, '#ece6ff'); g.addColorStop(1, '#ffe7f0');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const pad = 80;
  brand(ctx, pad, 110, 50, '#1d1830', '#6d4aff', fam);
  pill(ctx, d.level, W - pad, 102, 26, '#ffffffcc', '#4b2fd6', fam);
  ctx.fillStyle = '#1d1830';
  const tf = fit(ctx, d.title, { maxW: W - pad * 2, maxLines: 2, size: 84, min: 54, weight: 900, family: fam });
  let y = drawLines(ctx, tf, W / 2, 250, 1.18);
  ctx.fillStyle = '#4a4560';
  const sf = fit(ctx, d.sub, { maxW: W - pad * 2, maxLines: 3, size: 36, min: 26, weight: 500, family: fam });
  y = drawLines(ctx, sf, W / 2, y + 30, 1.45);
  // keywords
  ctx.font = `700 32px ${fam}`;
  const kw = d.kws.map(k => '#' + k); let total = kw.reduce((a, k) => a + ctx.measureText(k).width + 56, -16);
  let x = (W - total) / 2; const ky = y + 50;
  for (const k of kw) { const w = ctx.measureText(k).width + 40; roundRect(ctx, x, ky - 42, w, 60, 30); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.fillStyle = '#4b2fd6'; ctx.textAlign = 'center'; ctx.fillText(k, x + w / 2, ky); x += w + 16; }
  // character grid (up to 15)
  const cols = 5, cell = 170, gx = (W - cols * cell) / 2, gy = ky + 60;
  const imgs = await Promise.all(d.svgs.slice(0, 15).map(s => loadSVG(s, cell * 2, cell * 2.2).catch(() => null)));
  imgs.forEach((img, i) => { if (img) ctx.drawImage(img, gx + (i % cols) * cell, gy + Math.floor(i / cols) * (cell * 1.05), cell, cell * 1.1); });
  ctx.fillStyle = '#4a4560'; ctx.font = `700 30px ${fam}`; ctx.textAlign = 'center';
  ctx.fillText(`${d.n} / ${d.total}`, W / 2, H - 150);
  ctx.font = `600 28px ${fam}`; ctx.textAlign = 'left'; ctx.fillText(d.tagline, pad, H - 80);
  ctx.textAlign = 'right'; ctx.font = `700 28px ${FONTS.en}`; ctx.fillText(d.host, W - pad, H - 80);
  return cv;
}

export const canvasToBlob = cv => new Promise((res, rej) => cv.toBlob(b => (b ? res(b) : rej(new Error('toBlob failed'))), 'image/png'));
