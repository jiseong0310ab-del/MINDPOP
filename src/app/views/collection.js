import { esc, rich, icon, href, tt, rt, catVars, resultArt, coverArt } from './common.js';
import { buildProfile } from '../profile.js';

export function collection(ctx) {
  const completed = ctx.tests.filter(t => ctx.state.results[t.id]);
  const n = completed.length;
  const groups = [
    ['personality',['shadow','fear','novel']], ['love',['love','loop']],
    ['relations',['impression','charm']], ['values',['motive','moral','startup','restart']],
    ['thinking',['genius','brain','observe','gullible']]
  ];
  const row = t => {
    const r = ctx.state.results[t.id], T = tt(ctx,t.id);
    const R = rt(ctx,t.id,r.r);
    return `<li><a class="topic-card result-record" data-link href="${href(ctx.lang,'/tests/'+t.id+'/result')}"><span class="profile-icon" aria-hidden="true">${resultArt(t,r.r,{pedestal:false,crop:true,thumbnail:'small'})}</span><span><small>${esc(T.short)}</small><strong>${esc(R.name)}</strong><small>${esc(R.line || '')}</small></span>${icon('chevron-right')}</a></li>`;
  };
  return `<div class="page page-collection">
<header class="page-head"><h1>${esc(ctx.t('discovery.history'))}</h1><p class="lead">${esc(ctx.t(n?'collection.sub':'collection.empty',{n:n}))}</p></header>
${ctx.tests.filter(t=>ctx.state.drafts[t.id]).map(t=>`<a class="topic-card" data-link href="${href(ctx.lang,'/tests/'+t.id+'/play')}"><strong>${esc(ctx.t('home.continue'))} · ${esc(tt(ctx,t.id).short)}</strong></a>`).join('')}
${groups.map(([key,ids])=>{const list=ids.map(id=>ctx.tests.find(t=>t.id===id)).filter(t=>t&&ctx.state.results[t.id]);return list.length?`<section class="section" aria-labelledby="h-${key}"><h2 id="h-${key}">${esc(ctx.t('topics.'+key))}</h2><ul class="topic-grid">${list.map(row).join('')}</ul></section>`:''}).join('')}
${!n?`<a class="btn btn-primary" href="${href(ctx.lang,'/tests/')}" data-link>${esc(ctx.t('nav.tests'))}</a>`:''}
${n?`<section class="section result-history-export"><button class="btn btn-tonal btn-block" type="button" data-action="save-profile">${icon('download')}${esc(ctx.t('history.export'))}</button><p class="fine">${esc(ctx.t('history.exportNote'))}</p><p class="status" role="status" data-status></p></section>`:''}
<section class="dex-data"><p>${icon('lock')}${esc(ctx.t('collection.local'))}</p><a class="btn btn-quiet btn-sm" href="${href(ctx.lang,'/privacy/')}" data-link>${icon('settings')}${esc(ctx.t('collection.manage'))}</a></section>
</div>`;
}

export { buildProfile };
