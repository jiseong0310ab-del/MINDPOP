// LOVE · What are you like in love? — a 12-message chat with a new crush, 5 types.
// Each type is offered 9-10 times across at least 4 different answer positions.
export default {
  id: 'love', cat: 'love', kind: 'type', play: 'chat', minutes: 4, featured: 3,
  related: ['charm', 'loop', 'shadow', 'impression'],
  cover: { body: 'bean', color: '#ff5c8a', eyes: 'heart', mouth: 'smile', prop: 'phone', arms: 'hold', head: 'headphones', headColor: '#8c1f47', accent: '#ffd34d' },
  results: [
    { id: 'strategist', traits: ['strategist', 'observer'], art: { body: 'egg', color: '#c2417a', eyes: 'side', mouth: 'smirk', brows: 'raised', face: 'shades', prop: 'chess', arms: 'hold', neck: 'tie', neckColor: '#2b2140', accent: '#ffd34d' } },
    { id: 'direct', traits: ['bold', 'heart'], art: { body: 'gumdrop', color: '#ff4d6d', eyes: 'star', mouth: 'grin', prop: 'rose', arms: 'hold', head: 'bandana', headColor: '#8c1f47', accent: '#ffd34d' } },
    { id: 'joker', traits: ['spark', 'maverick'], art: { body: 'mochi', color: '#ffb03a', eyes: 'wink', mouth: 'tongue', head: 'party', prop: 'balloon', arms: 'wave', pattern: 'spots', accent: '#ff5c8a' } },
    { id: 'romantic', traits: ['dreamer', 'heart'], art: { body: 'cloud', color: '#ff9ec0', eyes: 'heart', mouth: 'wobble', head: 'halo', back: 'wings', prop: 'letter', arms: 'hug', accent: '#ffd34d' } },
    { id: 'keeper', traits: ['heart', 'observer'], art: { body: 'bean', color: '#b07cff', eyes: 'dot', mouth: 'tiny', face: 'glasses', head: 'beret', headColor: '#8c1f47', prop: 'camera', arms: 'hold', neck: 'scarf', neckColor: '#ffb0c6', accent: '#2b2140' } },
  ],
  questions: [
    { id: 'q1', c: { a: 'strategist', b: 'direct', c: 'joker', d: 'keeper' } },
    { id: 'q2', c: { a: 'keeper', b: 'romantic', c: 'strategist', d: 'joker' } },
    { id: 'q3', c: { a: 'direct', b: 'joker', c: 'romantic', d: 'strategist' } },
    { id: 'q4', c: { a: 'romantic', b: 'keeper', c: 'direct', d: 'joker' } },
    { id: 'q5', c: { a: 'joker', b: 'strategist', c: 'keeper', d: 'romantic' } },
    { id: 'q6', c: { a: 'direct', b: 'romantic', c: 'strategist', d: 'keeper' } },
    { id: 'q7', c: { a: 'strategist', b: 'joker', c: 'direct', d: 'romantic' } },
    { id: 'q8', c: { a: 'keeper', b: 'direct', c: 'joker', d: 'strategist' } },
    { id: 'q9', c: { a: 'romantic', b: 'strategist', c: 'keeper', d: 'direct' } },
    { id: 'q10', c: { a: 'joker', b: 'keeper', c: 'romantic', d: 'direct' } },
    { id: 'q11', c: { a: 'direct', b: 'joker', c: 'strategist', d: 'keeper' } },
    { id: 'q12', c: { a: 'romantic', b: 'direct', c: 'keeper', d: 'joker' } },
  ],
};
