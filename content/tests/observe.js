// BRAIN · Observation & visual memory game — 6 scenes, 12 questions in four areas
// (position, detail, order, change). A question with `mem` shows a study board first
// (skippable with "Ready"); `cmp` shows an "after" board to compare against.
// Correct options are spread 3/3/3/3 across A-D.
const C = { red: '#ff4d4f', blue: '#3b82f6', green: '#12b886', yellow: '#f5b700', purple: '#8b5cf6', orange: '#ff9330', pink: '#ff5c8a', black: '#2b2140' };
const it = (i, c, at) => (at == null ? { i, c: C[c] } : { i, c: C[c], at });
const col = name => ({ color: name, hex: C[name] });

const S3 = [it('headphones', 'purple', 1), it('pizza', 'orange', 4), it('anchor', 'blue', 6), it('flower-2', 'pink', 11), it('watch', 'black', 13), it('rocket', 'red', 15)];
const S6 = [it('glasses', 'black', 0), it('backpack', 'green', 2), it('sun', 'yellow', 3), it('gamepad-2', 'purple', 4), it('cake-slice', 'pink', 6), it('leaf', 'green', 7)];

export default {
  id: 'observe', cat: 'brain', kind: 'quiz', play: 'memory', minutes: 4,
  related: ['brain', 'gullible', 'genius', 'impression'],
  cover: { body: 'bell', color: '#4fb6ff', eyes: 'focus', mouth: 'o', head: 'beanie', headColor: '#28307a', prop: 'binoculars', arms: 'hold', accent: '#ffd34d' },
  areas: ['space', 'detail', 'order', 'change'],
  results: [
    { id: 'dreamy', min: 0, traits: ['dreamer', 'heart'], art: { body: 'cloud', color: '#b3bcff', eyes: 'sleepy', mouth: 'tiny', head: 'cloudhat', prop: 'feather', arms: 'wave', accent: '#ffd34d' } },
    { id: 'snapshot', min: 4, traits: ['spark', 'dreamer'], art: { body: 'bean', color: '#7d8cff', eyes: 'wink', mouth: 'grin', head: 'cap', headColor: '#ff5c8a', prop: 'phone', arms: 'hold', accent: '#ffd34d' } },
    { id: 'scanner', min: 7, traits: ['observer', 'spark'], art: { body: 'egg', color: '#4fb6ff', face: 'glasses', eyes: 'focus', mouth: 'smile', head: 'headphones', headColor: '#28307a', prop: 'map', arms: 'hold', accent: '#ffd34d' } },
    { id: 'hawk', min: 9, traits: ['observer', 'bold'], art: { body: 'tall', color: '#3a43b8', eyes: 'sharp', mouth: 'flat', brows: 'angry', head: 'bandana', headColor: '#ffd34d', prop: 'binoculars', arms: 'hold', back: 'wings', accent: '#ffd34d' } },
    { id: 'camera', min: 11, traits: ['observer', 'guardian'], art: { body: 'cube', color: '#28307a', face: 'monocle', eyes: 'glint', mouth: 'smirk', head: 'tophat', headColor: '#1b1f55', prop: 'camera', arms: 'hold', accent: '#ffd34d', blush: false } },
  ],
  questions: [
    // scene 1 — 3x3 board
    { id: 'q1', area: 'space', mem: { cols: 3, size: 9, sec: 5, items: [it('key', 'blue', 0), it('umbrella', 'pink', 2), it('coffee', 'orange', 4), it('cat', 'green', 6), it('camera', 'purple', 8)] },
      opts: { a: it('key', 'blue'), b: it('cat', 'green'), c: it('coffee', 'orange'), d: it('camera', 'purple') }, correct: 'c' },
    { id: 'q2', area: 'detail', opts: { a: col('purple'), b: col('pink'), c: col('red'), d: col('orange') }, correct: 'b' },
    // scene 2 — sequence
    { id: 'q3', area: 'order', mem: { sec: 5, seq: [it('apple', 'red'), it('bell', 'yellow'), it('fish', 'blue'), it('gift', 'pink'), it('star', 'purple')] },
      opts: { a: it('bell', 'yellow'), b: it('gift', 'pink'), c: it('apple', 'red'), d: it('fish', 'blue') }, correct: 'd' },
    { id: 'q4', area: 'order', opts: { a: it('leaf', 'green'), b: it('apple', 'red'), c: it('star', 'purple'), d: it('gift', 'pink') }, correct: 'a' },
    // scene 3 — 4x4 board, then two "after" boards
    { id: 'q5', area: 'change', mem: { cols: 4, size: 16, sec: 6, items: S3 },
      cmp: { cols: 4, size: 16, items: S3.map(x => (x.i === 'anchor' ? { ...x, at: 9 } : x)) },
      opts: { a: it('pizza', 'orange'), b: it('watch', 'black'), c: it('anchor', 'blue'), d: it('rocket', 'red') }, correct: 'c' },
    { id: 'q6', area: 'change', cmp: { cols: 4, size: 16, items: [...S3, it('bird', 'green', 2)] },
      opts: { a: it('flower-2', 'pink'), b: it('bird', 'green'), c: it('headphones', 'purple'), d: it('pizza', 'orange') }, correct: 'b' },
    // scene 4 — 3x3 board
    { id: 'q7', area: 'detail', mem: { cols: 3, size: 9, sec: 6, items: [it('apple', 'red', 0), it('scissors', 'blue', 1), it('cherry', 'red', 3), it('lamp', 'orange', 4), it('rabbit', 'pink', 5), it('banana', 'yellow', 6), it('pencil', 'green', 8)] },
      opts: { a: '2', b: '4', c: '5', d: '3' }, correct: 'd' },
    { id: 'q8', area: 'space', opts: { a: it('lamp', 'orange'), b: it('scissors', 'blue'), c: it('pencil', 'green'), d: it('cherry', 'red') }, correct: 'a' },
    // scene 5 — sequence of six
    { id: 'q9', area: 'detail', mem: { sec: 6, seq: [it('car', 'green'), it('gem', 'purple'), it('turtle', 'yellow'), it('ticket', 'pink'), it('shirt', 'blue'), it('moon-star', 'orange')] },
      opts: { a: col('blue'), b: col('green'), c: col('purple'), d: col('pink') }, correct: 'c' },
    { id: 'q10', area: 'order', opts: { a: it('shirt', 'blue'), b: it('moon-star', 'orange'), c: it('ticket', 'pink'), d: it('car', 'green') }, correct: 'b' },
    // scene 6 — 3x3 board, one item vanishes
    { id: 'q11', area: 'change', mem: { cols: 3, size: 9, sec: 5, items: S6 }, cmp: { cols: 3, size: 9, items: S6.filter(x => x.i !== 'sun') },
      opts: { a: it('backpack', 'green'), b: it('glasses', 'black'), c: it('leaf', 'green'), d: it('sun', 'yellow') }, correct: 'd' },
    { id: 'q12', area: 'space', opts: { a: it('cake-slice', 'pink'), b: it('leaf', 'green'), c: it('glasses', 'black'), d: it('gamepad-2', 'purple') }, correct: 'a' },
  ],
};
