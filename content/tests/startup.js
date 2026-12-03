// AMBITION · Zero-capital startup simulation — 30 days, 12 events, 5 founder types.
// The HUD (reach / proof / energy) is cosmetic feedback derived from each type's
// typical trade-offs; scoring is the usual one-point-per-type count.
const BASE = {
  hunter: { reach: 2, proof: 3, energy: -1 },
  maker: { reach: 3, proof: 2, energy: -1 },
  community: { reach: 8, proof: 1, energy: 0 },
  fixer: { reach: 1, proof: 3, energy: -1 },
  storyteller: { reach: 12, proof: 0, energy: -1 },
};
const ev = (id, icon, c, extra = {}) => ({
  id, icon, c,
  fx: Object.fromEntries(Object.entries(c).map(([cid, type]) => {
    const b = BASE[type]; const k = Number(id.slice(1));
    return [cid, { reach: Math.round(b.reach * (1 + k / 6)), proof: b.proof, energy: extra.energy ?? b.energy }];
  })),
});

export default {
  id: 'startup', cat: 'ambition', kind: 'type', play: 'sim', minutes: 5, featured: 4,
  related: ['motive', 'restart', 'genius', 'brain'],
  cover: { body: 'bean', color: '#12b886', eyes: 'glint', mouth: 'grin', prop: 'rocket', arms: 'hold', head: 'cap', headColor: '#0b5a42', accent: '#ffd34d' },
  hud: [
    { id: 'reach', icon: 'users', start: 0 },
    { id: 'proof', icon: 'circle-check', start: 0 },
    { id: 'energy', icon: 'zap', start: 10 },
  ],
  results: [
    { id: 'hunter', traits: ['observer', 'strategist'], art: { body: 'pear', color: '#12b886', eyes: 'focus', mouth: 'smirk', head: 'cap', headColor: '#0b5a42', prop: 'telescope', arms: 'hold', back: 'backpack', backColor: '#0b5a42', accent: '#ffd34d' } },
    { id: 'maker', traits: ['bold', 'spark'], art: { body: 'cube', color: '#0ea5a0', eyes: 'big', mouth: 'grin', head: 'bandana', headColor: '#ff9330', prop: 'rocket', arms: 'up', face: 'glasses', accent: '#ffd34d' } },
    { id: 'community', traits: ['heart', 'spark'], art: { body: 'cloud', color: '#34d399', eyes: 'happy', mouth: 'grin', head: 'sprout', prop: 'flag', arms: 'wave', neck: 'scarf', neckColor: '#ff9330', accent: '#ff5c8a' } },
    { id: 'fixer', traits: ['guardian', 'bold'], art: { body: 'egg', color: '#0a8a63', eyes: 'line', mouth: 'smile', brows: 'soft', head: 'cap', headColor: '#ffd34d', prop: 'wrench', arms: 'hold', pattern: 'stripes', accent: '#ffd34d' } },
    { id: 'storyteller', traits: ['spark', 'dreamer'], art: { body: 'drop', color: '#22c55e', eyes: 'star', mouth: 'o', head: 'beret', headColor: '#0b5a42', prop: 'megaphone', arms: 'hold', accent: '#ff5c8a' } },
  ],
  questions: [
    ev('q1', 'rocket', { a: 'fixer', b: 'hunter', c: 'storyteller', d: 'community' }),
    ev('q2', 'message-circle', { a: 'community', b: 'maker', c: 'fixer', d: 'storyteller' }),
    ev('q3', 'search', { a: 'hunter', b: 'storyteller', c: 'maker', d: 'fixer' }),
    ev('q4', 'sparkles', { a: 'maker', b: 'community', c: 'hunter', d: 'storyteller' }),
    ev('q5', 'users', { a: 'storyteller', b: 'fixer', c: 'community', d: 'maker' }),
    ev('q6', 'lightbulb', { a: 'hunter', b: 'maker', c: 'fixer', d: 'community' }),
    ev('q7', 'trophy', { a: 'fixer', b: 'storyteller', c: 'hunter', d: 'maker' }),
    ev('q8', 'moon-star', { a: 'community', b: 'hunter', c: 'storyteller', d: 'fixer' }, { energy: 3 }),
    ev('q9', 'wallet', { a: 'maker', b: 'fixer', c: 'community', d: 'hunter' }),
    ev('q10', 'megaphone', { a: 'storyteller', b: 'community', c: 'maker', d: 'hunter' }),
    ev('q11', 'chart-column', { a: 'hunter', b: 'storyteller', c: 'fixer', d: 'community' }),
    ev('q12', 'flask-conical', { a: 'maker', b: 'hunter', c: 'community', d: 'storyteller' }),
  ],
};
