import { outcomes, relationshipRoute } from '../love-edition.js';
// Shared view helpers. All views are pure functions returning HTML strings so the
// static build can pre-render the same markup the browser renders.
import { icon } from '../icons.js';
import { characterSVG } from '../character.js';
import { CATS, LANGS, CAT_ORDER, TOPIC_CAT, TOPIC_ICON, topicOf } from '../config.js';

export { icon };
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/** Escaped text with a tiny markup: *emphasis* and line breaks. */
export const rich = s => esc(s).replace(/\*(.+?)\*/g, '<em>$1</em>').replace(/\n/g, '<br>');
// Reading weight on a phone line: CJK characters count about twice a Latin letter.
export const textWeight = s => [...String(s ?? '')].reduce((n, ch) => n + (/[\u1100-\uffdc]/.test(ch) ? 1 : 0.55), 0);
const OPEN = '“「『', CLOSE = '”」』';
function sentences(text) {
  const out = []; let start = 0, depth = 0, stars = 0, straight = 0;
  const chars = [...text];
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (OPEN.includes(ch)) depth++; else if (CLOSE.includes(ch)) depth = Math.max(0, depth - 1);
    else if (ch === '*') stars ^= 1; else if (ch === '"') straight ^= 1;
    let end = -1;
    if ('。！？'.includes(ch)) end = i + 1;
    else if ('.!?…'.includes(ch) && (i + 1 === chars.length || /\s/.test(chars[i + 1]))) end = i + 1;
    if (end < 0 || depth || stars || straight) continue;
    while (end < chars.length && /[”’」』)\]]/.test(chars[end])) end++;
    out.push(chars.slice(start, end).join('').trim()); start = end; i = end - 1;
  }
  const rest = chars.slice(start).join('').trim();
  if (rest) out.push(rest);
  return out;
}
/** Long single-block copy as short paragraphs, split only at sentence ends; the words stay the same. */
export function paras(text, cls = '', limit = 80) {
  if (!text) return '';
  const attr = cls ? ` class="${cls}"` : '';
  const blocks = String(text).split(/\n{2,}/).flatMap(block => {
    const total = textWeight(block), parts = sentences(block);
    const n = Math.min(parts.length, Math.ceil(total / limit));
    if (total <= limit * 1.3 || block.includes('\n') || n < 2) return [block];
    // Balance the paragraphs: a sentence opens the next one once its midpoint passes the share.
    const groups = [[]]; let acc = 0;
    for (const part of parts) {
      const w = textWeight(part);
      if (groups[groups.length - 1].length && groups.length < n && acc + w / 2 > total / n * groups.length) groups.push([]);
      groups[groups.length - 1].push(part); acc += w;
    }
    return groups.map(g => g.reduce((a, b) => a + (!a || /[。！？]$/.test(a) ? '' : ' ') + b, ''));
  });
  return blocks.map(b => `<p${attr}>${rich(b)}</p>`).join('');
}
export const fmt = (s, vars = {}) => String(s ?? '').replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');

export function makeT(ui) {
  return (key, vars) => {
    const v = key.split('.').reduce((o, k) => (o == null ? o : o[k]), ui);
    if (v == null) return key;
    return vars && typeof v === 'string' ? fmt(v, vars) : v;
  };
}

export const href = (lang, p = '/') => `/${lang}${p}`;
export const tt = (ctx, id) => ctx.L.tests[id];
export const rt = (ctx, testId, rid) => ctx.L.tests[testId].r[rid];
export const getTest = (ctx, id) => ctx.tests.find(t => t.id === id);
export const catVars = cat => { const c = CATS[cat]; return `--c1:${c.c1};--c2:${c.c2};--cbg:${c.bg};--cink:${c.ink};--cdeep:${c.deep}`; };

let uid = 0;
export function resultArt(test, rid, opt = {}) {
  const r = outcomes(test).find(x => x.id === rid);
  return characterSVG((r && r.art) || test.cover, { uid: (opt.uidPrefix || 'r') + test.id + rid + (++uid), ...opt });
}
export function coverArt(test, opt = {}) {
  return characterSVG(test.cover, { uid: 'c' + test.id + (++uid), ...opt });
}

/** The visible label of a test: its topic (성격, 연애, 인간관계, 가치관, 사고방식·두뇌). */
export function topicChip(ctx, testId, cls = '') {
  const topic = topicOf(testId);
  return `<span class="chip chip-cat ${cls}" style="${catVars(TOPIC_CAT[topic])}">${icon(TOPIC_ICON[topic])}${esc(ctx.t('topics.' + topic))}</span>`;
}

/** Status of a test for the current visitor. */
export function testStatus(ctx, t) {
  const r = ctx.state.results[t.id];
  const d = ctx.state.drafts[t.id];
  if (d && Object.keys(d.a).length) return { kind: 'draft', n: Object.keys(d.a).length, total: relationshipRoute(t, d.a).questions.length };
  if (r) return { kind: 'done', r };
  return { kind: 'new' };
}

