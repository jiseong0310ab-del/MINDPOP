import { esc, rich, paras, icon, href, tt, rt, catVars, testCard, coverArt, resultArt, testStatus, getTest } from './common.js';
import { CATS, TOPICS, TOPIC_ORDER, TOPIC_CAT, TOPIC_ICON, CAT_TO_TOPIC, topicOf } from '../config.js';
import { adSlot } from '../ads.js';
import { socialText } from '../social.js';

function topicFilter(ctx, active) {
  const chip = (id, label, ic) => `<a class="fchip ${active === id ? 'is-on' : ''}" ${id === 'all' ? '' : `style="${catVars(TOPIC_CAT[id])}"`} href="${href(ctx.lang, '/tests/' + (id === 'all' ? '' : '?topic=' + id))}" data-filter="${id}" ${active === id ? 'aria-current="true"' : ''}>${ic ? icon(ic) : ''}${esc(label)}</a>`;
  return `<div class="filters">${chip('all', ctx.t('home.allCats'), 'sparkles')}${TOPIC_ORDER.map(k => chip(k, ctx.t('topics.' + k), TOPIC_ICON[k])).join('')}</div>`;
}

/** Topic from ?topic=, or from an old ?cat= link. */
export function activeTopic(query = {}) {
  if (TOPIC_ORDER.includes(query.topic)) return query.topic;
  return CAT_TO_TOPIC[query.cat] || 'all';
}

function testGrid(ctx, topic, withAd) {
  const ids = topic === 'all' ? TOPIC_ORDER.flatMap(k => TOPICS[k]) : TOPICS[topic] || [];
  const list = ids.map(id => getTest(ctx, id)).filter(Boolean);
  const ad = withAd ? adSlot('home-native', ctx.t('ads.label')) : '';
  const lower = withAd && list.length > 10 ? adSlot('lower-native', ctx.t('ads.label')) : '';
  return `<div class="tgrid" data-grid>${list.map((t, i) => testCard(ctx, t) + (ad && i === Math.min(3, list.length - 1) ? ad : '') + (lower && i === 11 ? lower : '')).join('')}</div>`;
}

function topicIntro(ctx, topic) {
  if (topic === 'all') return '';
  return `<p class="cat-intro" style="${catVars(TOPIC_CAT[topic])}">${icon(TOPIC_ICON[topic])}${esc(ctx.t('topicTag.' + topic))}</p>`;
}

// The type library lists only tests that have browsable result types.
const topics = Object.fromEntries(TOPIC_ORDER.map(k => [k, TOPICS[k].filter(id => !['brain', 'observe', 'gullible', 'novel', 'startup', 'restart'].includes(id))]).filter(([, ids]) => ids.length));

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

