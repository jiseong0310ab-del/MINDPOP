// Shared view helpers. All views are pure functions returning HTML strings so the
// static build can pre-render the same markup the browser renders.
import { icon } from '../icons.js';
import { characterSVG } from '../character.js';
import { CATS, LANGS, CAT_ORDER } from '../config.js';

export { icon };
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/** Escaped text with a tiny markup: *emphasis* and line breaks. */
export const rich = s => esc(s).replace(/\*(.+?)\*/g, '<em>$1</em>').replace(/\n/g, '<br>');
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
export const rt = (ctx, testId, rid) => tt(ctx, testId).r[rid];
export const getTest = (ctx, id) => ctx.tests.find(t => t.id === id);
export const catVars = cat => { const c = CATS[cat]; return `--c1:${c.c1};--c2:${c.c2};--cbg:${c.bg};--cink:${c.ink};--cdeep:${c.deep}`; };

let uid = 0;
export function resultArt(test, rid, opt = {}) {
  const r = test.results.find(x => x.id === rid);
  return characterSVG((r && r.art) || test.cover, { uid: (opt.uidPrefix || 'r') + test.id + rid + (++uid), ...opt });
}
export function coverArt(test, opt = {}) {
  return characterSVG(test.cover, { uid: 'c' + test.id + (++uid), ...opt });
}

export function catChip(ctx, cat, cls = '') {
  return `<span class="chip chip-cat ${cls}" style="${catVars(cat)}">${icon(CATS[cat].icon)}${esc(ctx.t('cat.' + cat + '.name'))}</span>`;
}

/** Status of a test for the current visitor. */
export function testStatus(ctx, t) {
  const r = ctx.state.results[t.id];
  const d = ctx.state.drafts[t.id];
  if (d && Object.keys(d.a).length) return { kind: 'draft', n: Object.keys(d.a).length };
  if (r) return { kind: 'done', r };
  return { kind: 'new' };
}

export function testCard(ctx, t, variant = '') {
  const T = tt(ctx, t.id); const st = testStatus(ctx, t);
  const status = st.kind === 'draft' ? `<span class="tstat tstat-draft">${icon('play')}${esc(ctx.t('card.resume'))} · ${st.n}/${t.questions.length}</span>`
    : st.kind === 'done' ? `<span class="tstat tstat-done">${icon('check')}${esc(ctx.t('card.done'))}</span>` : '';
  return `<a class="tcard ${variant} ${CATS[t.cat].dark ? 'is-dark' : ''}" data-cat="${t.cat}" style="${catVars(t.cat)}" href="${href(ctx.lang, '/tests/' + t.id + '/')}" data-link>
  <div class="tcard-art" aria-hidden="true"><span class="tcard-glow"></span>${variant.includes('tcard-compact') ? '' : `<span class="tcard-index">${String(ctx.tests.indexOf(t)+1).padStart(2, '0')} / ${String(ctx.tests.length).padStart(2, '0')}</span><span class="art-stamp">${icon(CATS[t.cat].icon)}</span>`}${st.kind === 'done' ? resultArt(t, st.r.r, { pedestal: true }) : coverArt(t)}</div>
  <div class="tcard-body">
    <div class="tcard-top">${catChip(ctx, t.cat, 'chip-sm')}${status}</div>
    <h3 class="tcard-title">${esc(T.title)}</h3>
    ${variant.includes('tcard-feature') ? `<p class="tcard-hook">${esc(T.hook)}</p>` : ''}
    <p class="tcard-meta">${icon('list-checks')}${esc(ctx.t('card.q', { n: t.questions.length }))}<span class="sep"></span>${icon('clock')}${esc(ctx.t('card.min', { n: t.minutes }))}</p>
  </div>
</a>`;
}

export function langSelect(ctx) {
  return `<label class="lang-pill">${icon('globe')}<span class="sr-only">${esc(ctx.t('nav.language'))}</span><select data-action="lang" aria-label="${esc(ctx.t('nav.language'))}">${LANGS.map(l => `<option value="${l.code}" ${l.code === ctx.lang ? 'selected' : ''} lang="${l.hreflang}">${l.name}</option>`).join('')}</select>${icon('chevron-down', 'lang-caret')}</label>`;
}

export function header(ctx) {
  const n = Object.keys(ctx.state.results).length;
  const cur = ctx.route.name;
  return `<div class="topbar-in">
  <a class="brand" href="${href(ctx.lang)}" data-link aria-label="MindPop — ${esc(ctx.t('nav.home'))}"><span class="brand-mark" aria-hidden="true"><i></i></span><span class="brand-word">mind<b>pop</b></span></a>
  <nav class="topnav" aria-label="${esc(ctx.t('nav.main'))}">
    <a href="${href(ctx.lang)}" data-link ${cur === 'home' ? 'aria-current="page"' : ''}>${esc(ctx.t('nav.home'))}</a>
    <a href="${href(ctx.lang, '/tests/')}" data-link ${cur === 'tests' ? 'aria-current="page"' : ''}>${esc(ctx.t('nav.tests'))}</a>
    <a href="${href(ctx.lang, '/collection/')}" data-link ${cur === 'collection' ? 'aria-current="page"' : ''}>${esc(ctx.t('nav.collection'))}</a>
  </nav>
  <div class="topbar-actions">
    <a class="dex-pill" href="${href(ctx.lang, '/collection/')}" data-link aria-label="${esc(ctx.t('nav.collection'))} ${n}/${ctx.tests.length}">${icon('library')}<span><b data-dex-count>${n}</b>/${ctx.tests.length}</span></a>
    ${langSelect(ctx)}
  </div>
</div>`;
}

export function tabbar(ctx) {
  const cur = ctx.route.name;
  const item = (name, path, ic, label) => `<a href="${href(ctx.lang, path)}" data-link ${cur === name ? 'aria-current="page"' : ''}>${icon(ic)}<span>${esc(label)}</span></a>`;
  return item('home', '/', 'house', ctx.t('nav.home')) + item('tests', '/tests/', 'layout-grid', ctx.t('nav.tests')) + item('collection', '/collection/', 'library', ctx.t('nav.collection'));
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
