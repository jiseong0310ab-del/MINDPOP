import { outcomes, relationshipRoute } from './love-edition.js';
// MindPop browser controller: routing, play loop, autosave, sharing, collection.
import { TESTS } from './catalog.js';
import { LANG_CODES, LANGS, SITE, matchLang, topicOf, MANUAL_ORDER } from './config.js';
import { score, sanitizeAnswers, firstUnanswered, validShared, sharePath, isComplete } from './engine.js';
import * as store from './store.js';
import { track } from './analytics.js';
import { mountAds, maybeInterstitial, syncPlayAd } from './ads.js';
import { makeT, header, tabbar, footer, esc, icon, tt, rt, getTest, resultArt } from './views/common.js';
import { home, profiles, profileDetail, hasProfiles, testsPage, intro, privacy, notFound, topicIntro, testGrid } from './views/pages.js';
import { play as playView } from './views/play.js';
import { result as resultView, reveal as revealView } from './views/result.js';
import { collection as collectionView } from './views/collection.js';
import { characterSVG } from './character.js';
import { socialText, sharePrompt, encodeManual } from './social.js';

const BASE = new URL('./', import.meta.url).href;
const $ = s => document.querySelector(s);
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// Whether this browser had MindPop data before this page load (visitor=new vs returning).
let savedBefore = false; try { savedBefore = localStorage.getItem(store.KEY) != null; } catch { /* storage blocked */ }
const state = store.load(TESTS);
const locales = {};
const ctx = { lang: 'en', L: null, t: null, tests: TESTS, state, route: { name: 'home', query: {} } };
let play = null;        // { test, answers, i, phase }
let busy = false;       // ignore taps during question transition
let answerTimer = 0;
function cancelAnswerTransition() { clearTimeout(answerTimer); answerTimer = 0; busy = false; }
let memTimer = 0;
let pendingReveal = null;
let completions = 0;
let lastRenderedLang = null;

const persist = () => store.save(state);
const session = { get: k => { try { return sessionStorage.getItem('mp:' + k); } catch { return null; } }, set: (k, v) => { try { sessionStorage.setItem('mp:' + k, v); } catch { /* ignore */ } }, del: k => { try { sessionStorage.removeItem('mp:' + k); } catch { /* ignore */ } } };
// Friend comparison: only the shared test/result ID and quiz score are kept,
// locally and for 30 days, so the recipient can compare after completing it.
const COMPARE_KEY = 'mindpop:compare:v1';
function readCompare(test) {
  try {
    const all = JSON.parse(localStorage.getItem(COMPARE_KEY) || '{}');
    const item = all[test.id];
    if (!item || Date.now() - Number(item.t || 0) > 30 * 24 * 60 * 60 * 1000) return null;
    const valid = validShared(test, item.r, item.s);
    return valid ? { r: valid.resultId, ...(valid.score != null ? { s: valid.score } : {}) } : null;
  } catch { return null; }
}
function saveCompare(test, shared) {
  try {
    const all = JSON.parse(localStorage.getItem(COMPARE_KEY) || '{}');
    all[test.id] = { r: shared.resultId, ...(shared.score != null ? { s: shared.score } : {}), t: Date.now() };
    localStorage.setItem(COMPARE_KEY, JSON.stringify(all));
  } catch { /* storage blocked: comparison simply will not persist */ }
}

// ---------- funnel bookkeeping (no identifiers; see analytics-schema.js) ----------
// A visit is one browser-tab session. It is 'shared' when it began on a valid shared link.
const visitor = () => { let v = session.get('visitor'); if (!v) { v = savedBefore ? 'returning' : 'new'; session.set('visitor', v); } return v; };
const PAGES = ['home', 'tests', 'intro', 'play', 'result', 'collection', 'privacy'];
function arrive(source, routeName) {
  if (session.get('visit')) return;
  session.set('visit', source);
  track('visit', { lang: ctx.lang, page: PAGES.includes(routeName) ? routeName : 'other', source, visitor: visitor() });
}
const visitSource = () => session.get('visit') === 'shared' ? 'shared' : 'direct';

