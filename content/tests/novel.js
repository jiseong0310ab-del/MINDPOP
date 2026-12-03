// NOVEL · If your life were a novel, who would you be? — 12 short chapters of one
// story (story mode). The brass key from chapter 1 returns in chapter 10.
// 5 roles, shared 5-type matrix.
const K = 'king', R = 'rebel', H = 'hero', S = 'stranger', W = 'witness';
export default {
  id: 'novel', cat: 'identity', kind: 'type', play: 'story', minutes: 5,
  related: ['impression', 'restart', 'genius', 'moral'],
  cover: { body: 'ghost', color: '#f59e0b', eyes: 'glint', mouth: 'smile', head: 'wizard', headColor: '#874309', prop: 'quill', arms: 'hold', back: 'cape', backColor: '#874309', accent: '#ffd34d' },
  results: [
    { id: K, traits: ['guardian', 'maverick'], art: { body: 'tall', color: '#d97706', eyes: 'sleepy', mouth: 'flat', head: 'tiltcrown', headColor: '#ffd34d', prop: 'scroll', arms: 'cross', back: 'cape', backColor: '#7c2d12', accent: '#ffd34d' } },
    { id: R, traits: ['maverick', 'spark'], art: { body: 'flame', color: '#ef4444', eyes: 'wink', mouth: 'grin', head: 'bandana', headColor: '#1f2937', prop: 'flag', arms: 'up', accent: '#ffd34d' } },
    { id: H, traits: ['heart', 'guardian'], art: { body: 'bean', color: '#f59e0b', eyes: 'dot', mouth: 'smile', brows: 'soft', head: 'hood', headColor: '#78350f', prop: 'lantern', arms: 'hold', accent: '#ffd34d' } },
    { id: S, traits: ['bold', 'dreamer'], art: { body: 'drop', color: '#14b8a6', eyes: 'big', mouth: 'o', head: 'cap', headColor: '#874309', prop: 'compass', arms: 'point', back: 'backpack', backColor: '#874309', accent: '#ff9330' } },
    { id: W, traits: ['observer', 'strategist'], art: { body: 'egg', color: '#a16207', eyes: 'focus', mouth: 'tiny', face: 'monocle', prop: 'quill', arms: 'think', head: 'detective', headColor: '#422006', accent: '#ffd34d' } },
  ],
  questions: [
    { id: 'q1', c: { a: K, b: R, c: H, d: W } },
    { id: 'q2', c: { a: W, b: S, c: K, d: H } },
    { id: 'q3', c: { a: R, b: H, c: S, d: K } },
    { id: 'q4', c: { a: S, b: W, c: R, d: H } },
    { id: 'q5', c: { a: H, b: K, c: W, d: S } },
    { id: 'q6', c: { a: R, b: S, c: K, d: W } },
    { id: 'q7', c: { a: K, b: H, c: R, d: S } },
    { id: 'q8', c: { a: W, b: R, c: H, d: K } },
    { id: 'q9', c: { a: S, b: K, c: W, d: R } },
    { id: 'q10', c: { a: H, b: W, c: S, d: R } },
    { id: 'q11', c: { a: R, b: H, c: K, d: W } },
    { id: 'q12', c: { a: S, b: R, c: W, d: H } },
  ],
};
