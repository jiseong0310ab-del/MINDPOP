import { esc, icon, href, tt, rt, resultArt, getTest } from './common.js';
import { TOPICS, TOPIC_ORDER, MANUAL_ORDER } from '../config.js';
import { outcomes } from '../love-edition.js';
import { socialText, decodeManual } from '../social.js';
import { adSlot } from '../ads.js';

// "나 사용설명서": one page per completed test, built only from results the visitor actually
// got. Different tests are not merged into a composite label, and nothing is locked.
const COVER_ORDER = MANUAL_ORDER;

export function collection(ctx) {
  const done = id => !!ctx.state.results[id];
  const n = ctx.tests.filter(t => done(t.id)).length;
  const pins = (ctx.state.manualPins || []).filter(done).slice(0, 3);
  const row = t => {
    const r = ctx.state.results[t.id], T = tt(ctx, t.id), R = rt(ctx, t.id, r.r);
    const score = t.kind === 'quiz' && r.s != null ? ` · ${r.s}/${t.questions.length}` : '';
    const pinned = pins.includes(t.id);
    return `<li class="manual-row"><a class="topic-card result-record" data-link href="${href(ctx.lang, '/tests/' + t.id + '/result')}"><span class="profile-icon" aria-hidden="true">${resultArt(t, r.r, { pedestal: false, crop: true, thumbnail: 'small' })}</span><span><small>${esc(T.short)}${esc(score)}</small><strong>${esc(R.name)}</strong><small>${esc(R.line || '')}</small></span>${icon('chevron-right')}</a><button class="manual-pin${pinned ? ' is-on' : ''}" type="button" data-action="pin-manual" data-test="${t.id}" aria-pressed="${pinned}">${esc(socialText(ctx.lang, pinned ? 'manualPinned' : 'manualPin'))}</button></li>`;
  };
  const coverIds = [...pins, ...COVER_ORDER.filter(id => done(id) && !pins.includes(id))].slice(0, 3);
  const cover = coverIds.map(id => `<li><small>${esc(tt(ctx, id).short)}</small><strong>${esc(rt(ctx, id, ctx.state.results[id].r).name)}</strong></li>`).join('');
  const next = COVER_ORDER.map(id => getTest(ctx, id)).find(t => t && !done(t.id) && !ctx.state.drafts[t.id]);
  const sharedRaw = decodeManual(ctx.route?.query?.m);
  const shared = MANUAL_ORDER.map(id => {
    const entry = sharedRaw[id], t = getTest(ctx, id);
    if (!entry || !t || !outcomes(t).some(r => r.id === entry.r)) return '';
    if (t.kind === 'quiz' && entry.s != null && (entry.s < 0 || entry.s > t.questions.length)) return '';
    const R = rt(ctx, id, entry.r);
    return `<li class="topic-card shared-manual-row"><span class="profile-icon" aria-hidden="true">${resultArt(t, entry.r, { pedestal: false, crop: true, thumbnail: 'small' })}</span><span><small>${esc(tt(ctx, id).short)}${entry.s != null ? ' · ' + entry.s + '/' + t.questions.length : ''}</small><strong>${esc(R.name)}</strong><small>${esc(R.line || '')}</small></span></li>`;
  }).filter(Boolean);
  return `<div class="page page-collection page-manual">
${shared.length ? `<section class="shared-manual" aria-labelledby="h-shared-manual"><h1 id="h-shared-manual">${esc(socialText(ctx.lang,'manualSharedTitle'))}</h1><p class="lead">${esc(socialText(ctx.lang,'manualSharedSub'))}</p><ul class="topic-grid">${shared.join('')}</ul></section>` : ''}
<header class="page-head manual-head"><p class="eyebrow">${icon('book-heart')}${esc(ctx.t('me.eyebrow'))}</p><h1>${esc(ctx.t('me.title'))}</h1><p class="lead">${esc(n ? ctx.t('me.sub', { n }) : ctx.t('me.empty'))}</p>
${cover ? `<ul class="manual-cover">${cover}</ul><p class="fine manual-pin-hint">${esc(socialText(ctx.lang,'manualPinHint'))}</p>` : ''}</header>
${ctx.tests.filter(t => ctx.state.drafts[t.id]).map(t => `<a class="topic-card" data-link href="${href(ctx.lang, '/tests/' + t.id + '/play')}"><strong>${esc(ctx.t('home.continue'))} · ${esc(tt(ctx, t.id).short)}</strong></a>`).join('')}
${TOPIC_ORDER.map(key => {
  const list = TOPICS[key].map(id => getTest(ctx, id)).filter(t => t && done(t.id));
  return list.length ? `<section class="section" aria-labelledby="h-${key}"><h2 id="h-${key}">${esc(ctx.t('topics.' + key))}</h2><ul class="topic-grid">${list.map(row).join('')}</ul></section>` : '';
}).join('')}
${n ? `<section class="section result-history-export"><div class="manual-actions"><button class="btn btn-primary" type="button" data-action="save-profile">${icon('download')}${esc(ctx.t('me.save'))}</button><button class="btn btn-tonal" type="button" data-action="copy-manual">${icon('link')}${esc(socialText(ctx.lang,'manualShare'))}</button></div><p class="fine">${esc(ctx.t('me.note'))}</p><p class="status" role="status" data-status></p></section>` : ''}
${next ? `<a class="manual-next" data-link href="${href(ctx.lang, '/tests/' + next.id + '/')}"><span><small>${esc(ctx.t('me.next'))}</small><strong>${esc(tt(ctx, next.id).title)}</strong></span>${icon('arrow-right')}</a>` : ''}
${n ? adSlot('lower-native', ctx.t('ads.label')) : ''}
<section class="dex-data"><p>${icon('lock')}${esc(ctx.t('collection.local'))}</p><a class="btn btn-quiet btn-sm" href="${href(ctx.lang, '/privacy/')}" data-link>${icon('settings')}${esc(ctx.t('collection.manage'))}</a></section>
</div>`;
}
