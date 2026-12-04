// RESTART · If you lost everything and had to start again? — a 12-month life
// simulation, 5 strategy types. The HUD (months of cash / energy / people) is cosmetic
// feedback from each type's typical trade-offs; scoring is one point per type.
const P = 'planner', N = 'connector', G = 'gambler', D = 'grinder', V = 'reinventor';
const FX = {
  planner: { runway: 1, energy: 0, people: 0 },
  connector: { runway: 0, energy: -1, people: 3 },
  gambler: { runway: -1, energy: 1, people: 0 },
  grinder: { runway: 0, energy: -1, people: 0 },
  reinventor: { runway: -1, energy: 2, people: 1 },
};
const ev = (id, icon, c) => ({ id, icon, c, fx: Object.fromEntries(Object.entries(c).map(([cid, type]) => [cid, FX[type]])) });

export default {
  id: 'restart', cat: 'ambition', kind: 'type', play: 'sim', minutes: 5,
  related: ['startup', 'motive', 'novel', 'fear'],
  cover: { body: 'flame', color: '#10b981', eyes: 'sharp', mouth: 'smirk', brows: 'raised', prop: 'map', arms: 'hold', back: 'backpack', backColor: '#0b5a42', accent: '#ffd34d' },
  hud: [
    { id: 'runway', icon: 'piggy-bank', start: 3 },
    { id: 'energy', icon: 'battery-medium', start: 10 },
    { id: 'people', icon: 'users', start: 2 },
  ],
  results: [
    { id: P, traits: ['guardian', 'strategist'], art: { body: 'egg', color: '#0d9488', eyes: 'focus', mouth: 'flat', face: 'glasses', prop: 'ledger', arms: 'hold', head: 'cap', headColor: '#134e4a', accent: '#ffd34d' } },
    { id: N, traits: ['heart', 'spark'], art: { body: 'mochi', color: '#34d399', eyes: 'happy', mouth: 'grin', prop: 'phone', arms: 'wave', neck: 'scarf', neckColor: '#ff9330', accent: '#ff5c8a' } },
    { id: G, traits: ['bold', 'maverick'], art: { body: 'flame', color: '#f97316', eyes: 'glint', mouth: 'fang', brows: 'angry', prop: 'dice', arms: 'up', face: 'shades', accent: '#ffd34d' } },
    { id: D, traits: ['observer', 'guardian'], art: { body: 'pear', color: '#059669', eyes: 'sleepy', mouth: 'tiny', head: 'headphones', headColor: '#1f2937', prop: 'book', arms: 'hold', pattern: 'stripes', accent: '#ffd34d' } },
    { id: V, traits: ['dreamer', 'maverick'], art: { body: 'cloud', color: '#4ade80', eyes: 'star', mouth: 'o', head: 'sprout', prop: 'seed', arms: 'hold', back: 'wings', accent: '#ff9330' } },
  ],
  questions: [
    ev('q1', 'circle-dot', { a: P, b: N, c: G, d: V }),
    ev('q2', 'house', { a: V, b: D, c: P, d: G }),
    ev('q3', 'moon', { a: N, b: G, c: D, d: P }),
    ev('q4', 'hammer', { a: D, b: V, c: N, d: G }),
    ev('q5', 'battery-low', { a: G, b: P, c: V, d: D }),
    ev('q6', 'swords', { a: N, b: D, c: P, d: V }),
    ev('q7', 'wallet', { a: P, b: G, c: N, d: D }),
    ev('q8', 'plane', { a: V, b: N, c: G, d: P }),
    ev('q9', 'timer', { a: D, b: P, c: V, d: N }),
    ev('q10', 'coffee', { a: G, b: V, c: D, d: N }),
    ev('q11', 'door-open', { a: N, b: G, c: P, d: V }),
    ev('q12', 'sunrise', { a: D, b: N, c: V, d: G }),
  ],
};