async function loadLocale(lang) {
  if (!locales[lang]) {
    const res = await fetch(BASE + 'locales/' + lang + '.json');
    if (!res.ok) throw new Error('locale ' + lang);
    locales[lang] = await res.json();
  }
  return locales[lang];
}
let langSeq = 0;
/** Returns false when a newer language request superseded this one while it loaded. */
async function setLang(lang) {
  const seq = ++langSeq;
  const L = await loadLocale(lang);
  if (seq !== langSeq) return false;
  ctx.lang = lang; ctx.L = L; ctx.t = makeT(L.ui);
  state.lang = lang; persist();
  const l = LANGS.find(x => x.code === lang);
  document.documentElement.lang = l.hreflang;
  // The page shell was rendered in the language of the first page load.
  const skip = $('.skip'), tab = $('#tabbar');
  if (skip) skip.textContent = ctx.t('nav.skip');
  if (tab) tab.setAttribute('aria-label', ctx.t('nav.main'));
  return true;
}

// ---------- routing ----------
export function parseRoute(loc) {
  const parts = loc.pathname.split('/').filter(Boolean);
  const query = Object.fromEntries(new URLSearchParams(loc.search));
  const lang = LANG_CODES.includes(parts[0]) ? parts[0] : null;
  const r = { lang, name: 'notfound', query, testId: null };
  if (!lang) { r.name = parts.length ? 'notfound' : 'root'; return r; }
  const [, a, b, c] = parts;
  if (!a) r.name = 'home';
  else if (a === 'tests' && !b) r.name = 'tests';
  else if (a === 'tests' && b && parts.length <= 4 && TESTS.some(t => t.id === b)) { r.testId = b; r.name = !c ? 'intro' : c === 'play' ? 'play' : c === 'result' ? 'result' : 'notfound'; }
  else if(a==='share' && b && c && parts.length===4) {
    const test=TESTS.find(t=>t.id===b);
    if(test && outcomes(test).some(x=>x.id===c)){r.name='intro';r.testId=b;r.query.r=c;}
  }
  else if (a === 'profiles' && b && c && parts.length === 4) {
    const test = TESTS.find(t => t.id === b && hasProfiles(t));
    if (test && (test.relationship?.results || test.results).some(x => x.id === c)) {
      r.name = 'profile'; r.testId = b; r.profile = c;
    }
  }
  else if (a === 'profiles' && !b) r.name = 'profiles';
  else if (a === 'collection' && !b) r.name = 'collection';
  else if (a === 'privacy' && !b) r.name = 'privacy';
  return r;
}

// Scroll positions live in history.state so Back returns to the same spot in a long list.
const rememberScroll = () => { try { history.replaceState({ ...(history.state || {}), y: Math.round(window.scrollY) }, ''); } catch { /* ignore */ } };
const savedScroll = () => (history.state && Number.isFinite(history.state.y) ? history.state.y : 0);
try { history.scrollRestoration = 'manual'; } catch { /* ignore */ }
/** Page changes jump; the CSS smooth scrolling is only for in-page moves. */
function jumpTo(y) {
  const root = document.documentElement, prev = root.style.scrollBehavior;
  root.style.scrollBehavior = 'auto';
  void getComputedStyle(root).scrollBehavior; // apply the override before scrolling
  try { window.scrollTo({ top: y, left: 0, behavior: 'instant' }); } catch { window.scrollTo(0, y); }
  root.style.scrollBehavior = prev;
}

function navigate(path, { replace = false } = {}) {
  if (replace) history.replaceState(null, '', path); else { rememberScroll(); history.pushState(null, '', path); }
  route().catch(routeFailed);
}
function routeFailed(err) {
  console.error(err);
  document.documentElement.classList.remove('booting');
  const m = $('#main');
  if (m && !m.innerHTML.trim()) m.innerHTML = '<p class="notice">MindPop could not load. Please refresh.</p>';
  else if (ctx.t) status(ctx.t('errors.offline'));
}

async function route(opts = {}) {
  clearTimeout(memTimer);
  cancelAnswerTransition();
  const r = parseRoute(location);
  if (r.name === 'root') {
    const lang = state.lang || matchLang(navigator.languages || [navigator.language]);
    history.replaceState(null, '', '/' + lang + '/' + location.search);
    return route(opts);
  }
  const lang = r.lang || state.lang || matchLang(navigator.languages || [navigator.language]);
  if ((lang !== ctx.lang || !ctx.L) && !await setLang(lang)) return; // a newer route is loading
  ctx.route = r;
  render({ scrollY: opts.scrollY });
  arrive('direct', r.name); // no-op after the first page of this visit
}

