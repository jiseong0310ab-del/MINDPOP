import { outcomes } from './love-edition.js';
// Rule-based collection profile + next-test recommendations (pure, deterministic).
import { TRAITS } from './config.js';

export const MILESTONES = [5, 10, 15];

export function traitScores(tests, results) {
  const sc = Object.fromEntries(TRAITS.map(t => [t, 0]));
  for (const t of tests) {
    const r = results[t.id]; if (!r) continue;
    const def = outcomes(t).find(x => x.id === r.r); if (!def || !def.traits) continue;
    const [a, b] = def.traits;
    if (a in sc) sc[a] += 2;
    if (b in sc) sc[b] += 1;
  }
  return sc;
}

/** Highest score first; ties keep the fixed TRAITS order so the outcome is stable. */
export const rankTraits = sc => TRAITS.slice().sort((a, b) => sc[b] - sc[a] || TRAITS.indexOf(a) - TRAITS.indexOf(b));

export function buildProfile(tests, results) {
  const done = tests.filter(t => results[t.id]);
  const n = done.length;
  const level = n >= 15 ? 3 : n >= 10 ? 2 : n >= 5 ? 1 : 0;
  const scores = traitScores(tests, results);
  const ranked = rankTraits(scores);
  return { n, total: tests.length, level, scores, ranked, top: ranked[0], second: ranked[1], third: ranked[2], done: done.map(t => ({ test: t, resultId: results[t.id].r })) };
}

/**
 * Next-test recommendations. Score = relatedness to the current test (+3 if listed in
 * `related`, +1 same category) + 4 if not yet completed + 1 featured. Completed tests
 * are still allowed (retake) but sink to the bottom. Ties keep catalogue order.
 */
export function recommend(tests, currentId, results, limit = 3) {
  const cur = tests.find(t => t.id === currentId);
  const rel = (cur && cur.related) || [];
  return tests
    .filter(t => t.id !== currentId)
    .map((t, i) => ({ t, i, s: (rel.includes(t.id) ? 3 - rel.indexOf(t.id) * 0.5 : 0) + (cur && t.cat === cur.cat ? 1 : 0) + (results[t.id] ? -6 : 4) + (t.featured ? 1 : 0) }))
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .slice(0, limit)
    .map(x => x.t);
}
