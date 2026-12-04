// IMPRESSION · How different is your first impression from the real you?
// Odd questions are first meetings (how you come across), even questions are later
// (who you turn out to be). 12 scenes, 5 types, shared 5-type matrix.
const C = 'cold', L = 'loner', W = 'wall', D = 'detail', K = 'clumsy';
export default {
  id: 'impression', cat: 'identity', kind: 'type', play: 'scene', minutes: 4,
  related: ['charm', 'novel', 'shadow', 'observe'],
  cover: { body: 'mochi', color: '#ff9330', eyes: 'side', mouth: 'flat', brows: 'raised', face: 'mask', prop: 'mirror', arms: 'hold', accent: '#874309' },
  results: [
    { id: C, traits: ['spark', 'maverick'], art: { body: 'cube', color: '#60a5fa', eyes: 'line', mouth: 'tongue', brows: 'flat', prop: 'balloon', arms: 'one', head: 'beanie', headColor: '#1e3a8a', accent: '#ff9330' } },
    { id: L, traits: ['dreamer', 'spark'], art: { body: 'bean', color: '#fb923c', eyes: 'happy', mouth: 'grin', head: 'party', headColor: '#ff5c8a', prop: 'book', arms: 'hold', accent: '#874309' } },
    { id: W, traits: ['guardian', 'heart'], art: { body: 'bell', color: '#f472b6', eyes: 'happy', mouth: 'smile', brows: 'soft', prop: 'shield', arms: 'hold', neck: 'bowtie', neckColor: '#874309', accent: '#ffd34d' } },
    { id: D, traits: ['observer', 'heart'], art: { body: 'pear', color: '#f59e0b', eyes: 'sleepy', mouth: 'tiny', prop: 'magnifier', arms: 'hold', head: 'detective', headColor: '#874309', accent: '#2b2140' } },
    { id: K, traits: ['bold', 'dreamer'], art: { body: 'tall', color: '#ea580c', eyes: 'spiral', mouth: 'wobble', neck: 'tie', neckColor: '#1f2937', face: 'shades', prop: 'map', arms: 'shrug', accent: '#ffd34d' } },
  ],
  questions: [
    { id: 'q1', icon: 'briefcase', c: { a: C, b: L, c: W, d: K } },
    { id: 'q2', icon: 'pizza', c: { a: K, b: D, c: C, d: W } },
    { id: 'q3', icon: 'party-popper', c: { a: L, b: W, c: D, d: C } },
    { id: 'q4', icon: 'bed-double', c: { a: D, b: K, c: L, d: W } },
    { id: 'q5', icon: 'message-circle', c: { a: W, b: C, c: K, d: D } },
    { id: 'q6', icon: 'users', c: { a: L, b: D, c: C, d: K } },
    { id: 'q7', icon: 'coffee', c: { a: C, b: W, c: L, d: D } },
    { id: 'q8', icon: 'heart', c: { a: K, b: L, c: W, d: C } },
    { id: 'q9', icon: 'eye', c: { a: D, b: C, c: K, d: L } },
    { id: 'q10', icon: 'hand-heart', c: { a: W, b: K, c: D, d: L } },
    { id: 'q11', icon: 'mic', c: { a: L, b: W, c: C, d: K } },
    { id: 'q12', icon: 'cake-slice', c: { a: D, b: L, c: K, d: W } },
  ],
};
