import { esc, rich, icon, href, tt, rt, catVars, catChip, testCard, coverArt, resultArt, testStatus, getTest } from './common.js';
import { CATS, CAT_ORDER } from '../config.js';
import { adSlot } from '../ads.js';
import { buildProfile } from '../profile.js';

function catFilter(ctx, active) {
  const chip = (id, label, ic) => `<a class="fchip ${active === id ? 'is-on' : ''}" ${id === 'all' ? '' : `style="${catVars(id)}"`} href="${href(ctx.lang, '/tests/' + (id === 'all' ? '' : '?cat=' + id))}" data-filter="${id}" ${active === id ? 'aria-current="true"' : ''}>${ic ? icon(ic) : ''}${esc(label)}</a>`;
  return `<div class="filters" role="list">${chip('all', ctx.t('home.allCats'), 'sparkles')}${CAT_ORDER.filter(c => ctx.tests.some(t => t.cat === c)).map(c => chip(c, ctx.t('cat.' + c + '.name'), CATS[c].icon)).join('')}</div>`;
}

function testGrid(ctx, cat, withAd) {
  const list = ctx.tests.filter(t => cat === 'all' || t.cat === cat);
  const ad = withAd ? adSlot('home-native', ctx.t('ads.label')) : '';
  return `<div class="tgrid" data-grid>${list.map((t, i) => testCard(ctx, t) + (ad && i === 3 ? ad : '')).join('')}</div>`;
}

function catIntro(ctx, cat) {
  if (cat === 'all') return '';
  return `<p class="cat-intro" style="${catVars(cat)}">${icon(CATS[cat].icon)}${esc(ctx.t('cat.' + cat + '.tag'))}</p>`;
}

export function home(ctx) {
  const featured = ctx.tests.filter(t => t.featured).sort((a, b) => a.featured - b.featured);
  const heroCast = featured.map((t, i) => `<div class="hero-fig hero-fig-${i}" style="${catVars(t.cat)}">${coverArt(t)}</div>`).join('');
  const drafts = ctx.tests.filter(t => testStatus(ctx, t).kind === 'draft').sort((a, b) => (ctx.state.drafts[b.id].t || 0) - (ctx.state.drafts[a.id].t || 0));
  const n = Object.keys(ctx.state.results).length;
  const p = buildProfile(ctx.tests, ctx.state.results);
  const nextMs = [5, 10, 15].find(m => n < m);
  const cont = drafts.length ? `<section class="section continue" aria-labelledby="h-cont">
  <div class="sec-head"><h2 id="h-cont">${icon('rotate-ccw')}${esc(ctx.t('home.continue'))}</h2></div>
  <div class="cont-list">${drafts.slice(0, 3).map(t => { const d = ctx.state.drafts[t.id]; const k = Object.keys(d.a).length; return `<a class="cont-item" data-cat="${t.cat}" style="${catVars(t.cat)}" href="${href(ctx.lang, '/tests/' + t.id + '/play')}" data-link><span class="cont-art" aria-hidden="true">${coverArt(t, { pedestal: false, crop: true })}</span><span class="cont-body"><b>${esc(tt(ctx, t.id).title)}</b><span class="mini-bar"><i style="width:${Math.round(k / t.questions.length * 100)}%"></i></span><small>${esc(ctx.t('home.continueAt', { n: k, total: t.questions.length }))}</small></span>${icon('chevron-right')}</a>`; }).join('')}</div>
</section>` : '';
  const dex = `<section class="section dex-strip" aria-labelledby="h-dex">
  <a class="dex-card" href="${href(ctx.lang, '/collection/')}" data-link>
    <div class="dex-copy"><p class="eyebrow">${esc(ctx.t('home.dexEyebrow'))}</p><h2 id="h-dex">${esc(ctx.t('home.dexTitle'))}</h2>
    <p class="dex-sub">${n ? esc(ctx.t('home.dexProgress', { n, total: ctx.tests.length })) + (nextMs ? ' · ' + esc(ctx.t('home.dexNext', { n: nextMs - n })) : '') : esc(ctx.t('home.dexEmpty'))}</p>
    <div class="dex-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${ctx.tests.length}" aria-valuenow="${n}"><i style="width:${n / ctx.tests.length * 100}%"></i></div></div>
    <div class="dex-faces" aria-hidden="true">${ctx.tests.slice(0, 15).map(t => { const r = ctx.state.results[t.id]; return `<span class="dex-face ${r ? 'is-got' : ''}" style="${catVars(t.cat)}">${r ? resultArt(t, r.r, { pedestal: false, crop: true }) : ''}</span>`; }).join('')}</div>
    <span class="dex-go">${icon('arrow-right')}</span>
  </a>
</section>`;
  return `<div class="page page-home">
<section class="hero" aria-labelledby="h-hero">
  <div class="hero-copy">
    <p class="eyebrow eyebrow-brand"><span class="spark" aria-hidden="true"></span>${esc(ctx.t('brand.tagline'))}</p>
    <h1 id="h-hero">${rich(ctx.t('home.heroTitle'))}</h1>
    <p class="lead">${esc(ctx.t('home.heroSub'))}</p>
    <div class="cta-row"><a class="btn btn-primary btn-lg" href="${href(ctx.lang, '/tests/' + (ctx.tests.find(t => t.hero) || featured[0]).id + '/')}" data-link>${esc(ctx.t('home.heroCta'))}${icon('arrow-right')}</a><a class="btn btn-quiet btn-lg" href="${ctx.tests.length > featured.length ? '#all-tests' : href(ctx.lang, '/tests/')}"${ctx.tests.length > featured.length ? '' : ' data-link'}>${esc(ctx.t('home.heroCta2'))}</a></div>
    <ul class="hero-points"><li>${icon('gift')}${esc(ctx.t('home.point1'))}</li><li>${icon('clock')}${esc(ctx.t('home.point2'))}</li><li>${icon('library')}${esc(ctx.t('home.point3'))}</li></ul>
  </div>
  <div class="hero-art" aria-hidden="true"><div class="hero-stage">${heroCast}</div></div>
</section>
${cont}
<section class="section" aria-labelledby="h-feat">
  <div class="sec-head"><h2 id="h-feat">${esc(ctx.t('home.featured'))}</h2><p>${esc(ctx.t('home.featuredSub'))}</p></div>
  <div class="fgrid">${featured.map(t => testCard(ctx, t, 'tcard-feature')).join('')}</div>
</section>
${dex}
${ctx.tests.length > featured.length ? `<section class="section" id="all-tests" aria-labelledby="h-all">
  <div class="sec-head"><h2 id="h-all">${esc(ctx.t('home.all'))}</h2><p>${esc(ctx.t('home.allSub', { n: ctx.tests.length }))}</p></div>
  ${catFilter(ctx, 'all')}
  <div data-cat-intro></div>
  ${testGrid(ctx, 'all', true)}
</section>` : adSlot('home-native', ctx.t('ads.label'))}
<p class="fine center">${icon('lock')}${esc(ctx.t('home.privacyNote'))}</p>
</div>`;
}

