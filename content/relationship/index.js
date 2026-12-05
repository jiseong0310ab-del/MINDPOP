import ko from './ko.js';
import en from './en.js';
import ja from './ja.js';
import simplified from './zh-hans.js';
import traditional from './zh-hant.js';

const locales = {ko, en, ja, 'zh-hans': simplified, 'zh-hant': traditional};
const colors = ['#e56a82', '#7559bd', '#c97750', '#368c90', '#af568b', '#547abe', '#548459', '#c37358'];

export function addRelationshipEdition(test, translations) {
  const questions = Array.from({length: 15}, (_, i) => ({
    id: 'profile' + (i + 1), axis: i % 3, sides: i % 2 ? { a: 1, b: 0 } : { a: 0, b: 1 }
  }));
  const results = colors.map((color, i) => {
    const source = test.results[i % test.results.length];
    const art = { ...source.art, color };
    art.image = `/art/love/pair-${i + 1}.webp`;
    return { id: 'pair-' + (i + 1), art, traits: [i < 4 ? 'spark' : 'heart', i % 2 ? 'observer' : 'bold'] };
  });
  test.relationship = { base: questions.slice(0, 12), extra: questions.slice(12), results };
  for (const [lang, data] of Object.entries(locales)) {
    const T = translations[lang].tests.love;
    T.axes = data.axes;
    questions.forEach((q, i) => {
      const [prompt, ...choices] = data.scenes[i];
      // Keep the full scene for result evidence; show the final question separately during play.
      const parts = prompt.match(/^(.+[.!?。！？])\s*([^.!?。！？]+[?？])$/u);
      T.q[q.id] = { prompt: parts?.[2] || prompt, ctx: parts?.[1] || '', s: prompt, a: choices[q.sides.a], b: choices[q.sides.b] };
      const meta = data.sceneMeta?.[q.id];
      if (meta) for (const key of ['from', 'msg', 'mine', 'lead']) if (typeof meta[key] === 'string') T.q[q.id][key] = meta[key];
    });
    results.forEach((r, i) => {
      const type = data.types[i];
      T.r[r.id] = { name: type.name, line: type.line, summary: type.summary,
        strengths: type.strengths, snags: type.snags, tip: type.tip,
        axes: data.axes.map((axis, j) => axis[(i >> (2 - j)) & 1]).join(' · ') };
    });
  }
}
