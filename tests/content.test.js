// Content integrity: every test, every language. Runs the same validator the build uses,
// plus a seeded random-play check that every result is reachable by ordinary play.
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadContent } from '../scripts/content.mjs';
import { validate, aimAt } from '../scripts/validate.mjs';
import { score, choiceIds, tierFor } from '../src/app/engine.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { TESTS, LOCALES } = await loadContent(root);

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32); }

test('catalog has 15 tests in five categories', () => {
  assert.equal(TESTS.length, 15, `expected 15 tests, found ${TESTS.length}: ${TESTS.map(t => t.id).join(', ')}`);
  const cats = new Set(TESTS.map(t => t.cat));
  assert.deepEqual([...cats].sort(), ['ambition', 'brain', 'identity', 'love', 'shadow']);
  // Home shows the signature tests (character covers) and the rest (object covers) in
  // separate sections, so each art style keeps to its own grid.
  assert.deepEqual(TESTS.filter(t => t.featured).map(t => t.id).sort(), ['brain', 'gullible', 'love', 'shadow', 'startup']);
});

test('validator passes with no errors', () => {
  const { errors, warnings } = validate(TESTS, LOCALES);
  if (warnings.length) console.log('warnings:\n  ' + warnings.join('\n  '));
  assert.deepEqual(errors, []);
});

for (const t of TESTS) {
  test(`[${t.id}] every result is reachable`, () => {
    if (t.kind === 'type') {
      for (const r of t.results) assert.equal(score(t, aimAt(t, r.id)).resultId, r.id, `${r.id} via aimed play`);
      // ordinary random play must also land on every type at least once
      const seen = new Map(t.results.map(r => [r.id, 0]));
      const rand = rng(7 + t.id.length);
      for (let k = 0; k < 20000; k++) {
        const a = {};
        for (const q of t.questions) { const ids = choiceIds(q); a[q.id] = ids[Math.floor(rand() * ids.length)]; }
        seen.set(score(t, a).resultId, seen.get(score(t, a).resultId) + 1);
      }
      for (const [id, n] of seen) assert.ok(n > 0, `${id} never reached in random play`);
      const shares = [...seen.values()].map(n => n / 20000);
      assert.ok(Math.max(...shares) < 0.45, `${t.id} result distribution too skewed: ${[...seen].map(([k, v]) => k + '=' + v).join(' ')}`);
    } else {
      for (let n = 0; n <= t.questions.length; n++) assert.ok(tierFor(t, n));
      const hit = new Set(); for (let n = 0; n <= t.questions.length; n++) hit.add(tierFor(t, n).id);
      assert.equal(hit.size, t.results.length, 'every tier reachable by some score');
      const all = Object.fromEntries(t.questions.map(q => [q.id, q.correct]));
      assert.equal(score(t, all).count, t.questions.length);
    }
  });
}

test('no question prompt is reused across tests (per language)', () => {
  for (const [lang, L] of Object.entries(LOCALES)) {
    const seen = new Map();
    for (const t of TESTS) {
      const T = L.tests[t.id]; if (!T) continue;
      for (const q of t.questions) {
        const Q = T.q?.[q.id]; if (!Q) continue;
        const key = [Q.prompt, Q.ctx, Q.text, Q.card].filter(Boolean).join('|').trim();
        if (!key || key.length < 12) continue;
        assert.ok(!seen.has(key), `[${lang}] ${t.id}.${q.id} duplicates ${seen.get(key)}`);
        seen.set(key, `${t.id}.${q.id}`);
      }
    }
  }
});

// The brain q1/q7/q10 and genius q12 rewrites changed wording only. Saved answers, shared
// scores and results depend on these ids, answers and mappings staying exactly as they were.
test('rewritten questions keep their answers, options and type mappings', () => {
  const brain = TESTS.find(t => t.id === 'brain'), genius = TESTS.find(t => t.id === 'genius');
  const q = id => brain.questions.find(x => x.id === id);
  assert.deepEqual(q('q1').vis.items, ['2', '6', '12', '20', '30', '?']);
  assert.deepEqual([q('q1').opts, q('q1').correct], [{ a: '40', b: '36', c: '42', d: '44' }, 'c']);
  assert.deepEqual([q('q7').opts, q('q7').correct], [{ a: '9/25', b: '3/10', c: '2/5', d: '1/2' }, 'b']);
  assert.deepEqual([q('q10').ch, q('q10').correct], [4, 'b']);
  assert.deepEqual(brain.results.map(r => [r.id, r.min]), [['gut', 0], ['clue', 4], ['pattern', 7], ['architect', 9], ['master', 11]]);
  assert.deepEqual(genius.questions.find(x => x.id === 'q12').c, { a: 'experimenter', b: 'hacker', c: 'inventor', d: 'detective' });
  // 3 limited of 5, drawn twice without replacement: 3/5 × 2/4 = 3/10, under one half.
  assert.equal(3 / 5 * 2 / 4, 3 / 10);
  for (const [lang, L] of Object.entries(LOCALES)) {
    for (const id of ['q1', 'q7', 'q10']) assert.ok(L.tests.brain.q[id].ctx, `${lang} brain ${id} has a scene`);
    // q10's answer is the third runner; each locale's choice b names Sora.
    assert.ok(L.tests.brain.q.q10.exp.includes(L.tests.brain.q.q10.b), `${lang} q10 explanation names choice b`);
    assert.doesNotMatch(JSON.stringify(L.tests.brain.q) + JSON.stringify(L.tests.genius.q), /\bIQ\b|지능 지수|知能指数|智商/, lang);
  }
});

// The editorial pass must cover every existing result in every edition, without altering IDs or scoring.
test('flagship editorial results cover all twenty original types in all five locales',()=>{
  for(const [lang,L] of Object.entries(LOCALES))for(const id of ['shadow','impression','charm','motive']){
    const t=TESTS.find(t=>t.id===id);
    for(const r of t.results){
      const R=L.tests[id].r[r.id];
      assert.equal(R.editorial,true,lang+' '+id+' '+r.id);
      assert.ok(R.summary && R.tip && R.strengths.length===2 && R.snags.length===2);
      assert.equal(score(t,aimAt(t,r.id)).resultId,r.id);
    }
  }
});
