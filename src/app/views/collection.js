import { esc, icon, href, tt, rt, resultArt, getTest } from './common.js';
import { TOPICS, TOPIC_ORDER, MANUAL_ORDER } from '../config.js';

// "나 사용설명서": one page per completed test, built only from results the visitor actually
// got. Different tests are not merged into a composite label, and nothing is locked.
const COVER_ORDER = MANUAL_ORDER;

export function collection(ctx) {
  const done = id => !!ctx.state.results[id];
  const n = ctx.tests.filter(t => done(t.id)).length;
  const row = t => {
    const r = ctx.state.results[t.id], T = tt(ctx, t.id), R = rt(ctx, t.id, r.r);
    const score = t.kind === 'quiz' && r.s != null ? ` · ${r.s}/${t.questions.length}` : '';
    return `<li><a class="topic-card result-record" data-link href="${href(ctx.lang, '/tests/' + t.id + '/result')}"><span class="profile-icon" aria-hidden="true">${resultArt(t, r.r, { pedestal: false, crop: true, thumbnail: 'small' })}</span><span><small>${esc(T.short)}${esc(score)}</small><strong>${esc(R.name)}</strong><small>${esc(R.line || '')}</small></span>${icon('chevron-right')}</a></li>`;
  };
  const cover = COVER_ORDER.filter(done).slice(0, 3).map(id => `<li><small>${esc(tt(ctx, id).short)}</small><strong>${esc(rt(ctx, id, ctx.state.results[id].r).name)}</strong></li>`).join('');
  const next = COVER_ORDER.map(id => getTest(ctx, id)).find(t => t && !done(t.id) && !ctx.state.drafts[t.id]);
  return `<div class="page page-collection page-manual">
<header class="page-head manual-head"><p class="eyebrow">${icon('book-heart')}${esc(ctx.t('me.eyebrow'))}</p><h1>${esc(ctx.t('me.title'))}</h1><p class="lead">${esc(n ? ctx.t('me.sub', { n }) : ctx.t('me.empty'))}</p>
${cover ? `<ul class="manual-cover">${cover}</ul>` : ''}</header>
${ctx.tests.filter(t => ctx.state.drafts[t.id]).map(t => `<a class="topic-card" data-link href="${href(ctx.lang, '/tests/' + t.id + '/play')}"><strong>${esc(ctx.t('home.continue'))} · ${esc(tt(ctx, t.id).short)}</strong></a>`).join('')}
${TOPIC_ORDER.map(key => {
  const list = TOPICS[key].map(id => getTest(ctx, id)).filter(t => t && done(t.id));
  return list.length ? `<section class="section" aria-labelledby="h-${key}"><h2 id="h-${key}">${esc(ctx.t('topics.' + key))}</h2><ul class="topic-grid">${list.map(row).join('')}</ul></section>` : '';
}).join('')}
${n ? `<section class="section result-history-export"><button class="btn btn-primary btn-block" type="button" data-action="save-profile">${icon('download')}${esc(ctx.t('me.save'))}</button><p class="fine">${esc(ctx.t('me.note'))}</p><p class="status" role="status" data-status></p></section>` : ''}
${next ? `<a class="manual-next" data-link href="${href(ctx.lang, '/tests/' + next.id + '/')}"><span><small>${esc(ctx.t('me.next'))}</small><strong>${esc(tt(ctx, next.id).title)}</strong></span>${icon('arrow-right')}</a>` : ''}
<section class="dex-data"><p>${icon('lock')}${esc(ctx.t('collection.local'))}</p><a class="btn btn-quiet btn-sm" href="${href(ctx.lang, '/privacy/')}" data-link>${icon('settings')}${esc(ctx.t('collection.manage'))}</a></section>
</div>`;
}
