import { esc, rich, paras, icon, href, tt, rt, catVars, resultArt, testCard, topicChip } from './common.js';
import { CATS } from '../config.js';
import { adSlot } from '../ads.js';
import { recommend } from '../profile.js';
import { choiceIds, hudState } from '../engine.js';
import { board, seqStrip, cellSVG } from './play.js';
import { socialText, resultAlias, compareLine } from '../social.js';

/** The on-screen result card. Visually mirrors the exported PNG (see card.js). */
export function resultCard(ctx, t, rid, scoreVal, cls = '') {
  const T = tt(ctx, t.id), R = rt(ctx, t.id, rid);
  return `<div class="rcard ${cls} ${CATS[t.cat].dark ? 'is-dark' : ''}" style="${catVars(t.cat)}">
  <div class="rcard-top"><span class="rcard-brand">mind<b>pop.</b></span>${topicChip(ctx, t.id, 'chip-sm chip-on')}</div>
  <p class="rcard-test">${esc(T.title)}</p>
  <div class="rcard-art">${resultArt(t, rid, { title: R.name, priority: true })}</div>
  ${scoreVal != null ? `<p class="rcard-score">${esc(ctx.t('result.score', { n: scoreVal, total: t.questions.length }))}</p>` : ''}
  <h1 class="rcard-name">${esc(R.name)}</h1>
  ${resultAlias(ctx.lang,t.id,rid) ? `<p class="rcard-alias">${esc(socialText(ctx.lang,'nickname'))} · ${esc(resultAlias(ctx.lang,t.id,rid))}</p>` : ''}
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
  const reviewId = res.wrong[0] || t.questions[0].id;
  let memoryScene;
  const rows = t.questions.map((q, i) => {
    const Q = T.q[q.id] || {}; const mine = entry.a[q.id]; const ok = mine === q.correct;
    const cellOrText = cid => { const o = q.opts && q.opts[cid]; return o && o.cell ? `<span class="inline-cell">${cellSVG(o.cell, 28)}<span class="sr-only">${esc(Q[cid])}</span></span>` : esc(optText(ctx, q, Q, cid)); };
    if (q.mem) memoryScene = q.mem;
    const correct = q.opts?.[q.correct];
    const highlight = item => item.i === correct?.i || !!correct?.color && item.c === correct.hex;
    const review = t.play === 'memory' && memoryScene
      ? q.cmp && !memoryScene.seq && T.editorialReview
        ? `<div class="editorial-memory"><div><b>${esc(ctx.t('editorial.before'))}</b>${board(ctx,memoryScene,'',highlight)}</div><div><b>${esc(ctx.t('editorial.after'))}</b>${board(ctx,q.cmp,'',highlight)}</div></div>`
        : `<p>${esc(ctx.t('discovery.original'))}</p>${memoryScene.seq ? seqStrip(ctx, memoryScene.seq, highlight) : board(ctx, memoryScene, '', highlight)}${q.cmp ? board(ctx,q.cmp,'',highlight) : ''}`
      : '';
    return `<details ${q.id === reviewId ? 'open' : ''} class="explain ${ok ? 'is-ok' : 'is-bad'}"><summary><span class="ex-mark">${icon(ok ? 'circle-check' : 'circle-x')}</span><span class="ex-q">${i + 1}. ${esc((Q.prompt || '').replace(/\*/g, ''))}</span>${icon('chevron-down', 'ex-caret')}</summary>
<div class="ex-body">${review}${Q.card && typeof Q.card.body === 'string' ? `<p class="ex-context"><strong>${esc(Q.card.title || Q.card.user || '')}</strong> — ${esc(Q.card.body)}</p>` : Q.ctx ? `<p class="ex-context">${esc(Q.ctx.replace(/\*/g, ''))}</p>` : ''}<p><span class="ex-k">${esc(ctx.t('result.yourAnswer'))}</span>${mine ? cellOrText(mine) : '—'}</p>${ok ? '' : `<p><span class="ex-k">${esc(ctx.t('result.correct'))}</span>${cellOrText(q.correct)}</p>`}<p class="ex-why">${rich(Q.exp || '')}</p></div></details>`;
  }).map((row, i) => row + (i === 5 ? adSlot('detail-banner', ctx.t('ads.label')) : '')).join('');
  return `<section class="rsec"><h2>${icon('chart-column')}${esc(ctx.t('result.areas'))}</h2><ul class="areas">${areas}</ul><p class="fine">${esc(ctx.t('result.notIQ'))}</p></section>
<section class="rsec"><h2>${icon('book-open')}${esc(ctx.t('result.answers'))}</h2><div class="explains">${rows}</div></section>`;
}

/** Show only an answer that was actually selected. A cue never affects scoring. */
export function editorialEvidence(t, entry, res) {
  if (!res || !entry?.a) return [];
  const answered = t.questions.filter(q => Object.hasOwn(entry.a,q.id));
  if (t.kind === 'quiz') return [];
  if (['impression','restart','novel'].includes(t.id)) {
    const later = t.id === 'impression' ? 1 : t.questions.length-1;
    return [t.questions[0],t.questions[later]].filter(q=>q && answered.includes(q));
  }
  if (res.votes) {
    // The largest margin is a representative axis, not a diagnosis.
    const axes = res.votes.map(([l,r],axis)=>({axis, side:Number(r>l),margin:Math.abs(r-l)})).sort((a,b)=>b.margin-a.margin);
    for (const {axis,side} of axes) {
      const q = answered.find(q=>q.axis===axis && q.sides?.[entry.a[q.id]]===side && !['profile4','profile10','profile13'].includes(q.id));
      if (q) return [q];
    }
    return [];
  }
  const q=answered.find(q=>q.c?.[entry.a[q.id]]===entry.r);
  return q ? [q] : [];
}

export function result(ctx, t, entry, res) {
  const T = tt(ctx, t.id), R = rt(ctx, t.id, entry.r);
  const recs = recommend(ctx.tests, t.id, ctx.state.results, 3);

  const row = (q, label) => {
    if (!q) return '';
    const Q = T.q[q.id];
    const choice = Q?.[entry.a?.[q.id]];
    if (!choice) return '';
    const index = t.questions.indexOf(q);
    const before = t.hud && hudState(t, entry.a, index);
    const after = t.hud && hudState(t, entry.a, index + 1);
    const changes = (t.hud || []).filter(h => before[h.id] !== after[h.id]).map(h =>
      `${esc(T.hud[h.id])} ${before[h.id]} → ${after[h.id]}`).join(' · ');
    return `<li><span class="ev-scene">${esc(label)} · ${esc(Q.s || Q.ctx || Q.prompt || '')}</span><span class="ev-choice">${esc(choice)}</span>${changes ? `<small>${changes}</small>` : ''}</li>`;
  };
  const section = (key, html) => html ? `<section class="rsec"><h2>${esc(ctx.t(key))}</h2>${html}</section>` : '';
  const featured = T.editorialReview ? editorialEvidence(t,entry,res) : [];
  const firstWrong = res && t.kind === 'quiz' && t.questions.find(q=>q.id===res.wrong?.[0]);
  const editorial = T.editorialReview && res ? `<section class="rsec editorial-result">
    <h2>${esc(ctx.t(t.kind==='quiz'?(firstWrong?'editorial.revisit':'result.areas'):'editorial.evidence'))}</h2>
    ${featured.length ? '<ul class="evidence">'+featured.map((q,i)=>row(q, ctx.t(featured.length===1?'editorial.choice':i===0?'editorial.first':'editorial.later'))).join('')+'</ul>' : ''}
    ${firstWrong ? `<p class="editorial-question">${rich(T.q[firstWrong.id].prompt)}</p>` : ''}
    <p class="editorial-note">${esc(T.editorialReview)}</p>
  </section>` : '';
  let evidence = '';
  let answerPattern = '';
  if (res?.votes) {
    const mixed = res.votes.some(([a,b]) => Math.abs(a-b) <= 1);
    answerPattern = section('discovery.answerPattern', '<p class="fine">'+esc(ctx.t('discovery.answerCounts'))+'</p><div class="axis-pattern">'+res.votes.map(([a,b],axis)=>{
      const labels=T.axes[axis],total=a+b;
      return `<div class="axis-row"><div class="axis-labels"><span>${esc(labels[0])} <b>${a}</b></span><span><b>${b}</b> ${esc(labels[1])}</span></div><div class="axis-meter" role="img" aria-label="${esc(labels[0])}: ${a}, ${esc(labels[1])}: ${b}"><i style="width:${total?a/total*100:50}%"></i></div></div>`;
    }).join('')+'</div>');
    evidence = section('result.why', (mixed ? `<p>${esc(ctx.t('discovery.mixed'))}</p>` : '') + res.votes.map((pair, axis) => {
      const side = Number(pair[1] > pair[0]);
      const q = t.questions.findLast(q => q.axis === axis && q.sides[entry.a[q.id]] === side);
      const label = T.axes[axis].map((label, i) => esc(label) + ' · ' + pair[i]).join(' / ');
      return `<h3>${label}</h3>${q && !featured.includes(q) ? '<ul class="evidence">'+row(q,ctx.t(['profile4','profile10','profile13'].includes(q.id) ? 'topics.receiving' : 'discovery.chosen'))+'</ul>' : ''}`;
    }).join(''));
  } else if (res?.totals) {
    const winner = entry.r;
    const ranked = t.results.map(r=>({id:r.id,n:res.totals[r.id]||0})).sort((a,b)=>b.n-a.n);
    const total = ranked.reduce((n,r)=>n+r.n,0);
    if(total) answerPattern = section('discovery.answerPattern',
      '<p class="fine">'+esc(ctx.t('discovery.answerCounts'))+'</p>' +
      '<ul class="answer-pattern">'+ranked.map(({id,n})=>`<li><span>${esc(T.r[id].name)}</span><span class="pattern-track"><i style="width:${n/total*100}%"></i></span><b>${n}/${total}</b></li>`).join('')+'</ul>'+
      (res.tied?.length>1?'<p class="fine">'+esc(ctx.t('discovery.tieNote'))+'</p>':''));
    const other = t.results.filter(r => r.id !== winner).sort((a,b) => res.totals[b.id] - res.totals[a.id])[0];
    const picks = t.questions.filter(q => q.c[entry.a[q.id]] === winner);
    const rows = picks.filter(q=>!featured.includes(q)).slice(0,2).map(q=>row(q,ctx.t('discovery.chosen'))).join('');
    evidence = section('result.why', `${rows?'<ul class="evidence">'+rows+'</ul>':''}${R.pattern?paras(R.pattern):''}`);
    if (other && res.totals[other.id]) {
      const O = T.r[other.id];
      const q = t.questions.find(q => q.c[entry.a[q.id]] === other.id);
      const comparison = t.questions.find(q => q.c[entry.a[q.id]] === winner && Object.values(q.c).includes(other.id));
      const alternate = comparison && T.q[comparison.id][Object.keys(comparison.c).find(k => comparison.c[k] === other.id)];
      evidence += section('discovery.other', `<h3>${esc(O.name)}</h3><p>${rich(O.line)}</p><ul class="evidence">${row(q, ctx.t('discovery.chosen'))}</ul>${alternate ? `<p>${esc(T.q[comparison.id].s)} · ${esc(R.name)}: ${esc(T.q[comparison.id][entry.a[comparison.id]])} / ${esc(O.name)}: ${esc(alternate)}</p>` : ''}`);
    }
    if (['novel','impression','restart','startup'].includes(t.id) && featured.length < 2) {
      const last = t.id === 'impression' ? 1 : t.questions.length - 1;
      evidence += section('discovery.revisit', `<ul class="evidence">${row(t.questions[0], ctx.t(t.id === 'impression' ? 'discovery.early' : 'discovery.chosen'))}${row(t.questions[last], ctx.t(t.id === 'impression' ? 'discovery.late' : 'discovery.chosen'))}</ul>`);
    }
  }
  let example = '';
  if (res) {
    let q;
    if (t.kind === 'quiz') q = t.questions.find(q => q.id === res.wrong[0]) || t.questions[0];
    else if (t.axes) q = t.questions.find(q => q.axis === 0 && q.sides[entry.a[q.id]] === Number(res.votes[0][1] > res.votes[0][0]));
    else if (t.play === 'sim' || t.play === 'story') q = t.questions[0];
    else q = t.questions.find(q => q.c[entry.a[q.id]] === entry.r);
    if (q) {
      const Q = T.q[q.id];
      const label = ['profile4','profile10','profile13'].includes(q.id) ? 'topics.receiving' : 'discovery.chosen';
      example = t.kind === 'quiz'
        ? section('result.answers', `<p>${rich(Q.prompt)}</p><p>${rich(Q.exp)}</p>`)
        : section(label, `<ul class="evidence">${row(q,tt(ctx,t.id).short)}</ul>`);
    }
  }
  const prev = (entry.prev || []).length ? `<div class="prev"><span>${esc(ctx.t('result.prev'))}</span>${entry.prev.map(p => `<span class="prev-chip">${esc(rt(ctx, t.id, p.r).name)}${p.s != null ? ' · ' + p.s : ''}</span>`).join('')}</div>` : '';
  const friend = ctx.compare || null;
  const friendResult = friend ? rt(ctx, t.id, friend.r) : null;
  const compare = friendResult ? `<section class="rsec friend-compare" aria-labelledby="h-compare"><h2 id="h-compare">${icon('users')}${esc(socialText(ctx.lang,'compareTitle'))}</h2><div class="compare-grid"><div><small>${esc(socialText(ctx.lang,'friend'))}</small><strong>${esc(friendResult.name)}</strong><span>${esc(friendResult.line || '')}${friend.s != null ? ' · ' + friend.s + '/' + t.questions.length : ''}</span></div><div><small>${esc(socialText(ctx.lang,'me'))}</small><strong>${esc(R.name)}</strong><span>${esc(R.line || '')}${entry.s != null ? ' · ' + entry.s + '/' + t.questions.length : ''}</span></div></div><p class="compare-line">${esc(compareLine(ctx.lang,t,entry,friend))}</p></section>` : '';
  return `<div class="page page-result ${CATS[t.cat].dark ? 'is-dark' : ''}" data-cat="${t.cat}" style="${catVars(t.cat)}">
<div class="result-grid">
  <div class="result-hero">
    <div class="result-first">
    ${resultCard(ctx, t, entry.r, t.kind === 'quiz' ? entry.s : null)}
    <button class="btn btn-primary btn-block hero-send share-main" type="button" data-action="native-share">${icon('send')}${esc(friendResult ? socialText(ctx.lang,'sendCompare') : ctx.t('result.sendFriend'))}</button>
    </div>
  </div>
  <div class="result-body">
    ${compare}
    <section class="rsec rsec-summary"><h2>${icon('sparkles')}${esc(ctx.t('result.summary'))}</h2>${t.kind === 'quiz' && res ? `<p class="rsec-score">${esc(ctx.t('result.score',{n: res.count,total: res.total}))}</p>` : ''}${paras(R.summary)}</section>
    ${editorial}
    ${answerPattern}
    <details class="result-more"><summary>${esc(socialText(ctx.lang,'moreDetail'))}${icon('chevron-down')}</summary><div class="result-more-body">
    ${evidence || (t.kind === 'quiz' ? '' : example)}
    ${t.kind === 'quiz' ? '' : adSlot('detail-banner', ctx.t('ads.label'))}
    ${t.kind === 'quiz' || !R.strengths?.length ? '' : `<div class="rsec-pair">
      <section class="rsec rsec-good"><h3>${icon('star')}${esc(ctx.t('result.strengths'))}</h3><ul>${(R.strengths || []).map(s => `<li>${esc(s)}</li>`).join('')}</ul></section>
      <section class="rsec rsec-snag"><h3>${icon('zap')}${esc(ctx.t('result.snags'))}</h3><ul>${(R.snags || []).map(s => `<li>${esc(s)}</li>`).join('')}</ul></section>
    </div>`}
    ${R.tip ? `<section class="rsec rsec-tip"><h3>${icon(t.cat === 'ambition' ? 'flask-conical' : 'lightbulb')}${esc(ctx.t(t.id === 'startup' ? 'result.experiment' : 'result.tip'))}</h3>${paras(R.tip)}</section>` : ''}
    ${t.kind === 'quiz' && res ? quizDetail(ctx, t, entry, res) : ''}
    </div></details>
    <section class="rsec result-sharing" aria-label="${esc(ctx.t('result.shareGroup'))}">
    <div class="result-share-panel" role="group" aria-label="${esc(ctx.t('result.shareGroup'))}"><div class="share-row">
      <button class="btn btn-tonal" type="button" data-action="save-image" data-format="feed">${icon('download')}${esc(ctx.t('result.save'))}</button>
      <button class="btn btn-tonal" type="button" data-action="copy-link">${icon('link')}${esc(ctx.t('result.copy'))}</button>
    </div>
    <button class="linkish" type="button" data-action="save-image" data-format="story">${icon('smartphone')}${esc(ctx.t('result.saveStory'))}</button>
    <p class="status" role="status" aria-live="polite" data-status></p></div>
    </section>
    ${adSlot('result-banner', ctx.t('ads.label'))}
    ${recs.length ? `<section class="rsec rsec-next" aria-labelledby="h-next"><h2 id="h-next">${icon('compass')}${esc(ctx.t('result.next'))}</h2>
      <div class="next-grid">${recs.map((x, i) => testCard(ctx, x, i === 0 ? 'tcard-next tcard-feature' : 'tcard-compact')).join('')}</div>
    </section>` : ''}
    ${adSlot('next-native', ctx.t('ads.label'))}
    <a class="btn btn-tonal" href="${href(ctx.lang,'/profiles/')}" data-link>${esc(ctx.t('discovery.browse'))}</a>
    <div class="result-foot">
      <a class="btn btn-quiet btn-sm" href="${href(ctx.lang, '/tests/' + t.id + '/')}" data-link data-action="retake">${icon('rotate-ccw')}${esc(ctx.t('result.retake'))}</a>
      ${prev}
    </div>
    <p class="fine">${icon('info')}${esc(ctx.t(t.kind === 'quiz' ? 'result.disclaimerQuiz' : 'result.disclaimer'))}</p>
  </div>
</div>
</div>`;
}

/** Brief result reveal; skippable by tap or Escape. */
export function reveal(ctx, t, rid, scoreVal, isNew) {
  const R = rt(ctx, t.id, rid);
  // Show the analysis result; illustrations are supporting visuals, not rewards.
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
