// BRAIN · What kind of genius are you? — 12 problem-solving scenes, 5 thinking styles.
// Measures thinking *style*, not ability. Every style is offered 9-10 times in 4 positions.
export default {
  id: 'genius', cat: 'brain', kind: 'type', play: 'scene', minutes: 4,
  related: ['brain', 'startup', 'novel', 'observe'],
  cover: { body: 'bell', color: '#5b6cff', eyes: 'big', mouth: 'grin', head: 'wizard', headColor: '#28307a', prop: 'wand', arms: 'up', accent: '#ffd34d' },
  results: [
    { id: 'reverse', traits: ['maverick', 'dreamer'], art: { body: 'pear', color: '#7c5cff', pattern: 'half', eyes: 'glint', mouth: 'smirk', brows: 'raised', head: 'tophat', headColor: '#28307a', prop: 'mirror', arms: 'point', accent: '#ffd34d' } },
    { id: 'hacker', traits: ['strategist', 'maverick'], art: { body: 'cube', color: '#2f9bff', face: 'shades', eyes: 'dot', mouth: 'grin', head: 'headphones', headColor: '#1b1f55', prop: 'key', arms: 'hold', accent: '#ffd34d', blush: false } },
    { id: 'detective', traits: ['observer', 'guardian'], art: { body: 'egg', color: '#4a5bd6', eyes: 'focus', mouth: 'flat', face: 'monocle', head: 'detective', headColor: '#6b4a2b', prop: 'flashlight', arms: 'hold', neck: 'scarf', neckColor: '#a9b5ff', accent: '#ffd34d' } },
    { id: 'experimenter', traits: ['bold', 'spark'], art: { body: 'mochi', color: '#16b8d6', pattern: 'spots', eyes: 'spiral', mouth: 'o', face: 'glasses', head: 'antenna', prop: 'dice', arms: 'up', accent: '#ff5c8a' } },
    { id: 'inventor', traits: ['dreamer', 'spark'], art: { body: 'gumdrop', color: '#5b6cff', eyes: 'star', mouth: 'grin', head: 'pencil', prop: 'bulb', arms: 'hold', back: 'backpack', backColor: '#28307a', accent: '#ffd34d' } },
  ],
  questions: [
    { id: 'q1', icon: 'users', c: { a: 'reverse', b: 'hacker', c: 'detective', d: 'inventor' } },
    { id: 'q2', icon: 'settings', c: { a: 'inventor', b: 'experimenter', c: 'reverse', d: 'detective' } },
    { id: 'q3', icon: 'calendar', c: { a: 'hacker', b: 'detective', c: 'experimenter', d: 'reverse' } },
    { id: 'q4', icon: 'smartphone', c: { a: 'experimenter', b: 'inventor', c: 'hacker', d: 'detective' } },
    { id: 'q5', icon: 'dice-5', c: { a: 'detective', b: 'reverse', c: 'inventor', d: 'experimenter' } },
    { id: 'q6', icon: 'clock', c: { a: 'hacker', b: 'experimenter', c: 'reverse', d: 'inventor' } },
    { id: 'q7', icon: 'lightbulb', c: { a: 'reverse', b: 'detective', c: 'hacker', d: 'experimenter' } },
    { id: 'q8', icon: 'gift', c: { a: 'inventor', b: 'hacker', c: 'detective', d: 'reverse' } },
    { id: 'q9', icon: 'book-open', c: { a: 'experimenter', b: 'reverse', c: 'inventor', d: 'hacker' } },
    { id: 'q10', icon: 'message-circle', c: { a: 'detective', b: 'inventor', c: 'experimenter', d: 'hacker' } },
    { id: 'q11', icon: 'lock', c: { a: 'hacker', b: 'detective', c: 'reverse', d: 'inventor' } },
    { id: 'q12', icon: 'zap', c: { a: 'experimenter', b: 'hacker', c: 'inventor', d: 'detective' } },
  ],
};
