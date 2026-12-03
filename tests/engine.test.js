// Unit tests for the pure engine, storage and profile modules (node --test).
import test from 'node:test';
import assert from 'node:assert/strict';
import { score, sanitizeAnswers, isComplete, firstUnanswered, tierFor, validShared, sharePath, hudState } from '../src/app/engine.js';
import { normalize, migrateV1, recordResult, empty } from '../src/app/store.js';
import { buildProfile, recommend, traitScores } from '../src/app/profile.js';

const typeTest = {
  id: 'demo', kind: 'type',
  results: [{ id: 'a', traits: ['bold', 'heart'] }, { id: 'b', traits: ['observer', 'guardian'] }, { id: 'c', traits: ['dreamer', 'spark'] }],
  questions: [
    { id: 'q1', c: { a: 'a', b: 'b', c: 'c' } },
    { id: 'q2', c: { a: 'b', b: 'c', c: 'a' } },
    { id: 'q3', c: { a: 'c', b: 'a', c: 'b' } },
    { id: 'q4', c: { a: 'a', b: 'b', c: 'c' } },
  ],
};
const quiz = {
  id: 'qz', kind: 'quiz',
  results: [{ id: 'low', min: 0 }, { id: 'mid', min: 2 }, { id: 'top', min: 4 }],
  questions: [1, 2, 3, 4].map(n => ({ id: 'q' + n, area: n % 2 ? 'logic' : 'pattern', correct: 'b', opts: { a: 'x', b: 'y', c: 'z' } })),
};

test('type scoring picks the majority type', () => {
  const r = score(typeTest, { q1: 'b', q2: 'a', q3: 'c', q4: 'a' });
  assert.equal(r.resultId, 'b');
  assert.deepEqual(r.totals, { a: 1, b: 3, c: 0 });
  assert.deepEqual(r.evidence, ['q1', 'q2']);
});

test('tie rule: earliest picked tied type wins, not list order', () => {
  // q1→b, q2→c, q3→b, q4→c : b=2 c=2, b picked first
  const t1 = score(typeTest, { q1: 'b', q2: 'b', q3: 'c', q4: 'c' });
  assert.deepEqual(t1.tied.sort(), ['b', 'c']);
  assert.equal(t1.resultId, 'b');
  // q1→c, q2→b, q3→c, q4→b : b=2 c=2, c picked first although b is listed first
  const t2 = score(typeTest, { q1: 'c', q2: 'a', q3: 'a', q4: 'b' });
  assert.deepEqual(t2.tied.sort(), ['b', 'c']);
  assert.equal(t2.resultId, 'c');
  // evidence always points at questions where the winning type was chosen
  assert.deepEqual(t2.evidence, ['q1', 'q3']);
});

test('quiz scoring counts areas and maps tiers', () => {
  const r = score(quiz, { q1: 'b', q2: 'b', q3: 'a', q4: 'c' });
  assert.equal(r.count, 2);
  assert.equal(r.resultId, 'mid');
  assert.deepEqual(r.areas, { logic: { correct: 1, total: 2 }, pattern: { correct: 1, total: 2 } });
  assert.deepEqual(r.wrong, ['q3', 'q4']);
  assert.equal(tierFor(quiz, 0).id, 'low');
  assert.equal(tierFor(quiz, 3).id, 'mid');
  assert.equal(tierFor(quiz, 4).id, 'top');
});

test('incomplete answers throw; helpers report progress', () => {
  assert.throws(() => score(typeTest, { q1: 'a' }));
  assert.equal(isComplete(typeTest, { q1: 'a' }), false);
  assert.equal(firstUnanswered(typeTest, { q1: 'a', q2: 'b' }), 2);
  assert.equal(firstUnanswered(typeTest, { q1: 'a', q2: 'b', q3: 'a', q4: 'a' }), 3);
});

