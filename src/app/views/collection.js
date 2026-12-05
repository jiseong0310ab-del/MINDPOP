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
  <div class="profile-head"><span class="profile-level">${icon('user-round')}${esc(levelName)}</span></div>
  ${body}
  <div class="profile-actions"><button class="btn btn-primary btn-sm" type="button" data-action="save-profile">${icon('download')}${esc(ctx.t('profile.save'))}</button></div>
  <p class="status" role="status" data-status></p>
</section>`;
}

export function collection(ctx) {
  const p = buildProfile(ctx.tests, ctx.state.results);
  const groups = [
    ['personality',['shadow','fear','novel']], ['love',['love','loop']],
    ['relations',['impression','charm']], ['values',['motive','moral','startup','restart']],
    ['thinking',['genius','brain','observe','gullible']]
  ];
  const row = t => {
    const r = ctx.state.results[t.id], T = tt(ctx,t.id);
    const R = rt(ctx,t.id,r.r);
    return `<li><a class="topic-card result-record" data-link href="${href(ctx.lang,'/tests/'+t.id+'/result')}"><span class="profile-icon" aria-hidden="true">${resultArt(t,r.r,{pedestal:false,crop:true})}</span><span><small>${esc(T.short)}</small><strong>${esc(R.name)}</strong><small>${esc(R.line || '')}</small></span>${icon('chevron-right')}</a></li>`;
  };
  return `<div class="page page-collection">
<header class="page-head"><h1>${esc(ctx.t('discovery.history'))}</h1><p class="lead">${esc(ctx.t(p.n?'collection.sub':'collection.empty',{n:p.n}))}</p></header>
${ctx.tests.filter(t=>ctx.state.drafts[t.id]).map(t=>`<a class="topic-card" data-link href="${href(ctx.lang,'/tests/'+t.id+'/play')}"><strong>${esc(ctx.t('home.continue'))} · ${esc(tt(ctx,t.id).short)}</strong></a>`).join('')}
${groups.map(([key,ids])=>{const list=ids.map(id=>ctx.tests.find(t=>t.id===id)).filter(t=>t&&ctx.state.results[t.id]);return list.length?`<section class="section" aria-labelledby="h-${key}"><h2 id="h-${key}">${esc(ctx.t('topics.'+key))}</h2><ul class="topic-grid">${list.map(row).join('')}</ul></section>`:''}).join('')}
${!p.n?`<a class="btn btn-primary" href="${href(ctx.lang,'/tests/')}" data-link>${esc(ctx.t('nav.tests'))}</a>`:''}
${p.level>=1?`<details class="section"><summary>${esc(ctx.t('profile.eyebrow'))}</summary>${profileCard(ctx,p)}</details>`:''}
<section class="dex-data"><p>${icon('lock')}${esc(ctx.t('collection.local'))}</p><a class="btn btn-quiet btn-sm" href="${href(ctx.lang,'/privacy/')}" data-link>${icon('settings')}${esc(ctx.t('collection.manage'))}</a></section>
</div>`;
}

export { buildProfile };
