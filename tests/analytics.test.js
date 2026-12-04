// Event layer and optional collector: what may leave the browser, and when.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { EVENTS, sanitize } from '../src/app/analytics-schema.js';
import CONFIG from '../src/app/analytics-config.js';
import { onRequestPost } from '../functions/api/event.js';

test('the committed config sends nothing', () => {
  assert.equal(CONFIG.endpoint, '');
  // Ads stay off as well.
  assert.match(fs.readFileSync(new URL('../src/app/ads.config.js', import.meta.url), 'utf8'), /enabled:\s*false/);
});

test('funnel events exist and share clicks are separate from friends arriving', () => {
  for (const e of ['visit', 'test_start', 'test_complete', 'share_click', 'shared_link_open', 'shared_link_test_start']) assert.ok(EVENTS.includes(e), e);
});

test('sanitize keeps only coarse allowlisted fields', () => {
  const raw = {
    test: 'shadow', lang: 'ko', source: 'shared', visitor: 'new', page: 'intro', method: 'link',
    r: 'judge', result: 'judge', s: '7', a: { q1: 'a' }, answers: 'a,b,c', url: 'https://mindpop.pages.dev/ko/tests/shadow/?r=judge',
    email: 'someone@example.com', name: 'Kim', id: 'abc123', ref: 'https://example.com',
  };
  assert.deepEqual(sanitize(raw), { test: 'shadow', lang: 'ko', method: 'link', source: 'shared', visitor: 'new', page: 'intro' });
  assert.deepEqual(sanitize({ test: 'Shadow Test!', lang: 'xx', visitor: 'maybe', page: '/ko/' }), {});
  assert.deepEqual(sanitize(null), {});
});

function sink() { const points = []; return { points, env: { MINDPOP_EVENTS: { writeDataPoint: p => points.push(p) } } }; }
const post = (body, headers = {}) => new Request('https://mindpop.pages.dev/api/event', { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body), headers: { 'Content-Type': 'application/json', ...headers } });

test('collector is inert without its binding', async () => {
  const res = await onRequestPost({ request: post({ v: 1, name: 'visit', lang: 'ko' }), env: {} });
  assert.equal(res.status, 204);
  assert.equal(res.headers.get('X-MindPop-Collector'), 'off');
});

test('collector stores only allowlisted fields, in a fixed column order', async () => {
  const { points, env } = sink();
  const res = await onRequestPost({ request: post({ v: 1, name: 'shared_link_open', test: 'charm', lang: 'ja', source: 'shared', visitor: 'new', r: 'secret', url: 'https://x/?r=secret' }, { Origin: 'https://mindpop.pages.dev' }), env });
  assert.equal(res.status, 204);
  assert.deepEqual(points, [{ indexes: ['shared_link_open'], blobs: ['shared_link_open', 'ja', 'charm', 'shared', 'new', '', ''], doubles: [1] }]);
  assert.doesNotMatch(JSON.stringify(points), /secret/);
});

test('collector drops QA, unknown, oversized and cross-site events', async () => {
  const { points, env } = sink();
  for (const body of [{ v: 1, name: 'visit', qa: true }, { v: 1, name: 'answer', test: 'brain' }, { v: 2, name: 'visit' }, 'not json', JSON.stringify({ v: 1, name: 'visit', pad: 'x'.repeat(600) })]) {
    const res = await onRequestPost({ request: post(body), env });
    assert.ok([204, 400, 413].includes(res.status));
  }
  const cross = await onRequestPost({ request: post({ v: 1, name: 'visit' }, { Origin: 'https://evil.example' }), env });
  assert.equal(cross.status, 403);
  assert.equal(points.length, 0);
});