// Topic order is editorial, not a popularity claim. Existing test IDs and links stay intact.
const homeTopics = TOPICS;
export function nextUp(ctx) {
  const order = ['shadow','love','impression','motive','genius', ...Object.values(homeTopics).flat()];
  const tests = [...new Set(order)].map(id => getTest(ctx,id)).filter(Boolean);
  const fresh = tests.find(t => !ctx.state.results[t.id] && testStatus(ctx,t).kind !== 'draft');
  return {t:fresh || tests[0],kind:fresh?'new':'done'};
}
export function home(ctx) {
  const {t:lead,kind} = nextUp(ctx), T = tt(ctx,lead.id);
  const drafts = ctx.tests.filter(t=>testStatus(ctx,t).kind==='draft').sort((a,b)=>(ctx.state.drafts[b.id].t||0)-(ctx.state.drafts[a.id].t||0));
  const d = drafts[0], ds = d && testStatus(ctx,d);
  const section = (key,ids) => {
    const list = ids.map(id=>getTest(ctx,id)).filter(t=>t && t!==lead);
    if (!list.length) return '';
    return `<section class="section topic-section" id="topic-${key}" aria-labelledby="h-${key}"><div class="sec-head"><h2 id="h-${key}">${esc(ctx.t('topics.'+key))}</h2></div><div class="discovery-grid topic-test-grid">${list.map(t=>testCard(ctx,t,'tcard-feature')).join('')}</div></section>`;
  };
  return `<div class="page page-home discovery home-personality${d ? ' has-resume' : ''}">
<header class="discovery-head"><h1 id="h-hero">${rich(ctx.t('home.heroTitle'))}</h1><p class="lead">${esc(ctx.t('home.heroSub'))}</p></header>
${d ? `<a class="resume-band home-resume" data-link href="${href(ctx.lang,'/tests/'+d.id+'/play')}"><span><small>${esc(ctx.t('home.continue'))}</small><strong>${esc(tt(ctx,d.id).short)}</strong></span><span>${esc(ctx.t('intro.resume',{n:ds.n,total:ds.total}))} ${icon('arrow-right')}</span></a>` : ''}
<section class="lead-feature" style="${catVars(lead.cat)}" data-cat="${lead.cat}" data-test="${lead.id}" aria-labelledby="lead-title">
 <div class="lead-copy"><p class="lead-label"><span>${esc(ctx.t('home.featured'))}</span><span class="lead-time">${esc(ctx.t('card.min',{n:lead.minutes}))}</span></p><h2 id="lead-title">${esc(T.title)}</h2><p class="lead-hook">${esc(T.siteHook || T.hook)}</p><a class="lead-cta" href="${href(ctx.lang,'/tests/'+lead.id+'/play')}" data-link>${esc(ctx.t(kind==='done'?'intro.retake':'home.startNow'))}${icon('arrow-right')}</a></div>
 <div class="lead-visual" aria-hidden="true">${coverArt(lead,{pedestal:false,priority:true})}</div>
</section>
<nav class="home-mood" aria-label="${esc(socialText(ctx.lang,'moodTitle'))}"><span>${esc(socialText(ctx.lang,'moodTitle'))}</span>${[['moodMe','shadow'],['moodLove','love'],['moodFriend','impression'],['moodBrain','brain']].map(([key,id])=>`<a data-link href="${href(ctx.lang,'/tests/'+id+'/')}">${esc(socialText(ctx.lang,key))}</a>`).join('')}</nav>
${adSlot('home-native',ctx.t('ads.label'))}
<nav class="home-topic-nav" aria-label="${esc(ctx.t('topics.heading'))}">${Object.keys(homeTopics).map(key=>`<a href="#topic-${key}">${esc(ctx.t('topics.'+key))}</a>`).join('')}</nav>
${section('love',homeTopics.love)}
${section('personality',homeTopics.personality)}
${section('relations',homeTopics.relations)}
${adSlot('lower-native',ctx.t('ads.label'))}
${section('values',homeTopics.values)}
${section('thinking',homeTopics.thinking)}
<section class="section home-explore"><a class="btn btn-tonal btn-block" href="${href(ctx.lang,'/tests/')}" data-link>${esc(ctx.t('tests.title'))}${icon('arrow-right')}</a></section>
<p class="fine center">${icon('lock')}${esc(ctx.t('home.privacyNote'))}</p></div>`;
}

export function hasProfiles(t) {
  return t.kind === 'type' && !['sim', 'story'].includes(t.play);
}

function profileIcon(t, rid) {
  return `<span class="profile-icon" aria-hidden="true">${resultArt(t, rid, { pedestal: false, crop: true, thumbnail:'small' })}</span>`;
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
  const topic = topicOf(t.id);
  const draft = testStatus(ctx,t).kind === 'draft';
  return `<article class="page page-doc" style="${catVars(t.cat)}"><header class="page-head"><nav class="crumbs" aria-label="${esc(ctx.t('nav.breadcrumb'))}"><a data-link href="${href(ctx.lang,'/profiles/?topic='+topic)}">${esc(ctx.t('discovery.browse'))}</a>${icon('chevron-right')}<a data-link href="${href(ctx.lang,'/tests/'+t.id+'/')}">${esc(T.short)}</a></nav><h1 class="profile-title">${profileIcon(t, rid)}<span>${esc(R.name)}</span></h1><p class="lead">${esc(R.line)}</p>
    <a class="btn btn-primary" data-link href="${href(ctx.lang,'/tests/'+t.id+'/play')}">${esc(ctx.t(draft ? 'home.continue' : 'discovery.start'))}</a></header>
    <div class="doc">${paras(R.summary)}${compare}${adSlot('article-native', ctx.t('ads.label'))}
    ${['strengths', 'snags'].map(key => R[key]?.length ? `<h2>${esc(ctx.t('result.'+key))}</h2><p>${esc(R[key][0])}</p>` : '').join('')}${R.tip ? `<h2>${esc(ctx.t('result.tip'))}</h2>${paras(R.tip)}` : ''}</div></article>`;

}

