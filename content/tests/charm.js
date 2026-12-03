// CHARM · What is your hidden charm? — 12 social scenes, 5 types (shared 5-type matrix).
const W = 'warmth', M = 'mystery', X = 'wildcard', C = 'charisma', H = 'honest';
export default {
  id: 'charm', cat: 'love', kind: 'type', play: 'scene', minutes: 4,
  related: ['love', 'loop', 'impression', 'shadow'],
  cover: { body: 'mochi', color: '#ff6fa3', eyes: 'wink', mouth: 'smile', head: 'bow', headColor: '#ff3d7f', prop: 'mirror', arms: 'hold', accent: '#ffd34d' },
  results: [
    { id: W, traits: ['heart', 'guardian'], art: { body: 'bean', color: '#ff9a62', eyes: 'happy', mouth: 'grin', brows: 'soft', ears: 'bear', neck: 'scarf', neckColor: '#c2417a', prop: 'cup', arms: 'hold', accent: '#c2417a' } },
    { id: M, traits: ['observer', 'dreamer'], art: { body: 'drop', color: '#6b4bd6', eyes: 'sleepy', mouth: 'smirk', head: 'tophat', headColor: '#2b2140', back: 'cape', backColor: '#2b2140', prop: 'cards', arms: 'hold', accent: '#ffd34d' } },
    { id: X, traits: ['spark', 'maverick'], art: { body: 'gumdrop', color: '#ffc93d', eyes: 'spiral', mouth: 'tongue', head: 'party', headColor: '#ff5c8a', prop: 'dice', arms: 'wave', pattern: 'spots', accent: '#ff5c8a' } },
    { id: C, traits: ['bold', 'strategist'], art: { body: 'tall', color: '#d6336c', eyes: 'sharp', mouth: 'smirk', brows: 'raised', face: 'shades', head: 'crown', headColor: '#ffd34d', neck: 'medal', prop: 'flag', arms: 'hips', accent: '#ffd34d' } },
    { id: H, traits: ['bold', 'heart'], art: { body: 'egg', color: '#5cc8ff', eyes: 'big', mouth: 'o', brows: 'raised', neck: 'heartpin', prop: 'letter', arms: 'hold', accent: '#ff5c8a' } },
  ],
  questions: [
    { id: 'q1', icon: 'users', c: { a: W, b: M, c: X, d: H } },
    { id: 'q2', icon: 'shirt', c: { a: H, b: C, c: W, d: X } },
    { id: 'q3', icon: 'calendar', c: { a: M, b: X, c: C, d: W } },
    { id: 'q4', icon: 'party-popper', c: { a: C, b: H, c: M, d: X } },
    { id: 'q5', icon: 'message-circle-heart', c: { a: X, b: W, c: H, d: C } },
    { id: 'q6', icon: 'user-round', c: { a: M, b: C, c: W, d: H } },
    { id: 'q7', icon: 'map', c: { a: W, b: X, c: M, d: C } },
    { id: 'q8', icon: 'sparkles', c: { a: H, b: M, c: X, d: W } },
    { id: 'q9', icon: 'puzzle', c: { a: C, b: W, c: H, d: M } },
    { id: 'q10', icon: 'cake-slice', c: { a: X, b: H, c: C, d: M } },
    { id: 'q11', icon: 'palette', c: { a: M, b: X, c: W, d: H } },
    { id: 'q12', icon: 'heart', c: { a: C, b: M, c: H, d: X } },
  ],
};
