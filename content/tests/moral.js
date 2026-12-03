// MORAL · Where is your moral line? — 12 everyday dilemmas, 4 types.
// Mapping interleaves three 4x4 Latin squares, so every type is offered once per
// question and sits in each answer position exactly 3 times.
const P = 'principle', R = 'relation', O = 'outcome', M = 'middle';
export default {
  id: 'moral', cat: 'shadow', kind: 'type', play: 'scene', minutes: 4,
  related: ['shadow', 'fear', 'motive', 'impression'],
  cover: { body: 'drop', color: '#5b4bd6', eyes: 'side', mouth: 'flat', brows: 'raised', head: 'halo', back: 'batwings', backColor: '#2b2140', prop: 'compass', arms: 'hold', accent: '#ffd34d' },
  results: [
    { id: P, traits: ['guardian', 'bold'], art: { body: 'tall', color: '#4c5fd5', eyes: 'focus', mouth: 'flat', brows: 'flat', face: 'glasses', neck: 'tie', neckColor: '#2b2140', prop: 'shield', arms: 'hold', back: 'cape', backColor: '#2b2140', accent: '#ffd34d' } },
    { id: R, traits: ['heart', 'guardian'], art: { body: 'mochi', color: '#ff7aa2', eyes: 'happy', mouth: 'grin', brows: 'soft', neck: 'scarf', neckColor: '#ffd1de', prop: 'heart', arms: 'hug', ears: 'bear', accent: '#c2417a' } },
    { id: O, traits: ['strategist', 'observer'], art: { body: 'egg', color: '#2fb5a0', eyes: 'side', mouth: 'smirk', brows: 'raised', face: 'monocle', prop: 'chart', arms: 'hold', neck: 'bowtie', neckColor: '#2b2140', accent: '#ff9330' } },
    { id: M, traits: ['strategist', 'heart'], art: { body: 'pear', color: '#f2a03d', eyes: 'wink', mouth: 'smile', brows: 'soft', head: 'beret', headColor: '#6b4bd6', prop: 'key', arms: 'one', pattern: 'half', accent: '#6b4bd6' } },
  ],
  questions: [
    { id: 'q1', icon: 'file-text', c: { a: P, b: R, c: O, d: M } },
    { id: 'q2', icon: 'briefcase', c: { a: R, b: O, c: M, d: P } },
    { id: 'q3', icon: 'calendar', c: { a: O, b: M, c: R, d: P } },
    { id: 'q4', icon: 'coins', c: { a: R, b: M, c: P, d: O } },
    { id: 'q5', icon: 'eye', c: { a: M, b: P, c: O, d: R } },
    { id: 'q6', icon: 'headphones', c: { a: P, b: R, c: M, d: O } },
    { id: 'q7', icon: 'piggy-bank', c: { a: O, b: P, c: M, d: R } },
    { id: 'q8', icon: 'list-checks', c: { a: P, b: M, c: R, d: O } },
    { id: 'q9', icon: 'pencil', c: { a: M, b: O, c: P, d: R } },
    { id: 'q10', icon: 'door-open', c: { a: M, b: O, c: R, d: P } },
    { id: 'q11', icon: 'car', c: { a: O, b: R, c: P, d: M } },
    { id: 'q12', icon: 'trending-up', c: { a: R, b: P, c: O, d: M } },
  ],
};
