// Next-test recommendations (pure, deterministic).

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