export function profiles(ctx) {
  const topic = ctx.route.query.topic;
  const active = Object.hasOwn(topics, topic) ? topic : 'all';
  const ids = active === 'all' ? Object.values(topics).flat() : topics[active];
  return `<div class="page"><header class="page-head"><h1>${esc(ctx.t('discovery.browse'))}</h1></header>${exploreTabs(ctx,true)}${topicLinks(ctx,active)}${ids.map((id, n) => {
    const t = getTest(ctx,id);
    return `<section class="section"><h2>${esc(tt(ctx,id).short)}</h2><ul class="topic-grid">${(t.relationship?.results || t.results).map(r => {
      const R = rt(ctx,id,r.id);
      return `<li><a class="topic-card" data-link href="${href(ctx.lang,'/profiles/'+id+'/'+r.id+'/')}">${profileIcon(t,r.id)}<span><strong>${esc(R.name)}</strong><small>${rich(R.line)}</small></span></a></li>`;
    }).join('')}</ul></section>` + ((n === 1 || n === 5) && n < ids.length - 1 ? adSlot('list-native', ctx.t('ads.label')) : '');
  }).join('')}</div>`;
}

export function testsPage(ctx) {
  const topic = activeTopic(ctx.route.query);
  return `<div class="page page-tests">
<header class="page-head"><p class="eyebrow">${esc(ctx.t('tests.eyebrow'))}</p><h1>${esc(ctx.t('tests.title'))}</h1><p class="lead">${esc(ctx.t('tests.sub', { n: ctx.tests.length }))}</p></header>
${exploreTabs(ctx,false)}
${topicFilter(ctx, topic)}
<div data-cat-intro>${topicIntro(ctx, topic)}</div>
<h2 class="sr-only">${esc(ctx.t('home.all'))}</h2>
${testGrid(ctx, topic, true)}
</div>`;
}

export { topicIntro, testGrid };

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
  const plainOptions = t.kind === 'quiz' || t.play === 'story';
  const relatedTopic = topicOf(t.id);
  const options = t.kind === 'quiz' ? Object.values(T.areas || {}).map(area => `<li>${esc(area)}</li>`).join('') :
    types.map(r => {
      const R = ctx.L.tests[t.id].r[r.id];
      if (t.play === 'story') return `<li>${esc(R.teaser || R.line || R.name)}</li>`;
      const link = hasProfiles(t) ? `<a data-link href="${href(ctx.lang,'/profiles/'+t.id+'/'+r.id+'/')}">${esc(ctx.t('discovery.compare'))}</a>` : '';
      return `<li class="possible-teaser">${profileIcon(t, r.id)}<span class="possible-copy"><strong>${esc(R.name)}</strong>${R.line ? `<span>${esc(R.line)}</span>` : ''}</span>${link}</li>`;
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
    <nav class="crumbs" aria-label="${esc(ctx.t('nav.breadcrumb'))}"><a href="${href(ctx.lang, '/tests/')}" data-link>${esc(ctx.t('nav.tests'))}</a>${icon('chevron-right')}<a href="${href(ctx.lang, '/tests/?topic=' + relatedTopic)}" data-link>${esc(ctx.t('topics.' + relatedTopic))}</a></nav>
    <h1>${esc(T.title)}</h1>
    <p class="intro-hook">${esc(T.siteHook || T.hook)}</p>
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
  ${paras(T.intro, 'intro-desc')}
  <section class="possible" aria-labelledby="h-poss">
    <div class="possible-heading">${t.play === 'story' ? '<span class="possible-prop" aria-hidden="true">'+icon('book-open')+'</span>' : ''}<h2 id="h-poss">${esc(ctx.t(t.kind === 'quiz' ? 'result.areas' : t.play === 'story' ? 'intro.storyTeasers' : 'intro.possibleTypes'))}</h2></div>
    ${plainOptions ? '' : `<p class="possible-note">${esc(socialText(ctx.lang,'spoilerNote'))}</p>`}
    <ul class="profile-options ${plainOptions ? 'profile-options-plain' : 'profile-options-types'}">${options}</ul>
  </section>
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
