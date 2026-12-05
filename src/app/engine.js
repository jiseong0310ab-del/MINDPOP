// MindPop scoring engine — pure functions, no DOM. Shared by browser, build and tests.
// Answers are stored as { [questionId]: choiceId } so they survive language changes
// and content re-ordering. See docs/CONTENT_GUIDE.md for the scoring rules.

import { relationshipRoute, relationshipVotes, outcomes } from './love-edition.js';

// Choice ids come from `opts` (language-neutral labels), `c` (type mapping) or, for
// text-only quiz questions, `ch` (number of choices, worded in the locale file).
export const choiceIds = q => q.sides ? Object.keys(q.sides) : q.opts ? Object.keys(q.opts) : q.c ? Object.keys(q.c) : q.ch ? 'abcd'.slice(0, q.ch).split('') : [];

/** Drop answers that no longer match the content (renamed question/choice ids). */
export function sanitizeAnswers(test, raw) {
  const out = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const q of relationshipRoute(test, raw).questions) {
    const v = raw[q.id];
    if (typeof v === 'string' && choiceIds(q).includes(v)) out[q.id] = v;
  }
  return out;
}

export const answeredCount = (test, answers) => test.questions.filter(q => answers[q.id]).length;
export const isComplete = (test, answers) => test.questions.every(q => answers[q.id]);
export function firstUnanswered(test, answers) {
  const i = test.questions.findIndex(q => !answers[q.id]);
  return i < 0 ? test.questions.length - 1 : i;
}

/** Quiz tiers: the tier with the highest `min` not above the correct count. */
export function tierFor(test, count) {
  let best = test.results[0];
  for (const r of test.results) if (count >= r.min && r.min >= best.min) best = r;
  return best;
}

/**
 * Score a completed test.
 * type tests: one point per choice for its result type. Tie rule: among the tied
 * types, the one picked in the EARLIEST question wins (first instinct anchors the
 * result); if still undecided (cannot happen when all tied types were picked) the
 * type listed first in `results` wins.
 * quiz tests: raw correct count, per-area counts and a tier.
 */
export function score(test, answers) {
  if (!isComplete(test, answers)) throw new Error('Incomplete answers for ' + test.id);
  if (test.axes) {
    const votes = relationshipVotes(test.questions, answers);
    const index = votes.reduce((value, [left, right]) => 2 * value + Number(right > left), 0);
    return { resultId: test.results[index].id, votes, evidence: [] };
  }
  if (test.kind === 'quiz') {
    const areas = {}; let count = 0; const wrong = [];
    for (const q of test.questions) {
      const a = (areas[q.area] ??= { correct: 0, total: 0 });
      a.total++;
      if (answers[q.id] === q.correct) { count++; a.correct++; } else wrong.push(q.id);
    }
    const tier = tierFor(test, count);
    return { resultId: tier.id, count, total: test.questions.length, areas, wrong, evidence: [] };
  }
  const totals = Object.fromEntries(test.results.map(r => [r.id, 0]));
  for (const q of test.questions) totals[q.c[answers[q.id]]]++;
  const top = Math.max(...Object.values(totals));
  const tied = test.results.map(r => r.id).filter(id => totals[id] === top);
  let winner = tied[0];
  if (tied.length > 1) {
    const firstPick = test.questions.map(q => q.c[answers[q.id]]).find(id => tied.includes(id));
    if (firstPick) winner = firstPick;
  }
  const evidence = test.questions.filter(q => q.c[answers[q.id]] === winner).slice(0, 2).map(q => q.id);
  return { resultId: winner, totals, tied, evidence };
}

/** Values shown in the sim HUD after the answers given so far (cosmetic, deterministic). */
export function hudState(test, answers, uptoIndex) {
  const hud = {};
  for (const h of test.hud || []) hud[h.id] = h.start;
  test.questions.slice(0, uptoIndex).forEach(q => {
    const fx = q.fx && q.fx[answers[q.id]];
    if (fx) for (const k in fx) if (k in hud) hud[k] = Math.max(0, hud[k] + fx[k]);
  });
  return hud;
}

// ---------- share links: only test id, result id and (for quizzes) the score ----------
const ID_RE = /^[a-z0-9-]{1,32}$/;
export function validShared(test, rid, s) {
  if (!test || typeof rid !== 'string' || !ID_RE.test(rid)) return null;
  const r = outcomes(test).find(x => x.id === rid);
  if (!r) return null;
  if (test.kind === 'quiz') {
    if (s == null || s === '') return { resultId: rid, score: null };
    if (!/^\d{1,2}$/.test(String(s))) return null;
    const n = Number(s);
    if (n > test.questions.length || tierFor(test, n).id !== rid) return null;
    return { resultId: rid, score: n };
  }
  return { resultId: rid, score: null };
}
export function sharePath(lang, testId, resultId, scoreValue) {
  const q = new URLSearchParams();
  if (scoreValue != null) q.set('s', String(scoreValue));
  return `/${lang}/share/${testId}/${resultId}/${q.size?'?'+q:''}`;
}