export function testsPage(ctx) {
  const cat = CAT_ORDER.includes(ctx.route.query.cat) ? ctx.route.query.cat : 'all';
  return `<div class="page page-tests">
<header class="page-head"><p class="eyebrow">${esc(ctx.t('tests.eyebrow'))}</p><h1>${esc(ctx.t('tests.title'))}</h1><p class="lead">${esc(ctx.t('tests.sub', { n: ctx.tests.length }))}</p></header>
${catFilter(ctx, cat)}
<div data-cat-intro>${catIntro(ctx, cat)}</div>
${testGrid(ctx, cat, true)}
</div>`;
}

export { catIntro, testGrid };

export function intro(ctx, shared) {
  const t = getTest(ctx, ctx.route.testId); const T = tt(ctx, t.id);
  const st = testStatus(ctx, t);
  const res = ctx.state.results[t.id];
  const modeIcon = { puzzle: 'puzzle', memory: 'eye', detect: 'search', chat: 'message-circle-heart', scene: 'theater', sim: 'gauge', story: 'book-open' }[t.play] || 'sparkles';
  let sharedHTML = '';
  if (shared && shared.ok) {
    const R = rt(ctx, t.id, shared.resultId);
    sharedHTML = `<section class="shared-card" aria-labelledby="h-shared">
  <div class="shared-art">${resultArt(t, shared.resultId)}</div>
  <div class="shared-copy"><p class="eyebrow">${esc(ctx.t('intro.sharedEyebrow'))}</p><h2 id="h-shared">${esc(R.name)}</h2>${shared.score != null ? `<p class="score-pill">${esc(ctx.t('result.score', { n: shared.score, total: t.questions.length }))}</p>` : ''}<p class="shared-line">“${esc(R.line)}”</p><p class="fine">${esc(ctx.t('intro.sharedNote'))}</p></div>
</section>`;
  } else if (shared && shared.invalid) {
    sharedHTML = `<p class="notice" role="status">${icon('info')}${esc(ctx.t('intro.sharedInvalid'))}</p>`;
  }
  const primary = st.kind === 'draft'
    ? `<a class="btn btn-primary btn-lg btn-block" href="${href(ctx.lang, '/tests/' + t.id + '/play')}" data-link data-action="resume">${icon('play')}${esc(ctx.t('intro.resume', { n: st.n, total: t.questions.length }))}</a><button class="btn btn-quiet btn-block" data-action="restart" type="button">${icon('rotate-ccw')}${esc(ctx.t('intro.restart'))}</button>`
    : `<a class="btn btn-primary btn-lg btn-block" href="${href(ctx.lang, '/tests/' + t.id + '/play')}" data-link data-action="start">${esc(shared && shared.ok ? ctx.t('intro.sharedCta') : res ? ctx.t('intro.retake') : ctx.t('intro.start'))}${icon('arrow-right')}</a>`;
  const mine = res ? `<a class="btn btn-tonal btn-block" href="${href(ctx.lang, '/tests/' + t.id + '/result')}" data-link>${icon('sparkles')}${esc(ctx.t('intro.viewResult'))}</a>` : '';
  const silhouettes = t.results.map((r, i) => {
    const got = res && res.r === r.id || (res && (res.prev || []).some(p => p.r === r.id));
    return `<li class="poss ${got ? 'is-got' : ''}" title="${got ? esc(rt(ctx, t.id, r.id).name) : '?'}">${resultArt(t, r.id, { silhouette: !got, pedestal: false, crop: true })}${got ? `<span>${esc(rt(ctx, t.id, r.id).name)}</span>` : '<span>???</span>'}</li>`;
  }).join('');
  return `<div class="page page-intro ${CATS[t.cat].dark ? 'is-dark' : ''}" data-cat="${t.cat}" style="${catVars(t.cat)}">
<section class="intro-hero">
  <div class="intro-art" aria-hidden="true"><span class="intro-glow"></span>${coverArt(t)}</div>
  <div class="intro-copy">
    <nav class="crumbs" aria-label="${esc(ctx.t('nav.breadcrumb'))}"><a href="${href(ctx.lang, '/tests/')}" data-link>${esc(ctx.t('nav.tests'))}</a>${icon('chevron-right')}<a href="${href(ctx.lang, '/tests/?cat=' + t.cat)}" data-link>${esc(ctx.t('cat.' + t.cat + '.name'))}</a></nav>
    <h1>${esc(T.title)}</h1>
    <p class="intro-hook">${esc(T.hook)}</p>
    <ul class="intro-meta">
      <li>${icon('list-checks')}${esc(ctx.t('card.q', { n: t.questions.length }))}</li>
      <li>${icon('clock')}${esc(ctx.t('card.min', { n: t.minutes }))}</li>
      <li>${icon(modeIcon)}${esc(ctx.t('mode.' + t.play))}</li>
    </ul>
  </div>
</section>
${sharedHTML}
<div class="intro-body">
  <div class="intro-actions">${primary}${mine}</div>
  <p class="intro-desc">${rich(T.intro)}</p>
  <section class="possible" aria-labelledby="h-poss"><h2 id="h-poss">${esc(ctx.t(t.kind === 'quiz' ? 'intro.possibleQuiz' : 'intro.possible', { n: t.results.length }))}</h2><ul class="poss-list">${silhouettes}</ul></section>
  ${adSlot('intro-banner', ctx.t('ads.label'))}
  <p class="fine">${icon('info')}${esc(ctx.t(t.kind === 'quiz' ? 'intro.noteQuiz' : 'intro.note'))}</p>
</div>
</div>`;
}

export function privacy(ctx) {
  const P = ctx.t('privacy');
  return `<div class="page page-doc">
<header class="page-head"><h1>${esc(P.title)}</h1><p class="lead">${esc(P.lead)}</p></header>
<div class="doc">${P.sections.map(s => `<section><h2>${esc(s.h)}</h2>${s.p.map(x => `<p>${esc(x)}</p>`).join('')}</section>`).join('')}
<section class="danger-zone"><h2>${esc(P.clearTitle)}</h2><p>${esc(P.clearBody)}</p><button class="btn btn-danger" type="button" data-action="clear-data">${icon('trash')}${esc(P.clear)}</button><p class="status" role="status" data-status></p></section>
<p class="fine">${esc(P.updated)}</p></div>
</div>`;
}

export function notFound(ctx) {
  return `<div class="page page-empty"><div class="empty-art" aria-hidden="true">${coverArt(ctx.tests[0], { silhouette: true })}</div><h1>${esc(ctx.t('errors.notFound'))}</h1><p class="lead">${esc(ctx.t('errors.notFoundSub'))}</p><a class="btn btn-primary" href="${href(ctx.lang)}" data-link>${esc(ctx.t('nav.home'))}</a></div>`;
}
