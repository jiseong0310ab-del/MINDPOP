// MOTIVE · What do you really want success for? — 12 trade-offs between rewards, 5 types.
// Every question offers four different rewards; the mapping follows the shared 5-type
// matrix, so each motive is offered 9-10 times across all four positions.
const F = 'freedom', R = 'recognition', I = 'influence', C = 'creation', S = 'security';
export default {
  id: 'motive', cat: 'ambition', kind: 'type', play: 'scene', minutes: 4,
  related: ['startup', 'restart', 'fear', 'genius'],
  cover: { body: 'bean', color: '#16a37a', eyes: 'glint', mouth: 'smile', brows: 'raised', prop: 'compass', arms: 'hold', head: 'star', headColor: '#ffd34d', accent: '#0b5a42' },
  results: [
    { id: F, traits: ['maverick', 'bold'], art: { body: 'cloud', color: '#38bdf8', eyes: 'happy', mouth: 'grin', head: 'cap', headColor: '#0b5a42', prop: 'plane', arms: 'wave', back: 'wings', accent: '#ffd34d' } },
    { id: R, traits: ['spark', 'heart'], art: { body: 'gumdrop', color: '#f59e0b', eyes: 'star', mouth: 'grin', head: 'tiltcrown', headColor: '#ffd34d', prop: 'trophy', arms: 'up', neck: 'medal', neckColor: '#ffd34d', accent: '#7a3e00' } },
    { id: I, traits: ['strategist', 'bold'], art: { body: 'tall', color: '#0f766e', eyes: 'focus', mouth: 'smirk', brows: 'flat', neck: 'tie', neckColor: '#ffd34d', prop: 'chess', arms: 'hold', back: 'cape', backColor: '#134e4a', accent: '#ffd34d' } },
    { id: C, traits: ['dreamer', 'maverick'], art: { body: 'drop', color: '#22c55e', eyes: 'big', mouth: 'o', head: 'beret', headColor: '#ff9330', prop: 'paint', arms: 'hold', pattern: 'spots', accent: '#ff5c8a' } },
    { id: S, traits: ['guardian', 'strategist'], art: { body: 'cube', color: '#0a8a63', eyes: 'line', mouth: 'smile', brows: 'soft', head: 'beanie', headColor: '#ffd34d', prop: 'moneybag', arms: 'hug', accent: '#ffd34d' } },
  ],
  questions: [
    { id: 'q1', icon: 'gift', c: { a: F, b: R, c: I, d: S } },
    { id: 'q2', icon: 'briefcase', c: { a: S, b: C, c: F, d: I } },
    { id: 'q3', icon: 'coins', c: { a: R, b: I, c: C, d: F } },
    { id: 'q4', icon: 'hourglass', c: { a: C, b: S, c: R, d: I } },
    { id: 'q5', icon: 'trending-up', c: { a: I, b: F, c: S, d: C } },
    { id: 'q6', icon: 'calendar', c: { a: R, b: C, c: F, d: S } },
    { id: 'q7', icon: 'users', c: { a: F, b: I, c: R, d: C } },
    { id: 'q8', icon: 'wallet', c: { a: S, b: R, c: I, d: F } },
    { id: 'q9', icon: 'battery-low', c: { a: C, b: F, c: S, d: R } },
    { id: 'q10', icon: 'file-text', c: { a: I, b: S, c: C, d: R } },
    { id: 'q11', icon: 'sunrise', c: { a: R, b: I, c: F, d: S } },
    { id: 'q12', icon: 'wand-sparkles', c: { a: C, b: R, c: S, d: I } },
  ],
};