export function testCard(ctx, t, variant = '') {
  const T = tt(ctx, t.id); const st = testStatus(ctx, t);
  const status = st.kind === 'draft' ? `<span class="tstat tstat-draft">${icon('play')}${esc(ctx.t('card.resume'))} · ${st.n}/${st.total}</span>`
    : st.kind === 'done' ? `<span class="tstat tstat-done">${icon('check')}${esc(ctx.t('card.done'))}</span>` : '';
  const compact = variant.includes('tcard-compact');
  return `<a class="tcard ${variant} ${CATS[t.cat].dark?'is-dark':''}" data-cat="${t.cat}" style="${catVars(t.cat)}" href="${href(ctx.lang,'/tests/'+t.id+'/')}" data-link>
  <div class="tcard-art" aria-hidden="true">${coverArt(t,{pedestal:false,thumbnail:compact?'small':true})}</div>
  <div class="tcard-body">
    <div class="tcard-top"><span class="poster-category">${esc(ctx.t('topics.'+topicOf(t.id)))}</span>${status}</div>
    <h3 class="tcard-title">${esc(T.title)}</h3>
    ${compact?'':`<p class="tcard-hook">${esc(T.siteHook || T.hook)}</p>`}
    <div class="poster-bottom"><p class="tcard-meta">${icon('clock')}${esc(ctx.t('card.min',{n:t.minutes}))}</p><span class="poster-arrow" aria-hidden="true">${icon('arrow-up-right')}</span></div>
  </div>
</a>`;
}

export function langSelect(ctx) {
  return `<label class="lang-pill">${icon('globe')}<span class="sr-only">${esc(ctx.t('nav.language'))}</span><select data-action="lang" aria-label="${esc(ctx.t('nav.language'))}">${LANGS.map(l => `<option value="${l.code}" ${l.code === ctx.lang ? 'selected' : ''} lang="${l.hreflang}">${l.name}</option>`).join('')}</select>${icon('chevron-down', 'lang-caret')}</label>`;
}

export function header(ctx) {
  const cur = ['profile','profiles','intro','result','tests'].includes(ctx.route.name) ? 'explore' : ctx.route.name;
  return `<div class="topbar-in">
  <a class="brand" href="${href(ctx.lang)}" data-link aria-label="MindPop — ${esc(ctx.t('nav.home'))}"><span class="brand-mark" aria-hidden="true"><i></i></span><span class="brand-word">mind<b>pop.</b></span></a>
  <nav class="topnav" aria-label="${esc(ctx.t('nav.main'))}">
    <a href="${href(ctx.lang)}" data-link ${cur === 'home' ? 'aria-current="page"' : ''}>${esc(ctx.t('nav.home'))}</a>
    <a href="${href(ctx.lang, '/profiles/')}" data-link ${cur === 'explore' ? 'aria-current="page"' : ''}>${esc(ctx.t('topics.explore'))}</a>
    <a href="${href(ctx.lang, '/collection/')}" data-link ${cur === 'collection' ? 'aria-current="page"' : ''}>${esc(ctx.t('discovery.history'))}</a>
  </nav>
  <div class="topbar-actions">
    ${cur === 'play' ? '' : langSelect(ctx)}
  </div>
</div>`;
}

export function tabbar(ctx) {
  const cur = ['profile','profiles','intro','result','tests'].includes(ctx.route.name) ? 'explore' : ctx.route.name;
  const item = (name, path, ic, label) => `<a href="${href(ctx.lang, path)}" data-link ${cur === name ? 'aria-current="page"' : ''}>${icon(ic)}<span>${esc(label)}</span></a>`;
  return item('home', '/', 'house', ctx.t('nav.home')) + item('explore', '/profiles/', 'layout-grid', ctx.t('topics.explore')) + item('collection', '/collection/', 'user-round', ctx.t('discovery.history'));
}

export function footer(ctx) {
  return `<div class="foot-in">
  <div class="foot-brand"><span class="brand-word">mind<b>pop</b></span><p>${esc(ctx.t('brand.tagline'))}</p></div>
  <p class="foot-note">${esc(ctx.t('footer.disclaimer'))}</p>
  <nav class="foot-links" aria-label="${esc(ctx.t('footer.links'))}"><a href="${href(ctx.lang, '/privacy/')}" data-link>${esc(ctx.t('footer.privacy'))}</a><a href="${href(ctx.lang, '/tests/')}" data-link>${esc(ctx.t('nav.tests'))}</a><a href="/licenses/">${esc(ctx.t('footer.licenses'))}</a></nav>
  <p class="foot-copy">© ${new Date().getFullYear()} MindPop</p>
</div>`;
}

export const catsInOrder = () => CAT_ORDER;
