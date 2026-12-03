// SHADOW · What dark side is hiding in you? — scenario cards, 12 questions, 5 types.
export default {
  id: 'shadow', cat: 'shadow', kind: 'type', play: 'scene', minutes: 4, featured: 2, hero: true,
  related: ['fear', 'moral', 'love', 'impression'],
  cover: { body: 'ghost', color: '#7a5cff', eyes: 'glint', mouth: 'smirk', head: 'hood', headColor: '#2a2147', prop: 'mask', arms: 'wave', back: 'batwings', backColor: '#2b2140', accent: '#c7b6ff' },
  results: [
    { id: 'judge', traits: ['observer', 'guardian'], art: { body: 'tall', color: '#6b5bd6', eyes: 'side', mouth: 'flat', brows: 'raised', face: 'monocle', prop: 'scroll', arms: 'hold', back: 'cape', backColor: '#2b2140', accent: '#c7b6ff' } },
    { id: 'rival', traits: ['bold', 'strategist'], art: { body: 'flame', color: '#ff5e7e', eyes: 'glint', mouth: 'fang', brows: 'raised', arms: 'wave', prop: 'trophy', back: 'aura', accent: '#ffd34d' } },
    { id: 'ledger', traits: ['observer', 'strategist'], art: { body: 'egg', color: '#36b39a', face: 'square', eyes: 'dot', mouth: 'smirk', arms: 'hold', prop: 'ledger', neck: 'bowtie', accent: '#2b2140' } },
    { id: 'wall', traits: ['guardian', 'maverick'], art: { body: 'cube', color: '#7b8db0', pattern: 'checks', eyes: 'line', mouth: 'flat', arms: 'cross', head: 'beanie', headColor: '#3a3f5c', accent: '#3a3f5c', blush: false } },
    { id: 'control', traits: ['strategist', 'guardian'], art: { body: 'bean', color: '#9b6bff', eyes: 'focus', mouth: 'smile', brows: 'flat', face: 'glasses', arms: 'hold', prop: 'clipboard', head: 'headphones', headColor: '#2b2140', accent: '#ffd34d' } },
  ],
  questions: [
    { id: 'q1', icon: 'party-popper', c: { a: 'rival', b: 'ledger', c: 'judge', d: 'control' } },
    { id: 'q2', icon: 'message-circle', c: { a: 'wall', b: 'judge', c: 'ledger', d: 'control' } },
    { id: 'q3', icon: 'wallet', c: { a: 'ledger', b: 'wall', c: 'control', d: 'judge' } },
    { id: 'q4', icon: 'trophy', c: { a: 'judge', b: 'rival', c: 'wall', d: 'ledger' } },
    { id: 'q5', icon: 'calendar', c: { a: 'wall', b: 'control', c: 'ledger', d: 'rival' } },
    { id: 'q6', icon: 'eye', c: { a: 'control', b: 'wall', c: 'rival', d: 'judge' } },
    { id: 'q7', icon: 'mail', c: { a: 'judge', b: 'ledger', c: 'control', d: 'wall' } },
    { id: 'q8', icon: 'megaphone', c: { a: 'rival', b: 'judge', c: 'control', d: 'ledger' } },
    { id: 'q9', icon: 'moon-star', c: { a: 'ledger', b: 'rival', c: 'wall', d: 'control' } },
    { id: 'q10', icon: 'users', c: { a: 'wall', b: 'judge', c: 'rival', d: 'control' } },
    { id: 'q11', icon: 'gift', c: { a: 'rival', b: 'ledger', c: 'judge', d: 'wall' } },
    { id: 'q12', icon: 'door-open', c: { a: 'control', b: 'ledger', c: 'wall', d: 'judge' } },
  ],
};