test('sanitizeAnswers drops unknown ids and junk', () => {
  assert.deepEqual(sanitizeAnswers(typeTest, { q1: 'a', q2: 'z', q9: 'a', q3: 5 }), { q1: 'a' });
  assert.deepEqual(sanitizeAnswers(typeTest, null), {});
  assert.deepEqual(sanitizeAnswers(typeTest, ['a']), {});
});

test('share link validation rejects tampering', () => {
  assert.deepEqual(validShared(typeTest, 'b'), { resultId: 'b', score: null });
  assert.equal(validShared(typeTest, 'zzz'), null);
  assert.equal(validShared(typeTest, '<script>'), null);
  assert.equal(validShared(typeTest, 'B'), null);
  assert.equal(validShared(null, 'a'), null);
  assert.deepEqual(validShared(quiz, 'mid', '3'), { resultId: 'mid', score: 3 });
  assert.equal(validShared(quiz, 'top', '1'), null, 'score must match tier');
  assert.equal(validShared(quiz, 'top', '99'), null);
  assert.equal(validShared(quiz, 'top', '-1'), null);
  assert.equal(validShared(quiz, 'top', '4.0'), null);
  assert.deepEqual(validShared(quiz, 'top', null), { resultId: 'top', score: null });
  assert.equal(sharePath('ko', 'qz', 'mid', 3), '/ko/tests/qz/?r=mid&s=3');
  assert.equal(sharePath('en', 'demo', 'a', null), '/en/tests/demo/?r=a');
});

test('hud state applies deltas only up to the current question and never below 0', () => {
  const sim = { hud: [{ id: 'cash', start: 10 }, { id: 'time', start: 5 }], questions: [
    { id: 'q1', c: {}, fx: { a: { cash: -20, time: 2 } } }, { id: 'q2', c: {}, fx: { a: { cash: 7 } } }] };
  assert.deepEqual(hudState(sim, { q1: 'a', q2: 'a' }, 0), { cash: 10, time: 5 });
  assert.deepEqual(hudState(sim, { q1: 'a', q2: 'a' }, 1), { cash: 0, time: 7 });
  assert.deepEqual(hudState(sim, { q1: 'a', q2: 'a' }, 2), { cash: 7, time: 7 });
});

test('store normalize repairs corrupt shapes', () => {
  const tests = [typeTest, quiz];
  const s = normalize({ v: 2, lang: 'xx', drafts: { demo: { a: { q1: 'a', q2: 'nope' }, i: 99 }, gone: { a: {} } },
    results: { demo: { r: 'b', a: { q1: 'b' }, t: 5, n: 2 }, qz: { r: 'top', s: 1 }, bad: { r: 'a' } }, seen: { demo: 'b', x: 'y' } }, tests);
  assert.equal(s.lang, null);
  assert.deepEqual(Object.keys(s.drafts), ['demo']);
  assert.deepEqual(s.drafts.demo.a, { q1: 'a' });
  assert.ok(s.drafts.demo.i <= 3);
  assert.equal(s.results.demo.r, 'b');
  assert.equal(s.results.qz.r, 'low', 'quiz tier recomputed from score');
  assert.equal(s.results.bad, undefined);
  assert.deepEqual(s.seen, { demo: 'b' });
  assert.deepEqual(normalize('garbage', tests), empty());
  assert.deepEqual(normalize(null, tests), empty());
});

test('v1 prototype data migrates results, not answers', () => {
  const shadow = { id: 'shadow', kind: 'type', results: ['judge', 'rival', 'wall', 'control'].map(id => ({ id })), questions: [] };
  const store = { 'mindpop.v1.lang': '"ko"', 'mindpop.v1.completed': JSON.stringify({ shadow: { value: 2 }, qz: { value: 4 }, nope: { value: 1 } }) };
  const s = migrateV1(k => store[k] ?? null, [shadow, quiz]);
  assert.equal(s.lang, 'ko');
  assert.equal(s.results.shadow.r, 'wall');
  assert.equal(s.results.qz.r, 'top');
  assert.equal(s.results.nope, undefined);
  assert.equal(migrateV1(() => null, [shadow]), null);
  assert.doesNotThrow(() => migrateV1(() => '{bad json', [shadow]));
});