// ---------- rendering ----------
function setMeta(title, desc) {
  document.title = title;
  const m = document.querySelector('meta[name="description"]');
  if (m && desc) m.setAttribute('content', desc);
}

function setTone() {
  const dark = !!document.querySelector('#main .page.is-dark');
  document.body.dataset.tone = dark ? 'dark' : 'light';
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', dark ? '#120e22' : '#f7f6fb');
}

function renderChrome() {
  const top = $('#topbar'), tab = $('#tabbar'), foot = $('#site-foot');
  if (top) top.innerHTML = header(ctx);
  if (tab) tab.innerHTML = tabbar(ctx);
  if (foot && lastRenderedLang !== ctx.lang) foot.innerHTML = footer(ctx);
  lastRenderedLang = ctx.lang;
  document.body.dataset.route = ctx.route.name;
}

function render(opts = {}) {
  const r = ctx.route, main = $('#main');
  let html = '', title = ctx.t('meta.homeTitle'), desc = ctx.t('meta.homeDesc');
  const fmtTitle = s => ctx.t('meta.titleFmt', { title: s });
  const t = r.testId ? getTest(ctx, r.testId) : null;
  if (r.name === 'play' && t) return renderPlay(true);
  play = null;
  ctx.compare = null;
  syncPlayAd(null);
  switch (r.name) {
    case 'home': html = home(ctx); break;
    case 'profile': html = profileDetail(ctx, t, r.profile); title = fmtTitle(rt(ctx,t.id,r.profile).name); desc = rt(ctx,t.id,r.profile).summary; break;
    case 'profiles': html = profiles(ctx); title = fmtTitle(ctx.t('discovery.browse')); break;
    case 'tests': html = testsPage(ctx); title = fmtTitle(ctx.t('tests.title')); desc = ctx.t('meta.testsDesc'); break;
    case 'intro': {
      let shared = null;
      if (r.query.r !== undefined) {
        const v = validShared(t, r.query.r, r.query.s);
        shared = v ? { ok: true, ...v } : { invalid: true };
        if (v) saveCompare(t, v);
        if (v && !opts.keepShare) { arrive('shared', 'intro'); session.set('fromShare', t.id); track('shared_link_open', { test: t.id, lang: ctx.lang, source: 'shared', visitor: visitor() }); }
      }
      html = intro(ctx, shared); title = ctx.t('meta.testTitleFmt', { title: tt(ctx, t.id).title, kw: ctx.t('seo.' + topicOf(t.id)) }); desc = tt(ctx, t.id).seo; break;
    }
    case 'result': {
      const entry = state.results[t.id];
      if (!entry) { navigate(`/${ctx.lang}/tests/${t.id}/`, { replace: true }); return; }
      const edition = t.relationship && !t.relationship.results.some(r => r.id === entry.r) ? t : relationshipRoute(t, entry.a);
      const res = isComplete(edition, entry.a) ? score(edition, entry.a) : null;
      ctx.compare = readCompare(t);
      html = resultView(ctx, edition, entry, res);
      title = fmtTitle(rt(ctx, t.id, entry.r).name + ' — ' + tt(ctx, t.id).short); desc = tt(ctx, t.id).seo;
      if (!opts.keepShare) track('result_view', { test: t.id, lang: ctx.lang }); // not again on a language switch
      break;
    }
    case 'collection': html = collectionView(ctx); title = fmtTitle(ctx.t('collection.title')); desc = ctx.t('meta.collectionDesc'); if (!opts.keepShare) track('collection_view', { lang: ctx.lang }); break;
    case 'privacy': html = privacy(ctx); title = fmtTitle(ctx.t('privacy.title')); desc = ctx.t('privacy.lead'); break;
    default: html = notFound(ctx); title = fmtTitle(ctx.t('errors.notFound'));
  }
  renderChrome();
  main.innerHTML = html;
  setTone();
  setMeta(title, desc);
  document.documentElement.classList.remove('booting');
  afterRender();
  if (!opts.keepScroll) jumpTo(opts.scrollY || 0);
  if (r.name === 'result' && pendingReveal && pendingReveal.test === r.testId) showReveal();
  else if (!opts.noFocus) focusHeading();
}

