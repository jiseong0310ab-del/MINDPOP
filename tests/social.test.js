import test from 'node:test';
import assert from 'node:assert/strict';
import { socialText, resultAlias, sharePrompt, compareLine, encodeManual, decodeManual } from '../src/app/social.js';
import { empty, normalize } from '../src/app/store.js';

test('share prompts invite a reply instead of only announcing a result', () => {
  assert.match(sharePrompt('ko', { id: 'love', cat: 'love', kind: 'type' }, '생방송 로맨티스트'), /너는 뭐 나와/);
  assert.match(sharePrompt('en', { id: 'brain', cat: 'brain', kind: 'quiz' }, 'Pattern Hunter'), /How many/);
  assert.match(sharePrompt('ja', { id: 'shadow', cat: 'shadow', kind: 'type' }, '沈黙の審判者'), /あなたは何/);
});

test('love aliases are playful hooks without changing result identity', () => {
  assert.equal(resultAlias('ko', 'love', 'pair-1'), '좋으면 바로 티 나는 형');
  assert.equal(resultAlias('ko', 'shadow', 'pair-1'), '');
  assert.equal(resultAlias('en', 'love', 'pair-99'), '');
});

test('friend comparison handles type and quiz results honestly', () => {
  assert.equal(compareLine('ko', { kind: 'type' }, { r: 'a' }, { r: 'a' }), socialText('ko', 'same'));
  assert.equal(compareLine('ko', { kind: 'quiz' }, { r: 'top', s: 9 }, { r: 'mid', s: 7 }), socialText('ko', 'quizWin'));
  assert.equal(compareLine('ko', { kind: 'quiz' }, { r: 'mid', s: 7 }, { r: 'mid', s: 7 }), socialText('ko', 'quizTie'));
});

test('manual links carry result IDs and quiz scores only', () => {
  const encoded = encodeManual({
    shadow: { r: 'judge', a: { q1: 'a' } },
    brain: { r: 'pattern', s: 8, a: { q1: 'b' } },
    bad: { r: 'x' },
  }, ['shadow', 'brain']);
  assert.equal(encoded, 'shadow:judge,brain:pattern.8');
  assert.deepEqual(decodeManual(encoded), { shadow: { r: 'judge' }, brain: { r: 'pattern', s: 8 } });
  assert.deepEqual(decodeManual('shadow:judge,shadow:wall,bad path:../x'), { shadow: { r: 'judge' } });
});

test('manual headline pins survive normalization and stay capped at three', () => {
  const tests = ['a', 'b', 'c', 'd'].map(id => ({ id, kind: 'type', questions: [], results: [{ id: 'x' }] }));
  const state = normalize({
    ...empty(),
    results: Object.fromEntries(tests.map(t => [t.id, { r: 'x', a: {}, t: 1 }])),
    manualPins: ['b', 'a', 'b', 'd', 'c'],
  }, tests);
  assert.deepEqual(state.manualPins, ['b', 'a', 'd']);
});
