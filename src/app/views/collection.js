import { topicLinks } from './pages.js';
import { esc, rich, icon, href, tt, rt, catVars, resultArt, coverArt } from './common.js';
import { CATS, CAT_ORDER, TRAITS } from '../config.js';
import { buildProfile } from '../profile.js';

function traitBars(ctx, p) {
  const max = Math.max(1, ...Object.values(p.scores));
  return `<ul class="tbars">${TRAITS.map(k => `<li class="${k === p.top ? 'is-top' : ''}"><span>${esc(ctx.t('traits.' + k + '.noun'))}</span><span class="tbar"><i style="width:${p.scores[k] / max * 100}%"></i></span></li>`).join('')}</ul>`;
}

export function profileTitle(ctx, p) {
  return ctx.t('profile.titleFmt', { adj: ctx.t('traits.' + p.second + '.adj'), noun: ctx.t('traits.' + p.top + '.noun') });
}

function profileCard(ctx, p) {
  const next = [5, 10, 15].find(m => p.n < m && m <= p.total);
  if (p.level === 0) {
    return `<section class="profile profile-locked" aria-labelledby="h-prof"><div class="profile-lock">${icon('lock')}</div><div><p class="eyebrow">${esc(ctx.t('profile.eyebrow'))}</p><h2 id="h-prof">${esc(ctx.t('profile.lockedTitle'))}</h2><p>${esc(ctx.t('profile.lockedBody', { n: 5 - p.n }))}</p><div class="steps">${[5, 10, 15].filter(m=>m<=p.total).map(m => `<span class="${p.n >= m ? 'is-on' : ''}"><b>${m}</b>${esc(ctx.t('profile.step' + m))}</span>`).join('')}</div></div></section>`;
  }
  const top = ctx.t('traits.' + p.top);
  const kw = [p.top, p.second, p.third].map(k => `<span class="kw">#${esc(ctx.t('traits.' + k + '.adj'))}</span>`).join('');
  const levelName = ctx.t('profile.level' + p.level);
  let body = '';
  if (p.level === 1) {
    body = `<h2 id="h-prof">${esc(ctx.t('profile.coreIs', { noun: top.noun }))}</h2><p>${esc(top.desc)}</p><div class="kws">${kw}</div>`;
  } else {
    const sec = ctx.t('traits.' + p.second);
    body = `<h2 id="h-prof">${esc(profileTitle(ctx, p))}</h2><p>${esc(top.desc)} ${esc(sec.mix)}</p><div class="kws">${kw}</div>${traitBars(ctx, p)}`;
    if (p.level === 3) {
      body += `<div class="selves">${CAT_ORDER.filter(c => p.done.some(d => d.test.cat === c)).map(c => {
        const items = p.done.filter(d => d.test.cat === c);
        return `<div class="self" style="${catVars(c)}"><span class="self-cat">${icon(CATS[c].icon)}${esc(ctx.t('profile.selfOf', { cat: ctx.t('cat.' + c + '.name') }))}</span><span class="self-names">${items.map(d => esc(rt(ctx, d.test.id, d.resultId).name)).join(' · ')}</span></div>`;
      }).join('')}</div>`;
    }
  }
  return `<section class="profile profile-l${p.level}" aria-labelledby="h-prof">
  <div class="profile-head"><span class="profile-level">${icon(p.level === 3 ? 'crown' : p.level === 2 ? 'gem' : 'sparkles')}${esc(levelName)}</span>${next ? `<span class="profile-next">${esc(ctx.t('profile.nextAt', { n: next - p.n, m: next }))}</span>` : ''}</div>
  ${body}
  <div class="profile-actions"><button class="btn btn-primary btn-sm" type="button" data-action="save-profile">${icon('download')}${esc(ctx.t('profile.save'))}</button></div>
  <p class="status" role="status" data-status></p>
</section>`;
}

export function collection(ctx) {
  const p = buildProfile(ctx.tests, ctx.state.results);
  const pct = Math.round(p.n / p.total * 100);
  const ring = `<div class="ring" style="--p:${pct}" role="img" aria-label="${esc(ctx.t('collection.progress', { n: p.n, total: p.total }))}"><span><b>${p.n}</b>/${p.total}</span></div>`;
  const groups = CAT_ORDER.filter(c => ctx.tests.some(t => t.cat === c)).map(c => {
    const list = ctx.tests.filter(t => t.cat === c);
    const got = list.filter(t => ctx.state.results[t.id]).length;
    return `<section class="dex-group" style="${catVars(c)}" aria-labelledby="h-${c}">
  <div class="dex-ghead"><h2 id="h-${c}">${icon(CATS[c].icon)}${esc(ctx.t('cat.' + c + '.name'))}</h2><span>${got}/${list.length}</span></div>
  <ul class="dex-grid">${list.map(t => {
      const r = ctx.state.results[t.id];
      const T = tt(ctx, t.id);
      if (r) {
        const R = rt(ctx, t.id, r.r);
        return `<li><a class="slot is-got ${CATS[c].dark ? 'is-dark' : ''}" href="${href(ctx.lang, '/tests/' + t.id + '/result')}" data-link><span class="slot-art">${resultArt(t, r.r)}</span><span class="slot-name">${esc(R.name)}</span><span class="slot-test">${esc(T.short)}${r.s != null ? ' · ' + r.s + '/' + t.questions.length : ''}</span></a></li>`;
      }
      return `<li><a class="slot" href="${href(ctx.lang, '/tests/' + t.id + '/')}" data-link><span class="slot-art">${coverArt(t, { silhouette: true })}</span><span class="slot-name">${esc(T.short)}</span><span class="slot-test">${icon('play')}${esc(ctx.t('collection.start'))}</span></a></li>`;
    }).join('')}</ul>
</section>`;
  }).join('');
  return `<div class="page page-collection">
<header class="page-head"><h1>${esc(ctx.t('discovery.history'))}</h1></header>
${ctx.tests.filter(t => ctx.state.drafts[t.id]).map(t => `<a class="topic-card" data-link href="${href(ctx.lang,'/tests/'+t.id+'/play')}"><strong>${esc(ctx.t('home.continue'))} · ${esc(tt(ctx,t.id).short)}</strong></a>`).join('')}
${p.n ? `<section><h2>${esc(ctx.t('topics.recent'))}</h2><ul class="topic-grid">${[...p.done].sort((a,b) => ctx.state.results[b.test.id].t - ctx.state.results[a.test.id].t).map(({test:t,resultId}) =>
  `<li><a class="topic-card" data-link href="${href(ctx.lang,'/tests/'+t.id+'/result')}"><span class="profile-icon" aria-hidden="true">${resultArt(t,resultId,{pedestal:false,crop:true})}</span><span><strong>${esc(rt(ctx,t.id,resultId).name)}</strong><small>${esc(tt(ctx,t.id).short)} · ${esc(ctx.t('intro.viewResult'))}</small></span></a></li>`).join('')}</ul></section>`
  : `<h2>${esc(ctx.t('topics.heading'))}</h2>${topicLinks(ctx)}`}
<details class="section"><summary>${esc(ctx.t('topics.archive'))}</summary>${groups}${ring}${profileCard(ctx, p)}</details>
<section class="dex-data"><p>${icon('lock')}${esc(ctx.t('collection.local'))}</p><a class="btn btn-quiet btn-sm" href="${href(ctx.lang, '/privacy/')}" data-link>${icon('settings')}${esc(ctx.t('collection.manage'))}</a></section>
</div>`;
}

export { buildProfile };