function focusHeading() {
  const h = $('#main h1');
  if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
}

function afterRender() {
  mountAds(document);
  const filters = $('#main [data-filter]') ? true : false;
  if (filters && ctx.route.name === 'home') { /* in-place filter handled by click delegate */ }
}

// ---------- play ----------
function startPlay(t, fresh) {
  const d = state.drafts[t.id];
  t = relationshipRoute(t, fresh ? {} : d?.a || {});
  if (!fresh && d && Object.keys(d.a).length) {
    const answers = sanitizeAnswers(t, d.a);
    const i = Math.min(Number.isInteger(d.i) ? d.i : firstUnanswered(t, answers), t.questions.length - 1);
    play = { edition: d.edition, test: t, answers, i, phase: 'ask' };
  } else {
    play = { edition: 2, test: t, answers: {}, i: 0, phase: 'ask' };
    track('test_start', { test: t.id, lang: ctx.lang, source: visitSource() });
    if (session.get('fromShare') === t.id) { track('shared_link_test_start', { test: t.id, lang: ctx.lang, source: 'shared', visitor: visitor() }); session.del('fromShare'); }
    if (session.get('fromNext') === t.id) { track('next_test_start', { test: t.id, lang: ctx.lang, source: 'result' }); session.del('fromNext'); }
  }
  setPhase();
}
function setPhase() {
  const q = play.test.questions[play.i];
  play.phase = q.mem && !play.answers[q.id] ? 'study' : 'ask';
}
function saveDraft() {
  if (!play) return;
  if (!Object.keys(play.answers).length) { delete state.drafts[play.test.id]; persist(); return; }
  state.drafts[play.test.id] = { edition: play.edition, a: { ...play.answers }, i: play.i, t: Date.now() };
  persist();
}

function renderPlay(full) {
  const t = getTest(ctx, ctx.route.testId);
  if (!play || play.test.id !== t.id) startPlay(t, false);
  renderChrome();
  const main = $('#main');
  main.innerHTML = playView(ctx, play);
  syncPlayAd(t.id, ctx.t('ads.label'), play.i);
  setTone();
  document.documentElement.classList.remove('booting');
  const T = tt(ctx, t.id);
  setMeta(ctx.t('meta.titleFmt', { title: T.title }), T.seo);
  if (full) jumpTo(0);
  const stage = main.querySelector('.play-main');
  if (stage && !reduced()) stage.classList.add('is-enter');
  clearTimeout(memTimer); // a re-render (e.g. language switch) must not leave the old study timer running
  if (play.phase === 'study') {
    const q = t.questions[play.i];
    memTimer = setTimeout(() => { if (play && play.phase === 'study') { play.phase = 'ask'; renderPlay(false); } }, (q.mem.sec || 5) * 1000);
  }
  const prompt = main.querySelector('#q-prompt') || main.querySelector('.q-kicker');
  if (prompt) { prompt.setAttribute('tabindex', '-1'); prompt.focus({ preventScroll: true }); }
}

