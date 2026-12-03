// BRAIN · Reasoning challenge — 12 puzzles in four areas (pattern, logic, probability,
// conditional). Raw correct count → tier character. Not an IQ test; no norms, no percentiles.
// Correct option positions are spread 3/3/3/3 across A-D.
export default {
  id: 'brain', cat: 'brain', kind: 'quiz', play: 'puzzle', minutes: 5, featured: 1,
  related: ['gullible', 'observe', 'genius', 'startup'],
  cover: { body: 'mochi', color: '#5b6cff', eyes: 'focus', mouth: 'smile', face: 'glasses', head: 'antenna', prop: 'puzzle', arms: 'hold', accent: '#ffd34d' },
  areas: ['pattern', 'logic', 'probability', 'conditional'],
  results: [
    { id: 'gut', min: 0, traits: ['dreamer', 'spark'], art: { body: 'cloud', color: '#8fa2ff', eyes: 'sleepy', mouth: 'tiny', head: 'beanie', headColor: '#3a43b8', prop: 'compass', arms: 'wave', accent: '#ffd34d' } },
    { id: 'clue', min: 4, traits: ['observer', 'spark'], art: { body: 'egg', color: '#4fb6ff', eyes: 'big', mouth: 'o', head: 'detective', headColor: '#6b4a2b', prop: 'magnifier', arms: 'point', accent: '#ffd34d' } },
    { id: 'pattern', min: 7, traits: ['observer', 'strategist'], art: { body: 'bean', color: '#5b6cff', pattern: 'stripes', eyes: 'glint', mouth: 'grin', head: 'cap', headColor: '#28307a', prop: 'binoculars', arms: 'hold', accent: '#a9b5ff' } },
    { id: 'architect', min: 9, traits: ['strategist', 'guardian'], art: { body: 'cube', color: '#3a43b8', eyes: 'focus', mouth: 'smirk', face: 'square', head: 'gradcap', headColor: '#1b1f55', prop: 'chart', arms: 'hold', accent: '#ffd34d', blush: false } },
    { id: 'master', min: 11, traits: ['strategist', 'maverick'], art: { body: 'tall', color: '#6f5bff', eyes: 'sharp', mouth: 'smirk', brows: 'raised', head: 'tiltcrown', prop: 'chess', arms: 'hold', back: 'cape', backColor: '#28307a', accent: '#ffd34d' } },
  ],
  questions: [
    { id: 'q1', area: 'pattern', vis: { type: 'seq', items: ['2', '6', '12', '20', '30', '?'] }, opts: { a: '40', b: '36', c: '42', d: '44' }, correct: 'c' },
    { id: 'q2', area: 'logic', ch: 4, correct: 'a' },
    { id: 'q3', area: 'probability', vis: { type: 'boxes', items: ['?', '?'] }, opts: { a: '1/2', b: '1/4', c: '2/3', d: '1/3' }, correct: 'd' },
    { id: 'q4', area: 'conditional', vis: { type: 'boxes', items: ['A', 'K', '4', '7'] }, ch: 4, correct: 'b' },
    {
      id: 'q5', area: 'pattern',
      vis: { type: 'grid', cols: 3, cells: ['circle:a:1', 'square:b:2', 'triangle:c:3', 'square:c:2', 'triangle:a:3', 'circle:b:1', 'triangle:b:3', 'circle:c:1', '?'] },
      opts: { a: { cell: 'square:b:2' }, b: { cell: 'circle:a:2' }, c: { cell: 'square:a:3' }, d: { cell: 'square:a:2' } }, correct: 'd',
    },
    { id: 'q6', area: 'logic', ch: 4, correct: 'a' },
    { id: 'q7', area: 'probability', opts: { a: '9/25', b: '3/10', c: '2/5', d: '1/2' }, correct: 'b' },
    { id: 'q8', area: 'conditional', ch: 4, correct: 'c' },
    {
      id: 'q9', area: 'pattern',
      vis: { type: 'row', cells: ['triangle:a:1:0', 'triangle:b:2:90', 'triangle:a:3:180', '?'] },
      opts: { a: { cell: 'triangle:b:4:270' }, b: { cell: 'triangle:a:4:270' }, c: { cell: 'triangle:b:4:90' }, d: { cell: 'triangle:b:3:270' } }, correct: 'a',
    },
    { id: 'q10', area: 'logic', ch: 4, correct: 'b' },
    { id: 'q11', area: 'probability', ch: 4, correct: 'c' },
    { id: 'q12', area: 'conditional', ch: 4, correct: 'd' },
  ],
};
