import { esc, rich, icon, href, tt, rt, catVars, catChip, testCard, coverArt, resultArt, testStatus, getTest } from './common.js';
import { CATS, CAT_ORDER } from '../config.js';
import { adSlot } from '../ads.js';

function catFilter(ctx, active) {
  const chip = (id, label, ic) => `<a class="fchip ${active === id ? 'is-on' : ''}" ${id === 'all' ? '' : `style="${catVars(id)}"`} href="${href(ctx.lang, '/tests/' + (id === 'all' ? '' : '?cat=' + id))}" data-filter="${id}" ${active === id ? 'aria-current="true"' : ''}>${ic ? icon(ic) : ''}${esc(label)}</a>`;
  return `<div class="filters">${chip('all', ctx.t('home.allCats'), 'sparkles')}${CAT_ORDER.filter(c => ctx.tests.some(t => t.cat === c)).map(c => chip(c, ctx.t('cat.' + c + '.name'), CATS[c].icon)).join('')}</div>`;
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

const topics = {
  love: ['love', 'loop'],
  relations: ['impression', 'charm'],
  values: ['motive', 'moral', 'shadow', 'fear'],
  thinking: ['genius']
};

export function topicLinks(ctx, active) {
  const keys = active === undefined ? Object.keys(topics) : ['all', ...Object.keys(topics)];
  return `<nav class="topic-links" aria-label="${esc(ctx.t('discovery.browse'))}">${keys.map(key => {
    const path = '/profiles/' + (key === 'all' ? '' : '?topic=' + key);
    return `<a data-link href="${href(ctx.lang,path)}" ${key === active ? 'aria-current="page"' : ''}>${esc(ctx.t('topics.'+key))}</a>`;
  }).join('')}</nav>`;
}

function exploreTabs(ctx, profilesActive) {
  return `<nav class="explore-tabs" aria-label="${esc(ctx.t('topics.explore'))}">${[['/profiles/', 'discovery.browse'], ['/tests/', 'tests.title']].map(([path,key],i) =>
    `<a data-link href="${href(ctx.lang,path)}" ${profilesActive === (i === 0) ? 'aria-current="page"' : ''}>${esc(ctx.t(key))}</a>`).join('')}</nav>`;
}

/**
 * The one test the home page puts first: a test in progress, otherwise the first one not
 * finished yet (the shadow test, then the signature tests, then the catalog), otherwise the
 * shadow test again.
 */
export function nextUp(ctx) {
  const drafts = ctx.tests.filter(t => testStatus(ctx, t).kind === 'draft').sort((a, b) => (ctx.state.drafts[b.id].t || 0) - (ctx.state.drafts[a.id].t || 0));
  if (drafts[0]) return { t: drafts[0], kind: 'draft', n: Object.keys(ctx.state.drafts[drafts[0].id].a).length };
  const featured = ctx.tests.filter(t => t.featured).sort((a, b) => a.featured - b.featured);
  const order = [...new Set([ctx.tests.find(t => t.id === 'shadow'), ...featured, ...ctx.tests].filter(Boolean))];
  const fresh = order.find(t => !ctx.state.results[t.id]);
  return fresh ? { t: fresh, kind: 'new' } : { t: order[0], kind: 'done' };
}

export function home(ctx) {
  const up = nextUp(ctx), lead = up.t, T = tt(ctx, lead.id);
  // Signature tests (character covers) and the rest (object covers) sit in separate grids so
  // the two art styles never share a row.
  const featured = ctx.tests.filter(t => t.featured && t !== lead).sort((a, b) => a.featured - b.featured);
  const more = ctx.tests.filter(t => !t.featured && t !== lead);
  const n = ctx.tests.filter(t => ctx.state.results[t.id]).length;
  const next = [5, 10, 15].find(m => n < m && m <= ctx.tests.length);
  const cta = up.kind === 'draft' ? ctx.t('intro.resume', { n: up.n, total: testStatus(ctx, lead).total }) : up.kind === 'done' ? ctx.t('intro.retake') : ctx.t('home.startNow');
  const grid = (list, cls) => `<div class="discovery-grid ${cls}">${list.map(t => testCard(ctx, t, 'tcard-feature')).join('')}</div>`;
  return `<div class="page page-home discovery">
<div class="home-first"><header class="discovery-head"><h1 id="h-hero">${rich(ctx.t('home.heroTitle'))}</h1></header>
<section class="lead-feature ${up.kind === 'draft' ? 'is-draft' : ''}" style="${catVars(lead.cat)}" data-cat="${lead.cat}" data-test="${lead.id}" aria-labelledby="lead-title">
 <div class="lead-visual" aria-hidden="true">${coverArt(lead, { pedestal: false, priority: true })}</div>
 <div class="lead-copy"><p class="lead-label">${esc(ctx.t('card.q', { n: lead.questions.length }))} · ${esc(ctx.t('card.min', { n: lead.minutes }))} · ${esc(ctx.t('home.point1'))}</p><h2 id="lead-title">${esc(T.title)}</h2><p class="lead-hook">${esc(T.hook)}</p>
 ${up.kind === 'draft' ? `<span class="mini-bar" aria-hidden="true"><i style="width:${up.n / testStatus(ctx, lead).total * 100}%"></i></span>` : ''}<a class="lead-cta" href="${href(ctx.lang, '/tests/' + lead.id + '/play')}" data-link>${esc(cta)}${icon('arrow-right')}</a></div>
</section></div>
<section class="section" aria-label="${esc(ctx.t('discovery.browse'))}"><h2>${esc(ctx.t('topics.heading'))}</h2><p class="lead">${esc(ctx.t('home.heroSub'))}</p>${topicLinks(ctx)}</section>
${featured.length ? `<section class="section discover-featured" aria-labelledby="h-feat"><div class="sec-head"><div><h2 id="h-feat">${esc(ctx.t('home.featured'))}</h2><p>${esc(ctx.t('home.featuredSub'))}</p></div><a class="section-link" href="${href(ctx.lang, '/tests/')}" data-link>${esc(ctx.t('nav.tests'))}${icon('arrow-right')}</a></div>${grid(featured, '')}</section>` : ''}
${more.length ? `<section class="section" id="all-tests" aria-labelledby="h-all"><div class="sec-head"><div><h2 id="h-all">${esc(ctx.t('home.more'))}</h2><p>${esc(ctx.t('home.moreSub', { n: more.length }))}</p></div></div>${grid(more, 'more-grid')}</section>` : ''}
${n ? `<section class="section dex-strip" aria-labelledby="h-dex"><a class="dex-card" href="${href(ctx.lang, '/collection/')}" data-link><div class="dex-copy"><p class="eyebrow">${esc(ctx.t('home.dexEyebrow'))}</p><h2 id="h-dex">${esc(ctx.t('home.dexTitle'))}</h2><p class="dex-sub">${esc(ctx.t('home.dexProgress', { n, total: ctx.tests.length }))}${next ? ' · ' + esc(ctx.t('home.dexNext', { n: next - n })) : ''}</p><div class="dex-bar" role="progressbar" aria-label="${esc(ctx.t('home.dexTitle'))}" aria-valuemin="0" aria-valuemax="${ctx.tests.length}" aria-valuenow="${n}"><i style="width:${n / ctx.tests.length * 100}%"></i></div></div><div class="dex-faces" aria-hidden="true">${ctx.tests.map(t => { const r = ctx.state.results[t.id]; return `<span class="dex-face ${r ? 'is-got' : ''}" style="${catVars(t.cat)}">${r ? resultArt(t, r.r, { pedestal: false, crop: true }) : coverArt(t, { silhouette: true, pedestal: false, crop: true })}</span>`; }).join('')}</div><span class="dex-go">${icon('arrow-right')}</span></a></section>` : ''}
${adSlot('home-native', ctx.t('ads.label'))}<p class="fine center">${icon('lock')}${esc(ctx.t('home.privacyNote'))}</p></div>`;
}

export function hasProfiles(t) {
  return t.kind === 'type' && !['sim', 'story'].includes(t.play);
}

function profileIcon(t, rid) {
  return `<span class="profile-icon" aria-hidden="true">${resultArt(t, rid, { pedestal: false, crop: true })}</span>`;
}

export function profileDetail(ctx, t, rid) {
  const T = tt(ctx, t.id), R = T.r[rid];
  const types = t.relationship?.results || t.results;
  const current = types.find(x => x.id === rid);
  const index = types.indexOf(current);
  let other;
  let scene;
  if (t.relationship) {
    other = types[index ^ 1];
    const q = t.relationship.base.find(q => q.axis === 2);
    const Q = T.q[q.id];
    const cid = Object.keys(q.sides).find(cid => q.sides[cid] === index % 2);
    scene = [Q.s, Q[cid], Q[cid === 'a' ? 'b' : 'a']];
  } else {
    const candidates = types.filter(x => x !== current).sort((a,b) =>
      b.traits.filter(k => current.traits.includes(k)).length - a.traits.filter(k => current.traits.includes(k)).length);
    for (const candidate of candidates) {
      const q = t.questions.find(q => Object.values(q.c).includes(rid) && Object.values(q.c).includes(candidate.id));
      if (!q) continue;
      other = candidate;
      const Q = T.q[q.id];
      scene = [Q.ctx || Q.s, ...[rid, other.id].map(id => Q[Object.keys(q.c).find(cid => q.c[cid] === id)])];
      break;
    }
  }
  const compare = other ? `<section class="rsec"><h2>${esc(ctx.t('discovery.compare'))}</h2><p>${rich(scene[0])}</p><dl><dt>${esc(R.name)}</dt><dd>${esc(scene[1])}</dd><dt><a data-link href="${href(ctx.lang,'/profiles/'+t.id+'/'+other.id+'/')}">${esc(T.r[other.id].name)}</a></dt><dd>${esc(scene[2])}</dd></dl></section>` : '';
  const topic = Object.keys(topics).find(key => topics[key].includes(t.id));
  const draft = testStatus(ctx,t).kind === 'draft';
  return `<article class="page page-doc" style="${catVars(t.cat)}"><header class="page-head"><a data-link href="${href(ctx.lang,'/profiles/?topic='+topic)}">${esc(ctx.t('discovery.browse'))}</a><p>${esc(T.short)}</p><h1 class="profile-title">${profileIcon(t, rid)}<span>${esc(R.name)}</span></h1><p class="lead">${esc(R.line)}</p>
    <a class="btn btn-primary" data-link href="${href(ctx.lang,'/tests/'+t.id+'/play')}">${esc(ctx.t(draft ? 'home.continue' : 'discovery.start'))}</a></header>
    <div class="doc"><p>${rich(R.summary)}</p>${compare}
    ${['strengths', 'snags'].map(key => R[key]?.length ? `<h2>${esc(ctx.t('result.'+key))}</h2><p>${esc(R[key][0])}</p>` : '').join('')}${R.tip ? `<h2>${esc(ctx.t('result.tip'))}</h2><p>${rich(R.tip)}</p>` : ''}</div></article>`;

}

export function profiles(ctx) {
  const topic = ctx.route.query.topic;
  const active = Object.hasOwn(topics, topic) ? topic : 'all';
  const ids = active === 'all' ? Object.values(topics).flat() : topics[active];
  return `<div class="page"><header class="page-head"><h1>${esc(ctx.t('discovery.browse'))}</h1></header>${exploreTabs(ctx,true)}${topicLinks(ctx,active)}${ids.map(id => {
    const t = getTest(ctx,id);
    return `<section class="section"><h2>${esc(tt(ctx,id).short)}</h2><ul class="topic-grid">${(t.relationship?.results || t.results).map(r => {
      const R = rt(ctx,id,r.id);
      return `<li><a class="topic-card" data-link href="${href(ctx.lang,'/profiles/'+id+'/'+r.id+'/')}">${profileIcon(t,r.id)}<span><strong>${esc(R.name)}</strong><small>${rich(t.relationship ? R.summary.split(/(?<=[.!?。！？])\s*/u)[0] : R.line)}</small></span></a></li>`;
    }).join('')}</ul></section>`;
  }).join('')}</div>`;
}

export function testsPage(ctx) {
  const cat = CAT_ORDER.includes(ctx.route.query.cat) ? ctx.route.query.cat : 'all';
  return `<div class="page page-tests">
<header class="page-head"><p class="eyebrow">${esc(ctx.t('tests.eyebrow'))}</p><h1>${esc(ctx.t('tests.title'))}</h1><p class="lead">${esc(ctx.t('tests.sub', { n: ctx.tests.length }))}</p></header>
${exploreTabs(ctx,false)}
${catFilter(ctx, cat)}
<div data-cat-intro>${catIntro(ctx, cat)}</div>
<h2 class="sr-only">${esc(ctx.t('home.all'))}</h2>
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
  <p class="eyebrow">${esc(ctx.t('intro.sharedEyebrow'))}</p>
  <div class="shared-art">${resultArt(t, shared.resultId, { priority: true })}</div>
  <div class="shared-copy"><h2 id="h-shared">${esc(R.name)}</h2>${shared.score != null ? `<p class="score-pill">${esc(ctx.t('result.score', { n: shared.score, total: t.questions.length }))}</p>` : ''}<p class="shared-line">“${esc(R.line)}”</p></div>
</section>`;
  } else if (shared && shared.invalid) {
    sharedHTML = `<p class="notice" role="status">${icon('info')}${esc(ctx.t('intro.sharedInvalid'))}</p>`;
  }
  const primary = st.kind === 'draft'
    ? `<a class="btn btn-primary btn-lg btn-block" href="${href(ctx.lang, '/tests/' + t.id + '/play')}" data-link data-action="resume">${icon('play')}${esc(ctx.t('intro.resume', { n: st.n, total: st.total }))}</a><button class="btn btn-quiet btn-block" data-action="restart" type="button">${icon('rotate-ccw')}${esc(ctx.t('intro.restart'))}</button>`
    : `<a class="btn btn-primary btn-lg btn-block" href="${href(ctx.lang, '/tests/' + t.id + '/play')}" data-link data-action="start">${esc(shared && shared.ok ? ctx.t('intro.sharedCta') : res ? ctx.t('intro.retake') : ctx.t('intro.start'))}${icon('arrow-right')}</a>`;
  const mine = res ? `<a class="btn btn-tonal btn-block" href="${href(ctx.lang, '/tests/' + t.id + '/result')}" data-link>${icon('sparkles')}${esc(ctx.t('intro.viewResult'))}</a>` : '';
  const types = t.relationship?.results || t.results;
  const current = types.find(x => x.id === rid);
  const index = types.indexOf(current);
  let other;
  let scene;
  if (t.relationship) {
    other = types[index ^ 1];
    const q = t.relationship.base.find(q => q.axis === 2);
    const Q = T.q[q.id];
    const cid = Object.keys(q.sides).find(cid => q.sides[cid] === index % 2);
    scene = [Q.s, Q[cid], Q[cid === 'a' ? 'b' : 'a']];
  } else {
    const candidates = types.filter(x => x !== current).sort((a,b) =>
      b.traits.filter(k => current.traits.includes(k)).length - a.traits.filter(k => current.traits.includes(k)).length);
    for (const candidate of candidates) {
      const q = t.questions.find(q => Object.values(q.c).includes(rid) && Object.values(q.c).includes(candidate.id));
      if (!q) continue;
      other = candidate;
      const Q = T.q[q.id];
      scene = [Q.ctx || Q.s, ...[rid, other.id].map(id => Q[Object.keys(q.c).find(cid => q.c[cid] === id)])];
      break;
    }
  }
  const compare = other ? `<section class="rsec"><h2>${esc(ctx.t('discovery.compare'))}</h2><p>${rich(scene[0])}</p><dl><dt>${esc(R.name)}</dt><dd>${esc(scene[1])}</dd><dt><a data-link href="${href(ctx.lang,'/profiles/'+t.id+'/'+other.id+'/')}">${esc(T.r[other.id].name)}</a></dt><dd>${esc(scene[2])}</dd></dl></section>` : '';
  const topic = Object.keys(topics).find(key => topics[key].includes(t.id));
  const draft = testStatus(ctx,t).kind === 'draft';
  return `<article class="page page-doc" style="${catVars(t.cat)}"><header class="page-head"><a data-link href="${href(ctx.lang,'/profiles/?topic='+topic)}">${esc(ctx.t('discovery.browse'))}</a><p>${esc(T.short)}</p><h1 class="profile-title">${profileIcon(t, rid)}<span>${esc(R.name)}</span></h1><p class="lead">${esc(R.line)}</p>
    <a class="btn btn-primary" data-link href="${href(ctx.lang,'/tests/'+t.id+'/play')}">${esc(ctx.t(draft ? 'home.continue' : 'discovery.start'))}</a></header>
    <div class="doc"><p>${rich(R.summary)}</p>${compare}
    ${['strengths', 'snags'].map(key => R[key]?.length ? `<h2>${esc(ctx.t('result.'+key))}</h2><p>${esc(R[key][0])}</p>` : '').join('')}${R.tip ? `<h2>${esc(ctx.t('result.tip'))}</h2><p>${rich(R.tip)}</p>` : ''}</div></article>`;

}