test('recordResult keeps history and flags new/changed', () => {
  const st = empty();
  st.drafts.demo = { a: { q1: 'a' }, i: 1, t: 1 };
  const r1 = recordResult(st, typeTest, { resultId: 'a' }, { q1: 'a' }, 100);
  assert.deepEqual(r1, { isNew: true, changed: true });
  assert.equal(st.drafts.demo, undefined);
  const r2 = recordResult(st, typeTest, { resultId: 'b' }, { q1: 'b' }, 200);
  assert.deepEqual(r2, { isNew: false, changed: true });
  assert.equal(st.results.demo.r, 'b');
  assert.equal(st.results.demo.n, 2);
  assert.deepEqual(st.results.demo.prev, [{ r: 'a', t: 100 }]);
  for (let i = 0; i < 10; i++) recordResult(st, typeTest, { resultId: 'c' }, {}, 300 + i);
  assert.ok(st.results.demo.prev.length <= 5);
  const r3 = recordResult(st, quiz, { resultId: 'mid', count: 3 }, {}, 1);
  assert.equal(st.results.qz.s, 3);
  assert.equal(r3.isNew, true);
});

test('profile traits are rule based and recommendations prefer unfinished related tests', () => {
  const tests = [
    { id: 't1', cat: 'shadow', related: ['t3', 't2'], featured: 1, results: [{ id: 'x', traits: ['bold', 'heart'] }] },
    { id: 't2', cat: 'shadow', related: [], results: [{ id: 'y', traits: ['observer', 'bold'] }] },
    { id: 't3', cat: 'love', related: [], results: [{ id: 'z', traits: ['dreamer', 'spark'] }] },
    { id: 't4', cat: 'brain', related: [], results: [{ id: 'w', traits: ['guardian', 'maverick'] }] },
  ];
  const results = { t1: { r: 'x' }, t2: { r: 'y' } };
  const sc = traitScores(tests, results);
  assert.equal(sc.bold, 3);
  assert.equal(sc.heart, 1);
  assert.equal(sc.observer, 2);
  const p = buildProfile(tests, results);
  assert.equal(p.n, 2);
  assert.equal(p.top, 'bold');
  assert.equal(p.level, 0);
  const rec = recommend(tests, 't1', results, 3).map(t => t.id);
  assert.equal(rec[0], 't3');
  assert.ok(!rec.includes('t1'));
  assert.ok(rec.indexOf('t4') < rec.indexOf('t2') || !rec.includes('t2'), 'completed tests rank last');
});

test('PNG text wrapping keeps Korean and Latin words whole', async () => {
  const { wrapLines } = await import('../src/app/card.js');
  const ctx = { measureText: t => ({ width: [...t].reduce((w, c) => w + (/[　-鿿가-힣]/.test(c) ? 40 : 20), 0) }) };
  const ko = wrapLines(ctx, '사귄 지 일주일, 머릿속은 이미 결혼식.', 300);
  assert.deepEqual(ko, ['사귄 지 일주일,', '머릿속은 이미', '결혼식.']);
  assert.deepEqual(wrapLines(ctx, 'You already planned the wedding playlist.', 300), ['You already', 'planned the', 'wedding', 'playlist.']);
  // A word wider than the line still fits by breaking between characters.
  for (const line of wrapLines(ctx, '아주아주아주아주아주긴단어', 300)) assert.ok(ctx.measureText(line).width <= 300);
  // Closing quotes never start a line.
  assert.ok(wrapLines(ctx, '“그건 안 돼.” 내 손으로 거짓 기록을', 300).every(l => !l.startsWith('”')));
});
