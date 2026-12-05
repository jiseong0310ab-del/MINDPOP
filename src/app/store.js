import { outcomes, relationshipRoute } from './love-edition.js';
// Versioned local storage. Everything stays in this browser; nothing is sent anywhere.
// Schema v2:
// { v:2, lang, drafts:{[testId]:{a:{qid:cid}, i:index, t:ms}},
//   results:{[testId]:{r:resultId, s?:score, a:{qid:cid}, t:ms, n:times, prev:[{r,s,t}]}},
//   seen:{[testId]:resultId}, milestones:{5?:ms,10?:ms,15?:ms} }
import { sanitizeAnswers, tierFor } from './engine.js';

export const KEY = 'mindpop:v2';
const V1 = ['mindpop.v1.lang', 'mindpop.v1.completed', 'mindpop.v1.drafts'];
const LANGS = ['ko', 'en', 'ja', 'zh-hans', 'zh-hant'];
const MAX_PREV = 5;

let memory = null; // fallback when localStorage is unavailable (private mode, blocked)
function rawGet(k) { try { return localStorage.getItem(k); } catch { return memory && k === KEY ? memory : null; } }
function rawSet(k, v) { try { localStorage.setItem(k, v); return true; } catch { if (k === KEY) memory = v; return false; } }
function rawDel(k) { try { localStorage.removeItem(k); } catch { /* ignore */ } }

export const empty = () => ({ v: 2, lang: null, drafts: {}, results: {}, seen: {}, milestones: {} });

/** Validate and repair a parsed object against the current catalog. */
export function normalize(data, tests) {
  const s = empty();
  if (!data || typeof data !== 'object') return s;
  if (LANGS.includes(data.lang)) s.lang = data.lang;
  const byId = Object.fromEntries(tests.map(t => [t.id, t]));
  for (const [id, d] of Object.entries(data.drafts || {})) {
    const t = byId[id]; if (!t || !d) continue;
    const a = sanitizeAnswers(t, d.a);
    if (!Object.keys(a).length) continue;
    const i = Number.isInteger(d.i) ? Math.max(0, Math.min(d.i, relationshipRoute(t, a).questions.length - 1)) : 0;
    s.drafts[id] = { a, i, edition: d.edition === 2 ? 2 : 1, t: Number(d.t) || 0 };
  }
  for (const [id, r] of Object.entries(data.results || {})) {
    const t = byId[id]; if (!t || !r || typeof r.r !== 'string') continue;
    if (!outcomes(t).some(x => x.id === r.r)) continue;
    const entry = { edition: r.edition === 2 ? 2 : 1, r: r.r, a: sanitizeAnswers(t, r.a), t: Number(r.t) || 0, n: Math.max(1, Number(r.n) || 1), prev: [] };
    if (t.kind === 'quiz' && Number.isInteger(r.s) && r.s >= 0 && r.s <= t.questions.length) { entry.s = r.s; entry.r = tierFor(t, r.s).id; } // tiers may be re-tuned
    if (Array.isArray(r.prev)) entry.prev = r.prev.filter(p => p && outcomes(t).some(x => x.id === p.r)).slice(0, MAX_PREV).map(p => ({ r: p.r, t: Number(p.t) || 0, ...(Number.isInteger(p.s) ? { s: p.s } : {}) }));
    s.results[id] = entry;
  }
  for (const [id, r] of Object.entries(data.seen || {})) if (byId[id] && typeof r === 'string') s.seen[id] = r;
  for (const k of ['5', '10', '15']) if (data.milestones && Number(data.milestones[k])) s.milestones[k] = Number(data.milestones[k]);
  return s;
}

/** Migrate the v1 prototype format (index-based answers) — results keep their type, answers are dropped. */
export function migrateV1(get, tests) {
  const parse = k => { try { return JSON.parse(get(k)); } catch { return null; } };
  const lang = parse('mindpop.v1.lang');
  const completed = parse('mindpop.v1.completed');
  if (lang == null && completed == null) return null;
  const s = empty();
  if (lang === 'ko' || lang === 'en') s.lang = lang;
  const legacy = { shadow: ['judge', 'rival', 'wall', 'control'], love: ['strategist', 'direct', 'joker', 'keeper'], startup: ['hunter', 'maker', 'community', 'fixer'] };
  const byId = Object.fromEntries(tests.map(t => [t.id, t]));
  for (const [id, v] of Object.entries(completed || {})) {
    const t = byId[id]; if (!t || !v || !Number.isInteger(v.value)) continue;
    if (t.kind === 'quiz') {
      if (v.value < 0 || v.value > t.questions.length) continue;
      s.results[id] = { r: tierFor(t, v.value).id, s: v.value, a: {}, t: 0, n: 1, prev: [] };
    } else {
      const rid = legacy[id] && legacy[id][v.value];
      if (rid && outcomes(t).some(r => r.id === rid)) s.results[id] = { r: rid, a: {}, t: 0, n: 1, prev: [] };
    }
    if (s.results[id]) { s.results[id].edition = 1; s.seen[id] = s.results[id].r; }
  }
  return s;
}

export function load(tests) {
  const raw = rawGet(KEY);
  if (raw) {
    try { return normalize(JSON.parse(raw), tests); }
    catch { rawSet('mindpop:corrupt', raw.slice(0, 20000)); return empty(); }
  }
  const migrated = migrateV1(k => rawGet(k), tests);
  if (migrated) { save(migrated); V1.forEach(rawDel); return migrated; }
  return empty();
}

export function save(state) { return rawSet(KEY, JSON.stringify(state)); }

export function clearAll() {
  rawDel(KEY); rawDel('mindpop:corrupt'); V1.forEach(rawDel); memory = null;
  try { sessionStorage.clear(); } catch { /* ignore */ }
}

/** Record a finished test. Retakes replace the current result and keep a short history. */
export function recordResult(state, test, res, answers, now = Date.now()) {
  const old = state.results[test.id];
  const prev = old ? [{ r: old.r, t: old.t, ...(old.s != null ? { s: old.s } : {}) }, ...(old.prev || [])].slice(0, MAX_PREV) : [];
  state.results[test.id] = { edition: state.drafts[test.id]?.edition || 2, r: res.resultId, a: { ...answers }, t: now, n: (old ? old.n : 0) + 1, prev, ...(test.kind === 'quiz' ? { s: res.count } : {}) };
  delete state.drafts[test.id];
  return { isNew: !old, changed: !old || old.r !== res.resultId };
}
