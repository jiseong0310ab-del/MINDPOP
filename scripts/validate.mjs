// Content validator: structure, scoring reachability, answer-position balance and
// translation completeness for every language. Used by the build and by npm test.
import { score, choiceIds } from '../src/app/engine.js';
import { CHARACTER_PARTS, characterSVG } from '../src/app/character.js';

const CATS = ['brain', 'shadow', 'love', 'ambition', 'identity'];
const PLAYS = ['puzzle', 'memory', 'detect', 'chat', 'scene', 'sim', 'story'];
const TRAITS = ['strategist', 'observer', 'spark', 'heart', 'bold', 'guardian', 'dreamer', 'maverick'];
const isCJK = s => /[぀-ヿ㐀-鿿가-힯]/.test(s);

function keysDeep(o, pre = '') {
  if (o == null || typeof o !== 'object' || Array.isArray(o)) return [pre];
  return Object.entries(o).flatMap(([k, v]) => keysDeep(v, pre ? pre + '.' + k : k));
}

/** Greedy answer set aiming at `target`: choose target where offered, otherwise rotate others. */
export function aimAt(test, target) {
  const answers = {}; let k = 0;
  for (const q of test.questions) {
    const ids = choiceIds(q);
    const hit = ids.find(c => q.c[c] === target);
    if (hit) answers[q.id] = hit;
    else { answers[q.id] = ids[k % ids.length]; k++; }
  }
  return answers;
}

