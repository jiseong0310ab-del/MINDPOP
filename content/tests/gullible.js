// BRAIN · How easily are you fooled? — 12 real-world trick cards in four areas:
// misleading numbers, ad tricks, false causation and logical fallacies.
// Correct options are spread 3/3/3/3 across A-D. Card text lives in the locale files.
export default {
  id: 'gullible', cat: 'brain', kind: 'quiz', play: 'detect', minutes: 4,
  related: ['brain', 'observe', 'genius', 'impression'],
  cover: { body: 'drop', color: '#5b6cff', eyes: 'spiral', mouth: 'wobble', prop: 'cards', arms: 'hold', head: 'party', accent: '#ffd34d' },
  areas: ['stats', 'ads', 'cause', 'fallacy'],
  results: [
    { id: 'trusting', min: 0, traits: ['heart', 'dreamer'], art: { body: 'cloud', color: '#a9b5ff', eyes: 'big', mouth: 'grin', head: 'bow', headColor: '#ff5c8a', prop: 'balloon', arms: 'wave', accent: '#ff5c8a' } },
    { id: 'stroller', min: 4, traits: ['dreamer', 'observer'], art: { body: 'egg', color: '#7d8cff', eyes: 'side', mouth: 'wobble', brows: 'worried', head: 'beanie', headColor: '#28307a', prop: 'umbrella', arms: 'hold', accent: '#ffd34d' } },
    { id: 'apprentice', min: 7, traits: ['observer', 'guardian'], art: { body: 'bean', color: '#5b6cff', face: 'glasses', eyes: 'dot', mouth: 'smile', head: 'cap', headColor: '#28307a', prop: 'clipboard', arms: 'hold', accent: '#ffd34d' } },
    { id: 'spotter', min: 9, traits: ['observer', 'strategist'], art: { body: 'tall', color: '#3a43b8', eyes: 'sharp', mouth: 'smirk', brows: 'raised', face: 'monocle', head: 'beret', headColor: '#1b1f55', prop: 'scroll', arms: 'hold', accent: '#ffd34d' } },
    { id: 'decoder', min: 11, traits: ['strategist', 'maverick'], art: { body: 'cube', color: '#28307a', face: 'shades', eyes: 'line', mouth: 'smirk', head: 'hood', headColor: '#1b1f55', prop: 'key', arms: 'hold', back: 'cape', backColor: '#5b6cff', accent: '#ffd34d', blush: false } },
  ],
  questions: [
    { id: 'q1', area: 'stats', vis: { type: 'chart', bars: [98, 99, 101, 102], min: 97, ticks: [97, 102] }, ch: 4, correct: 'a' },
    { id: 'q2', area: 'ads', vis: { type: 'ad' }, ch: 4, correct: 'c' },
    { id: 'q3', area: 'cause', vis: { type: 'news' }, ch: 4, correct: 'b' },
    { id: 'q4', area: 'fallacy', vis: { type: 'post', icon: 'user-round' }, ch: 4, correct: 'd' },
    { id: 'q5', area: 'stats', vis: { type: 'ad' }, ch: 4, correct: 'b' },
    { id: 'q6', area: 'ads', vis: { type: 'msg' }, ch: 4, correct: 'a' },
    { id: 'q7', area: 'cause', vis: { type: 'news' }, ch: 4, correct: 'd' },
    { id: 'q8', area: 'fallacy', vis: { type: 'post', icon: 'megaphone' }, ch: 4, correct: 'c' },
    { id: 'q9', area: 'stats', vis: { type: 'chart', bars: [2, 3], min: 0, ticks: [0, 3] }, ch: 4, correct: 'c' },
    { id: 'q10', area: 'ads', vis: { type: 'ad' }, ch: 4, correct: 'd' },
    { id: 'q11', area: 'cause', vis: { type: 'chart', bars: [9, 8, 7, 6, 5], min: 0, ticks: [0, 9] }, ch: 4, correct: 'a' },
    { id: 'q12', area: 'fallacy', vis: { type: 'post', icon: 'user-round' }, ch: 4, correct: 'b' },
  ],
};
