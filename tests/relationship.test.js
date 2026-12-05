import test from 'node:test';
import assert from 'node:assert/strict';
import { loadContent } from '../scripts/content.mjs';
import { relationshipRoute } from '../src/app/love-edition.js';
import { sanitizeAnswers, score, validShared } from '../src/app/engine.js';
import { normalize } from '../src/app/store.js';

const { TESTS, LOCALES } = await loadContent(new URL('../', import.meta.url).pathname);
const love = TESTS.find(t => t.id === 'love');

test('every relationship path ends with a single reachable profile and localized evidence', () => {
  const reached = new Set();
  let leaves = 0;
  function visit(answers, depth) {
    const route = relationshipRoute(love, answers);
    if (depth === route.questions.length) {
      const result = score(route, answers);
      assert.ok(result.votes.every(([left,right]) => left !== right));
      reached.add(result.resultId);
      leaves++;
      return;
    }
    const q = route.questions[depth];
    for (const cid of Object.keys(q.sides)) visit({ ...answers, [q.id]: cid }, depth+1);
  }
  visit({}, 0);
  assert.equal(leaves, 10648);
  assert.equal(reached.size, 8);
  for (const L of Object.values(LOCALES)) {
    for (const q of [...love.relationship.base, ...love.relationship.extra]) {
      for (const key of ['prompt','a','b']) assert.ok(L.tests.love.q[q.id][key]);
    }
    for (const id of reached) assert.ok(L.tests.love.r[id].summary);
  }
});

test('changing an earlier answer removes its obsolete follow-up, including after reload', () => {
  const answers = {};
  love.relationship.base.forEach((q,i) => {
    answers[q.id] = Object.keys(q.sides).find(key => q.sides[key] === Number(i >= 6));
  });
  for (const q of love.relationship.extra) answers[q.id] = 'a';
  assert.equal(relationshipRoute(love, answers).questions.length, 15);
  answers.profile1 = 'b';
  const clean = sanitizeAnswers(love, answers);
  assert.equal(clean.profile13, undefined);
  assert.equal(clean.profile14, 'a');
  assert.deepEqual(normalize({ drafts: { love: { a: answers, i: 14, edition: 2 } } }, TESTS).drafts.love,
    { a: clean, i: 13, t: 0, edition: 2 });
});

test('original love drafts and links still select the original test and count once', () => {
  const old = normalize({drafts:{love:{a:{q1:'a'},i:1}},results:{love:{r:'direct',a:{}}}},TESTS);
  assert.equal(old.drafts.love.edition,1);
  assert.equal(relationshipRoute(love,old.drafts.love.a),love);
  assert.equal(validShared(love,'direct').resultId,'direct');
  assert.equal(validShared(love,'pair-8').resultId,'pair-8');
  assert.equal(Object.keys(old.results).length,1);
});

test('every love message scene shows dialogue in all five languages, without repeating it in the scene line', async () => {
  const { play, LOVE_MESSAGE_IDS } = await import('../src/app/views/play.js');
  const { makeT, esc } = await import('../src/app/views/common.js');
  const { empty } = await import('../src/app/store.js');
  const route = relationshipRoute(love, {});
  for (const [lang, L] of Object.entries(LOCALES)) {
    const ctx = { lang, L, t: makeT(L.ui), tests: TESTS, state: empty(), route: { name: 'play', testId: 'love', query: {} } };
    for (const id of LOVE_MESSAGE_IDS) {
      const Q = L.tests.love.q[id];
      assert.ok(Q.msg?.trim(), `${lang} ${id} needs an incoming message`);
      const line = Q.lead || Q.ctx || '';
      assert.ok(!line.includes(Q.msg), `${lang} ${id}: the scene line repeats the message`);
      const i = route.questions.findIndex(q => q.id === id);
      const html = play(ctx, { test: route, answers: {}, i, phase: 'ask' });
      assert.ok(html.includes('love-bubble love-in') && html.includes(esc(Q.msg)), `${lang} ${id} renders the incoming bubble`);
      for (const key of ['loveMe', 'lovePeer', 'loveFriend']) assert.ok(L.ui.play[key], `${lang} ui.play.${key}`);
    }
  }
});