export function profiles(ctx) {
  const topic = ctx.route.query.topic;
  const active = Object.hasOwn(topics, topic) ? topic : 'all';
  const ids = active === 'all' ? Object.values(topics).flat() : topics[active];
  return `<div class="page"><header class="page-head"><h1>${esc(ctx.t('discovery.browse'))}</h1></header>${exploreTabs(ctx,true)}${topicLinks(ctx,active)}${ids.map(id => {
    const t = getTest(ctx,id);
    return `<section class="section"><h2>${esc(tt(ctx,id).short)}</h2><ul class="topic-grid">${(t.relationship?.results || t.results).map(r => {
      const R = rt(ctx,id,r.id);
      return `<li><a class="topic-card" data-link href="${href(ctx.lang,'/profiles/'+id+'/'+r.id+'/')}">${profileIcon(t,r.id)}<span><strong>${esc(R.name)}</strong><small>${rich(t.relationship ? R.summary.split(/(?<=[.!?。！？])\s*/u)[0] : R.line)}</small></span></a></li>`;
    }).join('')}</ul></section>`;
  }).join('')}</div>`;
}

export function testsPage(ctx) {
  const cat = CAT_ORDER.includes(ctx.route.query.cat) ? ctx.route.query.cat : 'all';
  return `<div class="page page-tests">
<header class="page-head"><p class="eyebrow">${esc(ctx.t('tests.eyebrow'))}</p><h1>${esc(ctx.t('tests.title'))}</h1><p class="lead">${esc(ctx.t('tests.sub', { n: ctx.tests.length }))}</p></header>
${exploreTabs(ctx,false)}
${catFilter(ctx, cat)}
<div data-cat-intro>${catIntro(ctx, cat)}</div>
<h2 class="sr-only">${esc(ctx.t('home.all'))}</h2>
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
  <div class="shared-copy"><p class="eyebrow">${esc(ctx.t('intro.sharedEyebrow'))}</p><h2 id="h-shared">${esc(R.name)}</h2>${shared.score != null ? `<p class="score-pill">${esc(ctx.t('result.score', { n: shared.score, total: t.questions.length }))}</p>` : ''}<p class="shared-line">“${esc(R.line)}”</p><p>${rich(R.summary)}</p><p class="fine">${esc(ctx.t('intro.sharedNote'))}</p></div>
</section>`;
  } else if (shared && shared.invalid) {
    sharedHTML = `<p class="notice" role="status">${icon('info')}${esc(ctx.t('intro.sharedInvalid'))}</p>`;
  }
  const primary = st.kind === 'draft'
    ? `<a class="btn btn-primary btn-lg btn-block" href="${href(ctx.lang, '/tests/' + t.id + '/play')}" data-link data-action="resume">${icon('play')}${esc(ctx.t('intro.resume', { n: st.n, total: st.total }))}</a><button class="btn btn-quiet btn-block" data-action="restart" type="button">${icon('rotate-ccw')}${esc(ctx.t('intro.restart'))}</button>`
    : `<a class="btn btn-primary btn-lg btn-block" href="${href(ctx.lang, '/tests/' + t.id + '/play')}" data-link data-action="start">${esc(shared && shared.ok ? ctx.t('intro.sharedCta') : res ? ctx.t('intro.retake') : ctx.t('intro.start'))}${icon('arrow-right')}</a>`;
  const mine = res ? `<a class="btn btn-tonal btn-block" href="${href(ctx.lang, '/tests/' + t.id + '/result')}" data-link>${icon('sparkles')}${esc(ctx.t('intro.viewResult'))}</a>` : '';
  const types = t.relationship?.results || t.results;
  const options = t.kind === 'quiz' ? Object.values(T.areas).map(area => `<li>${esc(area)}</li>`).join('') :
    types.map(r => {
      const R = ctx.L.tests[t.id].r[r.id];
      if (t.play === 'story' && R.teaser) return `<li>${esc(R.teaser)}</li>`;
      const link = hasProfiles(t) ? `<a data-link href="${href(ctx.lang,'/profiles/'+t.id+'/'+r.id+'/')}">${esc(ctx.t('discovery.compare'))}</a>` : '';
      return `<li><details><summary>${profileIcon(t, r.id)}${esc(R.name)}</summary><p>${rich(R.summary)}</p>${link}</details></li>`;
    }).join('');
  // On a phone the first screen holds the start button: the friend's result (from a shared
  // link) or the cover, the title, and the button. The details follow below.
  const fromFriend = shared && shared.ok;
  return `<div class="page page-intro ${CATS[t.cat].dark ? 'is-dark' : ''} ${fromFriend ? 'is-shared' : ''}" data-cat="${t.cat}" style="${catVars(t.cat)}">
<div class="intro-first">
${sharedHTML}
<section class="intro-hero">
  ${fromFriend ? '' : `<div class="intro-art" aria-hidden="true"><span class="intro-glow"></span>${coverArt(t, { pedestal: false, priority: true })}</div>`}
  <div class="intro-copy">
    <nav class="crumbs" aria-label="${esc(ctx.t('nav.breadcrumb'))}"><a href="${href(ctx.lang, '/tests/')}" data-link>${esc(ctx.t('nav.tests'))}</a>${icon('chevron-right')}<a href="${href(ctx.lang, '/tests/?cat=' + t.cat)}" data-link>${esc(ctx.t('cat.' + t.cat + '.name'))}</a></nav>
    <h1>${esc(T.title)}</h1>
    <p class="intro-hook">${esc(T.hook)}</p>
    <ul class="intro-meta">
      <li>${icon('list-checks')}${esc(t.relationship && !ctx.state.drafts[t.id]?.a?.q1 ? ctx.t('topics.range') : ctx.t('card.q', { n: t.questions.length }))}</li>
      <li>${icon('clock')}${esc(ctx.t('card.min', { n: t.minutes }))}</li>
      <li>${icon(modeIcon)}${esc(ctx.t('mode.' + (t.relationship && st.kind !== 'draft' ? 'scene' : t.play)))}</li>
    </ul>
  </div>
</section>
<div class="intro-actions">${primary}${mine}</div>
</div>
<div class="intro-body">
  ${fromFriend ? `<p class="fine shared-note">${icon('lock')}${esc(ctx.t('intro.sharedNote'))}</p>` : ''}
  <p class="intro-desc">${rich(T.intro)}</p>
  <section class="possible" aria-labelledby="h-poss"><h2 id="h-poss">${esc(ctx.t(t.kind === 'quiz' ? 'result.areas' : t.play === 'story' ? 'mode.story' : 'discovery.browse'))}</h2><ul class="profile-options">${options}</ul></section>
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