export function validate(TESTS, LOCALES) {
  const errors = [], warnings = [];
  const E = (m) => errors.push(m), W = (m) => warnings.push(m);
  const ids = new Set();
  const promptsSeen = new Map();
  for (const t of TESTS) {
    const at = `[${t.id}]`;
    if (ids.has(t.id)) E(`${at} duplicate test id`); ids.add(t.id);
    if (!CATS.includes(t.cat)) E(`${at} bad category ${t.cat}`);
    if (!PLAYS.includes(t.play)) E(`${at} bad play mode ${t.play}`);
    if (!['type', 'quiz'].includes(t.kind)) E(`${at} bad kind`);
    const nq = t.questions.length;
    if (nq < 10 || nq > 14) E(`${at} has ${nq} questions (10-14 required)`);
    if (!t.cover) E(`${at} missing cover art`);
    const qids = new Set();
    for (const q of t.questions) {
      if (qids.has(q.id)) E(`${at} duplicate question id ${q.id}`); qids.add(q.id);
      const c = choiceIds(q);
      if (c.length < 3 || c.length > 4) E(`${at} ${q.id} has ${c.length} choices (3-4)`);
      if (t.kind === 'quiz') { if (!c.includes(q.correct)) E(`${at} ${q.id} correct answer missing`); if (!q.area) E(`${at} ${q.id} missing area`); }
      else for (const cid of c) if (!t.results.some(r => r.id === q.c[cid])) E(`${at} ${q.id}.${cid} → unknown result ${q.c[cid]}`);
      if (t.play === 'memory' && q.cmp && !q.mem && !t.questions.some(x => x.mem)) E(`${at} ${q.id} compare without scene`);
    }
    const artCheck = (who, a) => {
      if (!a) return E(`${at} ${who} missing art`);
      if (!CHARACTER_PARTS.bodies.includes(a.body)) E(`${at} ${who} unknown body ${a.body}`);
      if (a.arms && !CHARACTER_PARTS.poses.includes(a.arms)) E(`${at} ${who} unknown pose ${a.arms}`);
      if (a.prop && !CHARACTER_PARTS.props.includes(a.prop)) E(`${at} ${who} unknown prop ${a.prop}`);
      try { characterSVG(a, { uid: 'v' }); } catch (e) { E(`${at} ${who} art render failed: ${e.message}`); }
    };
    artCheck('cover', t.cover);
    for (const r of t.results) {
      artCheck('result ' + r.id, r.art);
      if (!r.traits || r.traits.length !== 2 || !r.traits.every(x => TRAITS.includes(x))) E(`${at} result ${r.id} needs 2 valid traits`);
    }
    if (t.kind === 'type') {
      const nr = t.results.length;
      if (nr < 4 || nr > 6) E(`${at} has ${nr} results (4-6)`);
      for (const r of t.results) {
        const got = score(t, aimAt(t, r.id)).resultId;
        if (got !== r.id) E(`${at} result ${r.id} not reachable (greedy got ${got})`);
        const pos = []; t.questions.forEach(q => choiceIds(q).forEach((cid, i) => { if (q.c[cid] === r.id) pos.push(i); }));
        if (pos.length < 3) E(`${at} result ${r.id} offered only ${pos.length} times`);
        const counts = [0, 1, 2, 3].map(i => pos.filter(p => p === i).length);
        if (Math.max(...counts) / pos.length > 0.5) W(`${at} result ${r.id} sits in the same position ${Math.max(...counts)}/${pos.length} times`);
        if (counts.filter(Boolean).length < 3) E(`${at} result ${r.id} appears in fewer than 3 different positions`);
      }
    } else {
      const counts = [0, 1, 2, 3]; const pos = t.questions.map(q => choiceIds(q).indexOf(q.correct));
      const byPos = counts.map(i => pos.filter(p => p === i).length);
      if (Math.max(...byPos) > Math.ceil(nq * 0.4)) E(`${at} correct answers cluster in one position: ${byPos.join('/')}`);
      const mins = t.results.map(r => r.min);
      if (mins[0] !== 0 || mins.some((m, i) => i && m <= mins[i - 1])) E(`${at} tiers must start at 0 and ascend`);
      for (let n = 0; n <= nq; n++) { /* every score maps to a tier by construction */ }
    }
    // locales
    for (const [lang, L] of Object.entries(LOCALES)) {
      const T = L.tests[t.id]; const al = `${at}[${lang}]`;
      if (!T) { E(`${al} missing locale file`); continue; }
      for (const k of ['title', 'short', 'hook', 'intro', 'seo']) if (!T[k]) E(`${al} missing ${k}`);
      if (T.seo && T.seo.length > (isCJK(T.seo) ? 120 : 170)) W(`${al} seo description long (${T.seo.length})`);
      if (t.play === 'chat' && !T.peer) E(`${al} chat test needs peer`);
      if (t.play === 'sim' && !T.hud) E(`${al} sim test needs hud labels`);
      if (t.kind === 'quiz' && !T.areas) E(`${al} quiz needs area labels`);
      for (const q of t.questions) {
        const Q = T.q && T.q[q.id];
        if (!Q) { E(`${al} missing question ${q.id}`); continue; }
        if (['grid', 'row'].includes(q.vis?.type) && !Q.diagram?.trim()) E(`${al} ${q.id} missing diagram description`);
        for (const cid of choiceIds(q)) if (q.opts?.[cid]?.cell && !Q[cid]?.trim()) E(`${al} ${q.id} missing accessible choice ${cid}`);
        if (!Q.prompt) E(`${al} ${q.id} missing prompt`);
        if (t.play === 'chat' && !(Q.msg && Q.msg.length) && !Q.sys) E(`${al} ${q.id} chat needs msg`);
        if (t.play === 'story' && !Q.text) E(`${al} ${q.id} story needs text`);
        if (t.play === 'sim' && !Q.ctx) E(`${al} ${q.id} sim needs ctx`);
        if (t.kind === 'quiz' && !Q.exp) E(`${al} ${q.id} missing explanation`);
        if (t.kind === 'type' && !Q.s) W(`${al} ${q.id} missing short scene label (s)`);
        for (const cid of choiceIds(q)) if (!(q.opts && q.opts[cid] != null) && !Q[cid]) E(`${al} ${q.id} missing choice ${cid}`);
        if (lang === 'en' && Q.prompt) {
          const key = Q.prompt.toLowerCase();
          if (promptsSeen.has(key) && !/^(reply|your reply|what do you|what do you do|you)\b/.test(key)) W(`${al} ${q.id} prompt duplicates ${promptsSeen.get(key)}`);
          promptsSeen.set(key, `${t.id}.${q.id}`);
        }
      }
      if (t.relationship) {
        for (const q of [...t.relationship.base, ...t.relationship.extra]) {
          for (const key of ['prompt', ...Object.keys(q.sides)]) if (!T.q[q.id]?.[key]?.trim()) E(al + ' missing ' + q.id + '.' + key);
        }
        for (const r of t.relationship.results) {
          for (const key of ['name','summary','line']) if (!T.r[r.id]?.[key]?.trim()) E(al + ' missing ' + r.id + '.' + key);
        }
      }
      for (const r of t.results) {
        const R = T.r && T.r[r.id];
        if (!R) { E(`${al} missing result ${r.id}`); continue; }
        for (const k of ['name', 'line', 'summary']) if (!R[k]) E(`${al} ${r.id} missing ${k}`);
        if (t.kind === 'type' && !R.pattern) E(`${al} ${r.id} missing pattern`);
        if (!Array.isArray(R.strengths) || R.strengths.length < 2) E(`${al} ${r.id} needs 2+ strengths`);
        if (!Array.isArray(R.snags) || R.snags.length < 2) E(`${al} ${r.id} needs 2+ snags`);
        const nameMax = isCJK(R.name || '') ? 14 : 30;
        if (R.name && R.name.length > nameMax) W(`${al} ${r.id} name long (${R.name.length})`);
        if (R.line && R.line.length > (isCJK(R.line) ? 40 : 80)) W(`${al} ${r.id} line long (${R.line.length})`);
      }
    }
  }
  // ui completeness against English
  const en = LOCALES.en && LOCALES.en.ui;
  if (!en) E('missing en ui');
  else {
    const want = new Set(keysDeep(en));
    for (const [lang, L] of Object.entries(LOCALES)) {
      if (!L.ui) { E(`[ui][${lang}] missing ui.js`); continue; }
      const have = new Set(keysDeep(L.ui));
      for (const k of want) if (!have.has(k)) E(`[ui][${lang}] missing ${k}`);
      for (const k of have) if (!want.has(k)) W(`[ui][${lang}] extra key ${k}`);
    }
  }
  return { errors, warnings };
}
