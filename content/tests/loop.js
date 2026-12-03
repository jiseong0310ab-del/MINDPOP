// LOOP · What mistake do you keep repeating in love? — a 12-message chat with a partner
// across 14 months (sys line marks each time skip), 5 types (shared 5-type matrix).
const C = 'closer', H = 'hider', P = 'pleaser', R = 'rusher', T = 'tester';
export default {
  id: 'loop', cat: 'love', kind: 'type', play: 'chat', minutes: 4,
  related: ['love', 'charm', 'fear', 'shadow'],
  cover: { body: 'drop', color: '#ff6f91', eyes: 'spiral', brows: 'worried', mouth: 'wobble', head: 'bow', headColor: '#c2417a', prop: 'rose', arms: 'hold', accent: '#ffd34d' },
  results: [
    { id: C, traits: ['guardian', 'strategist'], art: { body: 'tall', color: '#7a68c9', eyes: 'line', mouth: 'flat', brows: 'flat', neck: 'tie', neckColor: '#2b2140', prop: 'hourglass', arms: 'hold', accent: '#ffd34d' } },
    { id: H, traits: ['heart', 'observer'], art: { body: 'mochi', color: '#ffb4c8', eyes: 'happy', mouth: 'smile', brows: 'worried', prop: 'umbrella', arms: 'hold', accent: '#6b4bd6' } },
    { id: P, traits: ['heart', 'guardian'], art: { body: 'cloud', color: '#ffd27a', eyes: 'happy', mouth: 'grin', brows: 'soft', ears: 'floppy', prop: 'gift', arms: 'hold', accent: '#ff5c8a' } },
    { id: R, traits: ['bold', 'dreamer'], art: { body: 'gumdrop', color: '#ff4d6d', eyes: 'heart', mouth: 'o', back: 'aura', prop: 'rocket', arms: 'up', accent: '#ffd34d' } },
    { id: T, traits: ['observer', 'maverick'], art: { body: 'egg', color: '#b07cff', eyes: 'side', mouth: 'smirk', brows: 'raised', head: 'cap', headColor: '#6b4bd6', prop: 'magnifier', arms: 'hold', accent: '#ffd34d' } },
  ],
  questions: [
    { id: 'q1', c: { a: C, b: H, c: P, d: T } },
    { id: 'q2', c: { a: T, b: R, c: C, d: P } },
    { id: 'q3', c: { a: H, b: P, c: R, d: C } },
    { id: 'q4', c: { a: R, b: T, c: H, d: P } },
    { id: 'q5', c: { a: P, b: C, c: T, d: R } },
    { id: 'q6', c: { a: H, b: R, c: C, d: T } },
    { id: 'q7', c: { a: C, b: P, c: H, d: R } },
    { id: 'q8', c: { a: T, b: H, c: P, d: C } },
    { id: 'q9', c: { a: R, b: C, c: T, d: H } },
    { id: 'q10', c: { a: P, b: T, c: R, d: H } },
    { id: 'q11', c: { a: H, b: P, c: C, d: T } },
    { id: 'q12', c: { a: R, b: H, c: T, d: P } },
  ],
};
