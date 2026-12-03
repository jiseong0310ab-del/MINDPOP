// FEAR · What is your deepest fear? — 12 situation cards, 5 types.
// Each question asks which outcome you'd dread most; mapping follows the shared
// 5-type matrix so every type is offered 9-10 times across all four positions.
const A = 'alone', O = 'ordinary', T = 'trapped', E = 'exposed', U = 'unknown';
export default {
  id: 'fear', cat: 'shadow', kind: 'type', play: 'scene', minutes: 4,
  related: ['shadow', 'moral', 'motive', 'loop'],
  cover: { body: 'ghost', color: '#4b3a8f', eyes: 'big', brows: 'worried', mouth: 'o', prop: 'candle', arms: 'hold', accent: '#ffd34d' },
  results: [
    { id: A, traits: ['heart', 'dreamer'], art: { body: 'drop', color: '#5b8def', eyes: 'big', brows: 'worried', mouth: 'wobble', prop: 'lantern', arms: 'hold', neck: 'scarf', neckColor: '#ffd34d', accent: '#2b2140' } },
    { id: O, traits: ['bold', 'spark'], art: { body: 'gumdrop', color: '#8f86b5', eyes: 'star', mouth: 'tiny', brows: 'raised', head: 'star', headColor: '#ffd34d', prop: 'telescope', arms: 'hold', pattern: 'stars', accent: '#ffd34d' } },
    { id: T, traits: ['maverick', 'spark'], art: { body: 'cloud', color: '#4fc3b5', eyes: 'sharp', brows: 'angry', mouth: 'frown', back: 'wings', prop: 'key', arms: 'wave', accent: '#2b2140' } },
    { id: E, traits: ['guardian', 'observer'], art: { body: 'bell', color: '#e2577a', eyes: 'side', brows: 'worried', mouth: 'flat', face: 'mask', prop: 'clipboard', arms: 'hold', accent: '#2b2140' } },
    { id: U, traits: ['strategist', 'guardian'], art: { body: 'pear', color: '#7a6bd6', eyes: 'spiral', mouth: 'o', head: 'detective', headColor: '#3a3f5c', prop: 'map', arms: 'hold', accent: '#ff9330' } },
  ],
  questions: [
    { id: 'q1', icon: 'moon', c: { a: A, b: O, c: T, d: U } },
    { id: 'q2', icon: 'briefcase', c: { a: U, b: E, c: A, d: T } },
    { id: 'q3', icon: 'hourglass', c: { a: O, b: T, c: E, d: A } },
    { id: 'q4', icon: 'mic', c: { a: E, b: U, c: O, d: T } },
    { id: 'q5', icon: 'plane', c: { a: T, b: A, c: U, d: E } },
    { id: 'q6', icon: 'message-circle', c: { a: O, b: E, c: A, d: U } },
    { id: 'q7', icon: 'tent', c: { a: A, b: T, c: O, d: E } },
    { id: 'q8', icon: 'smartphone', c: { a: U, b: O, c: T, d: A } },
    { id: 'q9', icon: 'users', c: { a: E, b: A, c: U, d: O } },
    { id: 'q10', icon: 'infinity', c: { a: T, b: U, c: E, d: O } },
    { id: 'q11', icon: 'door-open', c: { a: O, b: T, c: A, d: U } },
    { id: 'q12', icon: 'timer', c: { a: E, b: O, c: U, d: T } },
  ],
};