function choose(cid) {
  if (!play || busy) return;
  const t = play.test, q = t.questions[play.i];
  play.answers[q.id] = cid;
  if (t.axes) {
    play.test = relationshipRoute(getTest(ctx, t.id), play.answers);
    play.answers = sanitizeAnswers(play.test, play.answers);
  }
  saveDraft();
  document.querySelectorAll('.choice').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.choice === cid)));
  busy = true;
  const loveEdition = t.id === 'love' && t.axes && t.play === 'scene';
  const delay = reduced() ? (loveEdition ? 0 : 60) : loveEdition ? 300 : t.play === 'chat' ? 420 : t.play === 'sim' ? 360 : 260;
  // A literal reply is shown as a sent bubble; non-verbal choices stay highlighted.
  if (loveEdition && !reduced()) {
    const group = document.querySelector('.love-replies');
    const scene = document.querySelector('.love-message');
    const label = tt(ctx, t.id).q[q.id][cid];
    const quotation = typeof label === 'string' && label.match(/^\s*(?:“([^”]+)”|「([^」]+)」|『([^』]+)』)/u);
    if (group && scene && quotation) {
      const reply = document.createElement('p');
      reply.className = 'love-bubble love-out love-feedback';
      const sender = document.createElement('span');
      sender.className = 'love-sender';
      sender.textContent = scene.dataset.me;
      reply.append(sender, document.createTextNode(quotation.slice(1).find(Boolean)));
      reply.setAttribute('role','status');
      group.appendChild(reply);
      group.classList.add('love-sending');
    }
  }
  if (t.play === 'chat' && !reduced()) {
    const log = document.querySelector('.chat-log');
    if (log) { const p = document.createElement('p'); p.className = 'bubble out is-sending'; p.textContent = tt(ctx, t.id).q[q.id][cid]; log.appendChild(p); }
  }
  const currentPlay = play, currentIndex = play.i;
  answerTimer = setTimeout(() => {
    busy = false; answerTimer = 0;
    if (play !== currentPlay || play.i !== currentIndex || ctx.route.name !== 'play') return;
    if (play.i < play.test.questions.length - 1) { play.i++; setPhase(); saveDraft(); renderPlay(false); scrollPlayTop(); }
    else finish();
  }, delay);
}
function scrollPlayTop() { const el = $('.play-bar'); if (el && window.scrollY > 40) window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' }); }

function back() {
  if (!play) return;
  cancelAnswerTransition(); clearTimeout(memTimer);
  if (play.i > 0) { play.i--; play.phase = 'ask'; saveDraft(); renderPlay(false); }
  else navigate(`/${ctx.lang}/tests/${play.test.id}/`);
}

function finish() {
  const t = play.test;
  const res = score(t, play.answers);
  const info = store.recordResult(state, t, res, play.answers);
  persist();
  completions++;
  track('test_complete', { test: t.id, lang: ctx.lang, source: visitSource() });
  pendingReveal = { test: t.id, isNew: info.isNew };
  play = null;
  maybeInterstitial(completions);
  navigate(`/${ctx.lang}/tests/${t.id}/result`, { replace: true });
}

// ---------- reveal ----------
function showReveal() {
  const t = getTest(ctx, pendingReveal.test); const entry = state.results[t.id];
  const root = $('#overlay');
  root.innerHTML = revealView(ctx, t, entry.r, t.kind === 'quiz' ? entry.s : null, pendingReveal.isNew);
  document.body.classList.add('has-overlay');
  const el = root.querySelector('.reveal');
  requestAnimationFrame(() => el.classList.add(reduced() ? 'is-static' : 'is-play'));
  setTimeout(() => root.querySelector('.reveal-go')?.focus(), reduced() ? 0 : 900);
  state.seen[t.id] = entry.r; persist();
  pendingReveal = null;
}
function closeOverlay() {
  const root = $('#overlay');
  const el = root.firstElementChild;
  if (!el || el.classList.contains('is-out')) return;
  // Release the PNG blob however the modal is closed (button, Escape or history navigation).
  if (root._url) { URL.revokeObjectURL(root._url); root._url = null; root._file = null; }
  document.body.classList.remove('has-overlay');
  if (!reduced()) { el.classList.add('is-out'); setTimeout(() => { if (root.firstElementChild === el) root.innerHTML = ''; }, 220); } else root.innerHTML = '';
  focusHeading();
}

// ---------- share ----------
function shareURL(t, entry) { const url=new URL(sharePath(ctx.lang,t.id,entry.r,t.kind==='quiz'?entry.s:null),SITE_ORIGIN()); return url.href; }
const SITE_ORIGIN = () => (location.origin && location.origin !== 'null' ? location.origin : SITE.url);
const host = () => new URL(SITE_ORIGIN()).host;

function status(msg, el) {
  let s = el || document.querySelector('#main [data-status]');
  if (!s && msg) { // pages without an inline status line get a floating toast
    s = document.getElementById('toast');
    if (!s) { s = document.createElement('p'); s.id = 'toast'; s.className = 'status toast'; s.setAttribute('role', 'status'); s.setAttribute('aria-live', 'polite'); document.body.appendChild(s); }
  }
  if (!s) return;
  s.textContent = msg; s.classList.add('is-on');
  clearTimeout(s._t); s._t = setTimeout(() => s.classList.remove('is-on'), 3200);
}

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* fallback */ }
  try {
    const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); return ok;
  } catch { return false; }
}

