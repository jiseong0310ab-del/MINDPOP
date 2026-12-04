import { esc, rich, icon, href, tt, rt, catVars, resultArt, testCard, catChip } from './common.js';
import { CATS } from '../config.js';
import { adSlot } from '../ads.js';
import { recommend } from '../profile.js';
import { choiceIds } from '../engine.js';
import { cellSVG } from './play.js';

/** The on-screen result card. Visually mirrors the exported PNG (see card.js). */
export function resultCard(ctx, t, rid, scoreVal, cls = '') {
  const T = tt(ctx, t.id), R = rt(ctx, t.id, rid);
  return `<div class="rcard ${cls} ${CATS[t.cat].dark ? 'is-dark' : ''}" style="${catVars(t.cat)}">
  <div class="rcard-top"><span class="rcard-brand">mind<b>pop.</b></span>${catChip(ctx, t.cat, 'chip-sm chip-on')}</div>
  <p class="rcard-test">${esc(T.title)}</p>
  <div class="rcard-art">${resultArt(t, rid, { title: R.name, priority: true })}</div>
  ${scoreVal != null ? `<p class="rcard-score">${esc(ctx.t('result.score', { n: scoreVal, total: t.questions.length }))}</p>` : ''}
  <h1 class="rcard-name">${esc(R.name)}</h1>
  <p class="rcard-line">${esc(R.line)}</p>
</div>`;
}

function optText(ctx, q, Q, cid) {
  if (Q && Q[cid] != null) return Q[cid];
  const o = q.opts && q.opts[cid];
  if (o == null) return cid;
  if (typeof o !== 'object') return String(o);
  if (o.i) return ctx.t('items.' + o.i);
  if (o.color) return ctx.t('colors.' + o.color);
  if (o.cell) return o.alt || '';
  return String(o);
}

function quizDetail(ctx, t, entry, res) {
  const T = tt(ctx, t.id);
  const areas = Object.entries(res.areas).map(([k, a]) => `<li><span>${esc(T.areas ? T.areas[k] : k)}</span><span class="abar"><i style="width:${a.correct / a.total * 100}%"></i></span><b>${a.correct}/${a.total}</b></li>`).join('');
  const rows = t.questions.map((q, i) => {
    const Q = T.q[q.id] || {}; const mine = entry.a[q.id]; const ok = mine === q.correct;
    const cellOrText = cid => { const o = q.opts && q.opts[cid]; return o && o.cell ? `<span class="inline-cell">${cellSVG(o.cell, 28)}<span class="sr-only">${esc(Q[cid])}</span></span>` : esc(optText(ctx, q, Q, cid)); };
    return `<details class="explain ${ok ? 'is-ok' : 'is-bad'}"><summary><span class="ex-mark">${icon(ok ? 'circle-check' : 'circle-x')}</span><span class="ex-q">${i + 1}. ${esc((Q.prompt || '').replace(/\*/g, ''))}</span>${icon('chevron-down', 'ex-caret')}</summary>
<div class="ex-body">${Q.card && typeof Q.card.body === 'string' ? `<p class="ex-context"><strong>${esc(Q.card.title || Q.card.user || '')}</strong> — ${esc(Q.card.body)}</p>` : Q.ctx ? `<p class="ex-context">${esc(Q.ctx.replace(/\*/g, ''))}</p>` : ''}<p><span class="ex-k">${esc(ctx.t('result.yourAnswer'))}</span>${mine ? cellOrText(mine) : '—'}</p>${ok ? '' : `<p><span class="ex-k">${esc(ctx.t('result.correct'))}</span>${cellOrText(q.correct)}</p>`}<p class="ex-why">${rich(Q.exp || '')}</p></div></details>`;
  }).join('');
  return `<section class="rsec"><h2>${icon('chart-column')}${esc(ctx.t('result.areas'))}</h2><ul class="areas">${areas}</ul><p class="fine">${esc(ctx.t('result.notIQ'))}</p></section>
<section class="rsec"><h2>${icon('book-open')}${esc(ctx.t('result.answers'))}</h2><div class="explains">${rows}</div></section>`;
}

