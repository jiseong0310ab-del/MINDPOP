import { esc, rich, icon, tt, catVars, coverArt, href, langSelect } from './common.js';
import { CATS, langTag } from '../config.js';
import { choiceIds, hudState } from '../engine.js';
import { socialText } from '../social.js';

// ---------- puzzle visuals (language-neutral) ----------
const SHAPES = {
  circle: (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`,
  square: (x, y, r, f) => `<rect x="${x - r}" y="${y - r}" width="${r * 2}" height="${r * 2}" rx="${r * 0.25}" fill="${f}"/>`,
  triangle: (x, y, r, f) => `<path d="M${x} ${y - r}L${x + r} ${y + r * 0.8}H${x - r}Z" fill="${f}" stroke-linejoin="round"/>`,
  diamond: (x, y, r, f) => `<path d="M${x} ${y - r}L${x + r} ${y}L${x} ${y + r}L${x - r} ${y}Z" fill="${f}"/>`,
  star: (x, y, r, f) => { let d = ''; for (let i = 0; i < 10; i++) { const a = Math.PI / 5 * i - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; d += (i ? 'L' : 'M') + (x + Math.cos(a) * rr).toFixed(1) + ' ' + (y + Math.sin(a) * rr).toFixed(1); } return `<path d="${d}Z" fill="${f}"/>`; },
};
const FILL = { a: '#5b6cff', b: '#ff5c8a', c: '#12b886', d: '#ff9330', e: '#2b2140', o: 'none' };
/** cell spec: "circle:a:2" => shape:colour:count (count 1-4), or "?" */
export function cellSVG(spec, size = 64) {
  if (!spec || spec === '?') return `<svg viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true"><text x="32" y="44" text-anchor="middle" font-size="34" font-weight="800" fill="currentColor" opacity=".45">?</text></svg>`;
  const [shape, col = 'a', cnt = '1', rot = '0'] = spec.split(':');
  const n = Number(cnt); const f = FILL[col] || col;
  const pos = { 1: [[32, 32]], 2: [[20, 32], [44, 32]], 3: [[32, 18], [19, 44], [45, 44]], 4: [[20, 20], [44, 20], [20, 44], [44, 44]] }[n] || [[32, 32]];
  const r = n === 1 ? 20 : n === 2 ? 11 : 10;
  const draw = SHAPES[shape] || SHAPES.circle;
  const body = pos.map(([x, y]) => col === 'o' ? draw(x, y, r, 'none').replace('fill="none"', 'fill="none" stroke="#2b2140" stroke-width="3"') : draw(x, y, r, f)).join('');
  return `<svg viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true"><g transform="rotate(${rot} 32 32)">${body}</g></svg>`;
}

function puzzleVis(v, description) {
  if (!v) return '';
  if (v.type === 'seq') return `<div class="vis-seq">${v.items.map(x => `<span class="${x === '?' ? 'is-q' : ''}">${esc(x)}</span>`).join('')}</div>`;
  if (v.type === 'grid') return `<div class="vis-grid" style="--cols:${v.cols || 3}" role="img" aria-label="${esc(description)}">${v.cells.map(c => `<span class="${c === '?' ? 'is-q' : ''}">${cellSVG(c, 56)}</span>`).join('')}</div>`;
  if (v.type === 'row') return `<div class="vis-row" role="img" aria-label="${esc(description)}">${v.cells.map(c => `<span class="${c === '?' ? 'is-q' : ''}">${cellSVG(c, 52)}</span>`).join('<i>→</i>')}</div>`;
  if (v.type === 'boxes') return `<div class="vis-boxes">${v.items.map(x => `<span>${esc(x)}</span>`).join('')}</div>`;
  return '';
}

// ---------- memory boards ----------
export function board(ctx, b, cls = '', highlight = () => false) {
  const cols = b.cols || 3;
  const cells = [];
  for (let i = 0; i < (b.size || cols * cols); i++) {
    const it = b.items.find(x => x.at === i);
    cells.push(`<span class="mem-cell${it && highlight(it) ? ' review-hit' : ''}">${it ? `<span class="mem-item" style="--ic:${it.c || '#5b6cff'}">${icon(it.i)}<span class="sr-only">${esc(ctx.t('items.' + it.i))}</span></span>` : ''}</span>`);
  }
  return `<div class="mem-board ${cls}" style="--cols:${cols}">${cells.join('')}</div>`;
}
export function seqStrip(ctx, seq, highlight = () => false) {
  return `<ol class="mem-seq">${seq.map((it, i) => `<li class="${highlight(it) ? 'review-hit' : ''}" style="--ic:${it.c || '#5b6cff'};--d:${i}"><span class="mem-item">${icon(it.i)}</span><span class="sr-only">${esc(ctx.t('items.' + it.i))}</span></li>`).join('')}</ol>`;
}

// ---------- detect cards (ads, charts, posts) ----------
function detectCard(ctx, v, Q) {
  const c = Q.card || {};
  if (v.type === 'chart') {
    const max = Math.max(...v.bars), min = v.min ?? 0, h = 150;
    const bw = 60, gap = 34, w = v.bars.length * (bw + gap) + gap;
    const ticks = v.ticks || [min, max];
    const bars = v.bars.map((val, i) => { const bh = Math.max(6, (val - min) / (max - min || 1) * h); return `<rect x="${gap + i * (bw + gap)}" y="${170 - bh}" width="${bw}" height="${bh}" rx="8" fill="${i === v.bars.length - 1 ? '#ff5c8a' : '#5b6cff'}"/><text x="${gap + i * (bw + gap) + bw / 2}" y="${162 - bh}" text-anchor="middle" font-size="15" font-weight="700" fill="currentColor">${esc(v.labels ? v.labels[i] : val)}</text><text x="${gap + i * (bw + gap) + bw / 2}" y="192" text-anchor="middle" font-size="13" fill="currentColor" opacity=".7">${esc((c.x || [])[i] || '')}</text>`; }).join('');
    return `<figure class="mock mock-chart"><figcaption>${esc(c.title)}</figcaption><svg viewBox="0 0 ${w + 30} 200" role="img" aria-label="${esc(c.title)}"><g transform="translate(30 0)"><path d="M0 170H${w}" stroke="currentColor" opacity=".35"/>${ticks.map((tk, i) => `<text x="-6" y="${170 - (tk - min) / (max - min || 1) * h + 4}" text-anchor="end" font-size="11" fill="currentColor" opacity=".6">${esc(tk)}</text>`).join('')}${bars}</g></svg>${c.note ? `<p class="mock-note">${esc(c.note)}</p>` : ''}</figure>`;
  }
  if (v.type === 'ad') return `<figure class="mock mock-ad"><span class="mock-tag">${esc(c.tag || 'AD')}</span><p class="mock-head">${esc(c.title)}</p><p class="mock-body">${esc(c.body)}</p>${c.fine ? `<p class="mock-fine">${esc(c.fine)}</p>` : ''}${c.cta ? `<span class="mock-cta">${esc(c.cta)}</span>` : ''}</figure>`;
  if (v.type === 'post') return `<figure class="mock mock-post"><div class="mock-user"><span class="mock-ava">${icon(v.icon || 'user-round')}</span><b>${esc(c.user)}</b><small>${esc(c.meta || '')}</small></div><p class="mock-body">${esc(c.body)}</p>${c.stats ? `<p class="mock-stats">${icon('heart')}${esc(c.stats)}</p>` : ''}</figure>`;
  if (v.type === 'news') return `<figure class="mock mock-news"><span class="mock-src">${esc(c.src || '')}</span><p class="mock-head">${esc(c.title)}</p><p class="mock-body">${esc(c.body)}</p></figure>`;
  if (v.type === 'msg') return `<figure class="mock mock-msg"><span class="mock-src">${icon('message-circle')}${esc(c.src || '')}</span>${(c.lines || []).map(l => `<p class="bubble in">${esc(l)}</p>`).join('')}</figure>`;
  return '';
}

function choiceLabel(ctx, q, Q, cid) {
  const o = q.opts && q.opts[cid];
  if (o?.cell) return { cell: o.cell, text: Q[cid] };
  if (Q && Q[cid] != null) return { text: Q[cid] };
  if (o == null) return { text: cid };
  if (typeof o === 'string' || typeof o === 'number') return { text: String(o) };
  if (o.i) return { text: ctx.t('items.' + o.i), icon: o.i, color: o.c };
  if (o.color) return { text: ctx.t('colors.' + o.color), swatch: o.hex };
  return { text: String(o.n ?? cid) };
}

export function choicesHTML(ctx, test, q, Q, selected) {
  const ids = choiceIds(q);
  const labels = ids.map(cid => choiceLabel(ctx, q, Q, cid));
  // big-tile grid only for numbers/very short labels; words stay in a readable list
  const short = labels.every(l => !l.icon && (/^[\d\s/.,:%+-]+$/.test(l.text || '') || (l.text || '').length <= 4)) || labels.every(l => l.cell);
  const visual = labels.some(l => l.icon || l.swatch || l.cell);
  const cls = labels.every(l => l.cell) ? 'choices-cells' : visual ? 'choices-visual' : short ? 'choices-grid' : 'choices-list';
  return `<div class="choices ${cls}" role="group" aria-label="${esc(ctx.t('play.choose'))}">${ids.map((cid, i) => {
    const l = labels[i];
    const lead = l.cell ? `<span class="ccell">${cellSVG(l.cell, 48)}</span>` : l.icon ? `<span class="cicon" style="--ic:${l.color || 'var(--c1)'}">${icon(l.icon)}</span>` : l.swatch ? `<span class="cswatch" style="background:${l.swatch}"></span>` : `<span class="ckey" aria-hidden="true">${String.fromCharCode(65 + i)}</span>`;
    return `<button class="choice" type="button" data-choice="${cid}" aria-pressed="${selected === cid}">${lead}<span class="${l.cell ? 'sr-only' : 'clabel'}">${esc(l.text)}</span></button>`;
  }).join('')}</div>`;
}


/* Relationship edition only: each question is independent, not a continuation of the previous chat. */
export const LOVE_MESSAGE_IDS = new Set(['profile2', 'profile3', 'profile8', 'profile9', 'profile11', 'profile12']);
function loveBubble(sender, message, mine = false) {
  return `<p class="love-bubble ${mine ? 'love-out' : 'love-in'}"><span class="love-sender">${esc(sender)}</span><span>${esc(message)}</span></p>`;
}

/* Visual moods are language-neutral and tied to stable IDs, never to answer sides.
 * A cover cameo introduces the test once; the other episodes use neutral scene props.
 * Do not use result artwork here or visually suggest either answer. */
const LOVE_SITUATIONS = {
  profile1:  { mood:'afterglow', icon:'moon-star', detail:'sparkles', cover:true },
  profile4:  { mood:'weekend', icon:'calendar', detail:'clock' },
  profile5:  { mood:'concert', icon:'ticket', detail:'keyboard-music' },
  profile6:  { mood:'walk', icon:'footprints', detail:'moon' },
  profile7:  { mood:'celebrate', icon:'party-popper', detail:'sparkles' },
  profile10: { mood:'distance', icon:'globe', detail:'clock' },
  profile13: { mood:'tomorrow', icon:'sunrise', detail:'calendar' },
  profile14: { mood:'moving', icon:'map', detail:'house' },
  profile15: { mood:'photos', icon:'camera', detail:'lock' },
};
function loveSituation(q, scene) {
  const v = LOVE_SITUATIONS[q.id];
  if (!v) return `<div class="love-scene love-situation">${scene}</div>`;
  const cameo = v.cover ? '<img class="love-scene-cameo" src="/art/love/cover.webp" alt="" decoding="async">' : '';
  return `<div class="love-scene love-situation" data-mood="${v.mood}">
    <div class="love-scene-visual${v.cover ? ' has-cameo' : ''}" aria-hidden="true">
      <span class="love-scene-orbit"></span>
      <span class="love-scene-prop" data-prop="${v.icon}">${icon(v.icon)}</span>
      <span class="love-scene-detail">${icon(v.detail)}</span>
      ${cameo}
    </div>
    ${scene}
  </div>`;
}

function loveScene(ctx, q, Q, prompt) {
  const labels = { me: ctx.t('play.loveMe'), peer: ctx.t('play.lovePeer'), friend: ctx.t('play.loveFriend') };
  // lead (play only) replaces the scene line when the bubbles already carry its quote.
  const context = Q.lead || (Q.ctx && !Q.prompt?.startsWith(Q.ctx) ? Q.ctx : '');
  const message = LOVE_MESSAGE_IDS.has(q.id);
  // Only actual supplied dialogue, or a quotation already present in the original scene.
  const quoted = ['profile2', 'profile8'].includes(q.id) ? context.match(/“([^”]+)”|「([^」]+)」|『([^』]+)』/u) : null;
  const incoming = Q.msg || quoted?.slice(1).find(Boolean);
  const sender = Q.from || (q.id === 'profile8' ? labels.friend : labels.peer);
  const scene = context ? `<p class="love-context">${rich(context)}</p>` : '';
  const surface = message
    ? `<div class="love-scene love-message" data-me="${esc(labels.me)}">${scene}${Q.mine || incoming ? `<div class="love-log">${Q.mine ? loveBubble(labels.me, Q.mine, true) : ''}${incoming ? loveBubble(sender, incoming) : ''}</div>` : ''}</div>`
    : loveSituation(q, scene);
  return surface + prompt;
}

/**
 * Play screen. s = { test, answers, i, phase }
 * phase is only used by the memory mode ('study' | 'ask').
 */
export function play(ctx, s) {
  const t = s.test, T = tt(ctx, t.id), q = t.questions[s.i], Q = T.q[q.id] || {};
  const n = t.questions.length, sel = s.answers[q.id] || null;
  const dark = CATS[t.cat].dark || t.play === 'scene' && t.cat === 'shadow';
  const baseCount = t.axes ? t.relationship.base.length : n;
  const followUp = s.i >= baseCount;
  const progressLabel = followUp ? socialText(ctx.lang, 'tieBreak') : ctx.t('topics.question');
  const step = s.i + 1;
  const steps = n;
  const remaining = Math.max(0, n - step);
  const pct = Math.round(s.i / n * 100);
  let stage = '', choices = choicesHTML(ctx, t, q, Q, sel);
  const kicker = (txt, ic) => `<p class="q-kicker">${ic ? icon(ic) : ''}${esc(txt)}</p>`;
  // Long questions read as text, not as a headline: CJK characters count about twice a Latin letter.
  const promptLength = Q.prompt ? [...Q.prompt].reduce((n, ch) => n + (/[\u1100-\uffdc]/.test(ch) ? 1 : 0.55), 0) : 0;
  const prompt = Q.prompt ? `<h1 class="q-prompt${promptLength > 48 ? ' is-long' : ''}" id="q-prompt">${rich(Q.prompt)}</h1>` : '';

  const loveEdition = t.id === 'love' && t.play === 'scene' && t.axes;
  if (loveEdition) {
    stage = loveScene(ctx, q, Q, prompt);
    choices = choices.replace('class="choices ', 'class="choices love-choices ');
    if (LOVE_MESSAGE_IDS.has(q.id)) choices = choices.replace('love-choices ', 'love-choices love-replies ');
  } else switch (t.play) {
    case 'puzzle':
      // An optional short scene (Q.ctx) sets up the puzzle before the question itself.
      stage = `${kicker(ctx.t('play.qn', { n: s.i + 1 }) + ' · ' + (T.areas ? T.areas[q.area] : ''), 'puzzle')}${Q.ctx ? `<p class="puzzle-ctx">${rich(Q.ctx)}</p>` : ''}${prompt}${puzzleVis(q.vis, Q.diagram)}`;
      break;
    case 'memory': {
      if (s.phase === 'study' && q.mem) {
        const secs = q.mem.sec || 5;
        stage = `<h1 class="sr-only">${esc(T.title)}</h1>${kicker(ctx.t('play.memorize'), 'eye')}<p class="mem-hint">${esc(Q.study || ctx.t('play.memorizeHint'))}</p>${q.mem.seq ? seqStrip(ctx, q.mem.seq) : board(ctx, q.mem)}<div class="mem-timer" aria-hidden="true"><i style="animation-duration:${secs}s"></i></div><button class="btn btn-primary btn-block" type="button" data-action="mem-ready">${esc(ctx.t('play.ready'))}</button>`;
        choices = '';
      } else {
        stage = `${kicker(ctx.t('play.qn', { n: s.i + 1 }), 'scan-eye')}${q.cmp ? `<p class="mem-hint">${esc(ctx.t('play.now'))}</p>${board(ctx, q.cmp, 'is-after')}` : ''}${prompt}`;
      }
      break;
    }
    case 'detect':
      stage = `${kicker(ctx.t('play.case', { n: s.i + 1 }), 'search')}${detectCard(ctx, q.vis || {}, Q)}${prompt}`;
      break;
    case 'chat': {
      const prev = s.i > 0 ? t.questions[s.i - 1] : null;
      const prevQ = prev && T.q[prev.id];
      const prevMine = prev && s.answers[prev.id] && prevQ ? prevQ[s.answers[prev.id]] : '';
      const msgs = (Q.msg || []).map((m, k) => `<p class="bubble in" style="--d:${k}">${esc(m)}</p>`).join('');
      stage = `<div class="chat">
  <div class="chat-head"><span class="chat-ava" aria-hidden="true">${icon(T.peerIcon || 'user-round')}</span><span><b>${esc(T.peer || '')}</b><small>${esc(ctx.t('play.online'))}</small></span></div>
  <div class="chat-log">${prevMine ? `<p class="bubble out is-past">${esc(prevMine)}</p>` : ''}${Q.sys ? `<p class="chat-sys">${esc(Q.sys)}</p>` : ''}${msgs}</div>
</div>${prompt.replace('q-prompt', 'q-prompt q-prompt-chat')}`;
      choices = choices.replace('class="choices ', 'class="choices choices-reply ');
      break;
    }
    case 'sim': {
      const hud = hudState(t, s.answers, s.i);
      stage = `<div class="hud" aria-label="${esc(ctx.t('play.status'))}">${(t.hud || []).map(h => `<div class="hud-item"><span class="hud-ic">${icon(h.icon)}</span><span><b data-hud="${h.id}">${esc(h.fmt === 'money' ? (T.money || '{n}').replace('{n}', hud[h.id].toLocaleString(langTag(ctx.lang))) : hud[h.id])}</b><small>${esc((T.hud || {})[h.id] || h.id)}</small></span></div>`).join('')}</div>
<div class="event-card">${Q.ev ? `<span class="event-tag">${icon(q.icon || 'zap')}${esc(Q.ev)}</span>` : ''}<p>${rich(Q.ctx || '')}</p></div>${prompt}`;
      break;
    }
    case 'story':
      stage = `<div class="paper"><p class="chapter">${esc(ctx.t('play.chapter', { n: s.i + 1 }))}${Q.chap ? ' · ' + esc(Q.chap) : ''}</p><p class="story-text">${rich(Q.text || Q.ctx || '')}</p></div>${prompt}`;
      break;
    default: {
      const context = Q.ctx && !Q.prompt?.startsWith(Q.ctx) ? Q.ctx : '';
      stage = `${context ? `<p class="scene-ctx">${rich(context)}</p>` : ''}${prompt}`;
      break;
    }
  }

  return `<div class="page page-play mode-${t.play}${loveEdition ? ' mode-love-scene' : ''} ${dark ? 'is-dark' : ''}" data-cat="${t.cat}" style="${catVars(t.cat)}">
<div class="play-bar">
  <button class="icon-btn" type="button" data-action="exit" aria-label="${esc(ctx.t('play.close'))}">${icon('x')}</button>
  <div class="play-progress"><div class="pbar" role="progressbar" aria-label="${esc(ctx.t('play.progress'))}" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${s.i}"><i style="width:${pct}%"></i></div><span class="pcount">${esc(progressLabel)} ${step}<span>/${steps}</span>${remaining ? `<small>${esc(socialText(ctx.lang,'remaining',{n:remaining}))}</small>` : ''}</span></div>
  <span class="play-name">${esc(T.short)}</span>
  ${langSelect(ctx)}
</div>
<div class="play-layout">
  <aside class="play-aside" aria-hidden="true"><div class="play-aside-art">${coverArt(t)}</div><p>${esc(T.title)}</p><ol class="pdots">${t.questions.map((x, k) => `<li class="${k < s.i ? 'is-done' : k === s.i ? 'is-cur' : ''}"></li>`).join('')}</ol></aside>
  <section class="play-main" data-q="${q.id}" aria-labelledby="q-prompt">
    <div class="stage">${stage}</div>
    ${choices}
    <div class="play-foot">
      <button class="btn btn-quiet btn-sm" type="button" data-action="back">${icon('chevron-left')}${esc(ctx.t(s.i === 0 ? 'play.toIntro' : 'play.back'))}</button>
      <span class="autosave">${icon('check')}${esc(ctx.t('play.saved'))}</span>
    </div>
  </section>
</div>
</div>`;
}

export function playHref(ctx, t) { return href(ctx.lang, '/tests/' + t.id + '/play'); }