async function onCopy() {
  const t = getTest(ctx, ctx.route.testId), entry = state.results[t.id];
  track('share_click', { test: t.id, lang: ctx.lang, method: 'link' });
  const ok = await copyText(shareURL(t, entry));
  status(ok ? ctx.t('result.copied') : ctx.t('result.copyFail') + ' ' + shareURL(t, entry));
}
async function onNativeShare() {
  const t = getTest(ctx, ctx.route.testId), entry = state.results[t.id];
  const R = rt(ctx, t.id, entry.r);
  track('share_click', { test: t.id, lang: ctx.lang, method: 'native' });
  const url = shareURL(t, entry);
  if (navigator.share) {
    const compare = readCompare(t);
    const compareName = compare ? rt(ctx, t.id, compare.r).name : '';
    try { await navigator.share({ title: 'MindPop — ' + tt(ctx, t.id).title, text: sharePrompt(ctx.lang, t, R.name, compareName), url }); return; }
    catch (e) { if (e && e.name === 'AbortError') return; }
  }
  const ok = await copyText(url);
  status(ok ? ctx.t('result.copied') : ctx.t('result.shareFail'));
}

async function onSaveImage(format) {
  const t = getTest(ctx, ctx.route.testId), entry = state.results[t.id];
  const R = rt(ctx, t.id, entry.r);
  track('share_click', { test: t.id, lang: ctx.lang, method: format === 'story' ? 'image-story' : 'image-feed' });
  status(ctx.t('result.making'));
  try {
    const { drawResultCard, canvasToBlob } = await import('./card.js');
    const def = outcomes(t).find(r => r.id === entry.r);
    const cv = await drawResultCard({
      lang: ctx.lang, cat: t.cat, format, svg: characterSVG(def.art, { uid: 'png', forceVector: true }), imagePath: def.art.image, box: def.art.box,
      testTitle: tt(ctx, t.id).title, catName: ctx.t('topics.' + topicOf(t.id)), name: R.name, line: R.line,
      score: t.kind === 'quiz' ? ctx.t('result.score', { n: entry.s, total: t.questions.length }) : '',
      tagline: ctx.t('brand.tagline'), host: host(), cta: ctx.t('result.cardCta'),
    });
    const blob = await canvasToBlob(cv);
    openImageModal(blob, `mindpop-${t.id}-${entry.r}-${format}.png`);
    status('');
  } catch (e) { console.warn(e); status(ctx.t('result.imageFail')); }
}

async function onSaveProfile() {
  const rows = MANUAL_ORDER.map(id => getTest(ctx, id)).filter(t => t && state.results[t.id]).map(t => {
    const entry = state.results[t.id], R = rt(ctx,t.id,entry.r);
    const def = outcomes(t).find(r => r.id === entry.r);
    return { test:tt(ctx,t.id).short, result:R.name, line:R.line || '', score:t.kind==='quiz' && entry.s!=null ? entry.s+'/'+t.questions.length : '',
      svg: characterSVG(def.art, { uid: 'me' + t.id, forceVector: true }), imagePath: def.art.image, box: def.art.box };
  });
  if (!rows.length) return;
  track('share_click', { lang: ctx.lang, method: 'profile' });
  status(ctx.t('result.making'));
  try {
    const { drawHistoryCard, canvasToBlob } = await import('./card.js');
    const cv = await drawHistoryCard({lang:ctx.lang,eyebrow:ctx.t('me.eyebrow'),title:ctx.t('me.title'),sub:ctx.t('me.sub',{n:rows.length}),note:ctx.t('me.note'),rows,host:host()});
    openImageModal(await canvasToBlob(cv), 'mindpop-user-manual.png');
    status('');
  } catch (e) { console.warn(e); status(ctx.t('result.imageFail')); }
}