export function result(ctx, t, entry, res) {
  const T = tt(ctx, t.id), R = rt(ctx, t.id, entry.r);
  const recs = recommend(ctx.tests, t.id, ctx.state.results, 3);
  const n = Object.keys(ctx.state.results).length;
  const nextMs = [5, 10, 15].find(m => n < m && m <= ctx.tests.length);
  const evidence = t.kind === 'quiz' ? '' : (() => {
    const items = (res && res.evidence || []).map(qid => {
      const q = t.questions.find(x => x.id === qid); const Q = T.q[qid] || {};
      const cid = entry.a[qid]; if (!q || !cid) return '';
      return `<li><span class="ev-scene">${esc(Q.s || (Q.prompt || '').replace(/\*/g, ''))}</span><span class="ev-choice">${icon('quote')}${esc(Q[cid])}</span></li>`;
    }).join('');
    return `<section class="rsec rsec-why"><h2>${icon('footprints')}${esc(ctx.t('result.why'))}</h2>${items ? `<ul class="evidence">${items}</ul>` : `<p class="fine">${esc(ctx.t('result.noEvidence'))}</p>`}<p class="pattern">${rich(R.pattern || '')}</p></section>`;
  })();
  const prev = (entry.prev || []).length ? `<div class="prev"><span>${esc(ctx.t('result.prev'))}</span>${entry.prev.map(p => `<span class="prev-chip">${esc(rt(ctx, t.id, p.r).name)}${p.s != null ? ' · ' + p.s : ''}</span>`).join('')}</div>` : '';
  return `<div class="page page-result ${CATS[t.cat].dark ? 'is-dark' : ''}" data-cat="${t.cat}" style="${catVars(t.cat)}">
<div class="result-grid">
  <div class="result-hero">
    <div class="result-first">
    ${resultCard(ctx, t, entry.r, t.kind === 'quiz' ? entry.s : null)}
    <button class="btn btn-primary btn-lg btn-block share-main" type="button" data-action="native-share">${icon('share')}${esc(ctx.t('result.sendFriend'))}</button>
    </div>
    <div class="result-share-panel" role="group" aria-label="${esc(ctx.t('result.shareGroup'))}"><div class="share-row">
      <button class="btn btn-tonal" type="button" data-action="save-image" data-format="feed">${icon('download')}${esc(ctx.t('result.save'))}</button>
      <button class="btn btn-tonal" type="button" data-action="copy-link">${icon('link')}${esc(ctx.t('result.copy'))}</button>
    </div>
    <button class="linkish" type="button" data-action="save-image" data-format="story">${icon('smartphone')}${esc(ctx.t('result.saveStory'))}</button>
    <p class="status" role="status" aria-live="polite" data-status></p></div>
  </div>
  <div class="result-body">
    <section class="rsec rsec-summary"><h2>${icon('sparkles')}${esc(ctx.t('result.summary'))}</h2><p>${rich(R.summary)}</p></section>
    ${evidence}
    <div class="rsec-pair">
      <section class="rsec rsec-good"><h3>${icon('star')}${esc(ctx.t('result.strengths'))}</h3><ul>${(R.strengths || []).map(s => `<li>${esc(s)}</li>`).join('')}</ul></section>
      <section class="rsec rsec-snag"><h3>${icon('zap')}${esc(ctx.t('result.snags'))}</h3><ul>${(R.snags || []).map(s => `<li>${esc(s)}</li>`).join('')}</ul></section>
    </div>
    ${R.tip ? `<section class="rsec rsec-tip"><h3>${icon(t.cat === 'ambition' ? 'flask-conical' : 'lightbulb')}${esc(ctx.t(t.id === 'startup' ? 'result.experiment' : 'result.tip'))}</h3><p>${rich(R.tip)}</p></section>` : ''}
    ${t.kind === 'quiz' && res ? quizDetail(ctx, t, entry, res) : ''}
    ${adSlot('result-banner', ctx.t('ads.label'))}
    ${recs.length ? `<section class="rsec rsec-next" aria-labelledby="h-next"><h2 id="h-next">${icon('compass')}${esc(ctx.t('result.next'))}</h2>
      <div class="next-grid">${recs.map((x, i) => testCard(ctx, x, i === 0 ? 'tcard-next tcard-feature' : 'tcard-compact')).join('')}</div>
    </section>` : ''}
    ${adSlot('next-native', ctx.t('ads.label'))}
    <a class="collect-cta" href="${href(ctx.lang, '/collection/')}" data-link><span class="collect-ic">${icon('library')}</span><span><b>${esc(ctx.t('result.dex', { n, total: ctx.tests.length }))}</b><small>${esc(nextMs ? ctx.t('result.dexNext', { n: nextMs - n, m: nextMs }) : ctx.t('result.dexDone'))}</small></span>${icon('chevron-right')}</a>
    <div class="result-foot">
      <a class="btn btn-quiet btn-sm" href="${href(ctx.lang, '/tests/' + t.id + '/')}" data-link data-action="retake">${icon('rotate-ccw')}${esc(ctx.t('result.retake'))}</a>
      ${prev}
    </div>
    <p class="fine">${icon('info')}${esc(ctx.t(t.kind === 'quiz' ? 'result.disclaimerQuiz' : 'result.disclaimer'))}</p>
  </div>
</div>
</div>`;
}

/** Reveal overlay: card flip → character → "added to collection". Skippable by tap/Escape. */
export function reveal(ctx, t, rid, scoreVal, isNew) {
  const R = rt(ctx, t.id, rid);
  // The very first result introduces the collection; later ones just add to it.
  const first = isNew && Object.keys(ctx.state.results).length === 1;
  return `<div class="reveal" role="dialog" aria-modal="true" aria-label="${esc(ctx.t('result.reveal'))}" style="${catVars(t.cat)}" data-action="close-reveal">
  <div class="reveal-rays" aria-hidden="true"></div>
  <div class="reveal-stage"><div class="reveal-card">
    <div class="reveal-face reveal-back" aria-hidden="true"><span class="reveal-logo">mind<b>pop</b></span><span class="reveal-q">?</span></div>
    <div class="reveal-face reveal-front">
      <span class="reveal-badge">${icon(isNew ? 'sparkles' : 'refresh-cw')}${esc(ctx.t(first ? 'result.firstChar' : isNew ? 'result.newChar' : 'result.updated'))}</span>
      <div class="reveal-art">${resultArt(t, rid)}</div>
      ${scoreVal != null ? `<p class="rcard-score">${esc(ctx.t('result.score', { n: scoreVal, total: t.questions.length }))}</p>` : ''}
      <h2>${esc(R.name)}</h2><p>${esc(R.line)}</p>
      ${first ? `<p class="reveal-first">${esc(ctx.t('result.firstCharSub'))}</p>` : ''}
    </div>
  </div></div>
  <button class="btn btn-light reveal-go" type="button" data-action="close-reveal">${esc(ctx.t('result.seeResult'))}${icon('arrow-right')}</button>
</div>`;
}

export { choiceIds };