function openImageModal(blob, name) {
  const url = URL.createObjectURL(blob);
  const file = typeof File === 'function' ? new File([blob], name, { type: 'image/png' }) : null;
  const canShareFile = !!(file && navigator.canShare && navigator.canShare({ files: [file] }));
  const root = $('#overlay');
  root.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="${esc(ctx.t('result.imageReady'))}"><div class="modal-card">
  <button class="icon-btn modal-x" type="button" data-action="close-modal" aria-label="${esc(ctx.t('play.close'))}">${icon('x')}</button>
  <p class="modal-title">${esc(ctx.t('result.imageReady'))}</p>
  <img class="modal-img" src="${url}" alt="${esc(ctx.t('result.imageAlt'))}">
  <p class="fine">${esc(ctx.t('result.imageHint'))}</p>
  <div class="modal-actions">${canShareFile ? `<button class="btn btn-primary" type="button" data-action="share-file">${icon('share')}${esc(ctx.t('result.shareImage'))}</button>` : ''}<a class="btn ${canShareFile ? 'btn-tonal' : 'btn-primary'}" href="${url}" download="${esc(name)}">${icon('download')}${esc(ctx.t('result.download'))}</a></div>
</div></div>`;
  document.body.classList.add('has-overlay');
  root.querySelector('.modal-x').focus();
  root._file = file; root._url = url;
}

// ---------- events ----------
function onClick(e) {
  const a = e.target.closest('a');
  const act = e.target.closest('[data-action]');
  if (act) {
    const name = act.dataset.action;
    if (name === 'close-reveal') { if (e.target.closest('.reveal-card') && !e.target.closest('.reveal-go')) return; e.preventDefault(); closeOverlay(); return; }
    if (name === 'close-modal') { e.preventDefault(); closeOverlay(); return; }
    if (name === 'share-file') { e.preventDefault(); const r = $('#overlay'); navigator.share({ files: [r._file] }).catch(() => {}); return; }
    if (name === 'exit') { e.preventDefault(); navigate(`/${ctx.lang}/tests/${ctx.route.testId}/`); return; }
    if (name === 'back') { e.preventDefault(); back(); return; }
    if (name === 'mem-ready') { e.preventDefault(); if (!play) return; clearTimeout(memTimer); play.phase = 'ask'; renderPlay(false); return; }
    if (name === 'restart') { e.preventDefault(); delete state.drafts[ctx.route.testId]; persist(); play = null; startPlay(getTest(ctx, ctx.route.testId), true); navigate(`/${ctx.lang}/tests/${ctx.route.testId}/play`); return; }
    if (name === 'copy-link') { e.preventDefault(); onCopy(); return; }
    if (name === 'native-share') { e.preventDefault(); onNativeShare(); return; }
    if (name === 'save-image') { e.preventDefault(); onSaveImage(act.dataset.format || 'feed'); return; }
    if (name === 'save-profile') { e.preventDefault(); onSaveProfile(); return; }
    if (name === 'copy-manual') {
      e.preventDefault();
      const encoded = encodeManual(state.results, MANUAL_ORDER);
      const url = new URL('/' + ctx.lang + '/collection/?m=' + encodeURIComponent(encoded), SITE_ORIGIN()).href;
      copyText(url).then(ok => status(ok ? ctx.t('result.copied') : ctx.t('result.copyFail') + ' ' + url));
      return;
    }
    if (name === 'pin-manual') {
      e.preventDefault();
      const id = act.dataset.test;
      const pins = Array.isArray(state.manualPins) ? state.manualPins : [];
      if (pins.includes(id)) state.manualPins = pins.filter(x => x !== id);
      else if (pins.length >= 3) { status(socialText(ctx.lang, 'manualPinHint')); return; }
      else state.manualPins = [...pins, id];
      persist(); render({ keepScroll: true, keepShare: true, noFocus: true }); return;
    }
    if (name === 'clear-data') {
      e.preventDefault();
      if (!confirm(ctx.t('privacy.confirm'))) return;
      store.clearAll(); try { localStorage.removeItem(COMPARE_KEY); } catch { /* ignore */ } Object.assign(state, store.empty(), { lang: ctx.lang }); persist(); play = null;
      render({ keepScroll: true, noFocus: true }); status(ctx.t('privacy.cleared'));
      return;
    }
  }
  const choice = e.target.closest('.choice');
  if (choice && play) { e.preventDefault(); choose(choice.dataset.choice); return; }
  const filter = e.target.closest('[data-filter]');
  if (filter) {
    e.preventDefault();
    const topic = filter.dataset.filter;
    const sec = filter.closest('.section, .page');
    sec.querySelectorAll('[data-filter]').forEach(f => {
      f.classList.toggle('is-on', f === filter);
      // An empty aria-current means "false" to assistive tech; mirror the server markup instead.
      if (f === filter) f.setAttribute('aria-current', 'true'); else f.removeAttribute('aria-current');
    });
    const grid = sec.querySelector('[data-grid]');
    grid.outerHTML = testGrid(ctx, topic, topic === 'all');
    sec.querySelector('[data-cat-intro]').innerHTML = topicIntro(ctx, topic);
    if (ctx.route.name === 'tests') history.replaceState(history.state, '', `/${ctx.lang}/tests/${topic === 'all' ? '' : '?topic=' + topic}`);
    mountAds(sec);
    return;
  }
  if (a && a.hasAttribute('data-link') && !e.defaultPrevented && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !a.target) {
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin) return;
    e.preventDefault();
    if (a.closest('.rsec-next')) { const id = u.pathname.split('/')[3]; if (id) session.set('fromNext', id); }
    if (u.pathname === location.pathname && u.search === location.search) { window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' }); return; }
    navigate(u.pathname + u.search + u.hash);
  }
}

async function onChange(e) {
  if (e.target.matches('[data-action="lang"]')) {
    const lang = e.target.value;
    if (!LANG_CODES.includes(lang)) return;
    let ok = false;
    try { ok = await setLang(lang); } catch { e.target.value = ctx.lang; status(ctx.t('errors.offline')); return; }
    if (!ok) return;
    const p = location.pathname.split('/'); p[1] = lang;
    history.replaceState(history.state, '', p.join('/') + location.search);
    ctx.route = parseRoute(location);
    if (ctx.route.name === 'play') renderPlay(false); else render({ keepScroll: true, keepShare: true, noFocus: true });
  }
}

function onKey(e) {
  const overlay = $('#overlay').firstElementChild;
  if (e.key === 'Escape' && overlay) { closeOverlay(); return; }
  if (e.key === 'Tab' && overlay && !overlay.classList.contains('is-out')) { // keep focus inside the dialog
    const f = [...overlay.querySelectorAll('button, a[href]')].filter(el => el.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (!overlay.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    return;
  }
  if (!play || ctx.route.name !== 'play' || e.metaKey || e.ctrlKey || e.altKey) return;
  if (/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement?.tagName)) return;
  const btns = [...document.querySelectorAll('.choice')];
  const idx = '1234'.indexOf(e.key) >= 0 ? '1234'.indexOf(e.key) : 'abcd'.indexOf(e.key.toLowerCase());
  if (idx >= 0 && btns[idx] && e.key.length === 1) { e.preventDefault(); choose(btns[idx].dataset.choice); }
  else if (e.key === 'Backspace') { e.preventDefault(); back(); }
  else if (e.key === 'Enter' && play.phase === 'study') { e.preventDefault(); clearTimeout(memTimer); play.phase = 'ask'; renderPlay(false); }
}

document.addEventListener('click', onClick);
// Ads inside a collapsed section are filled the first time it opens ('toggle' does not bubble).
document.addEventListener('toggle', e => { if (e.target.open) mountAds(e.target); }, true);
document.addEventListener('change', onChange);
document.addEventListener('keydown', onKey);
window.addEventListener('popstate', () => { closeOverlay(); route({ scrollY: savedScroll() }).catch(routeFailed); });
window.addEventListener('pagehide', rememberScroll); // a reload returns to the same spot too
window.addEventListener('storage', e => {
  if (e.key !== store.KEY && e.key !== null) return; // null = the other tab cleared storage
  Object.assign(state, store.load(TESTS));
  if (ctx.L && ctx.route.name !== 'play' && !$('#overlay').innerHTML) render({ keepScroll: true, keepShare: true, noFocus: true });
});

route({ scrollY: savedScroll() }).catch(routeFailed);
window.__mindpop = { state, parseRoute, version: BASE };
