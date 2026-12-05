import ko from './ko.js';
import en from './en.js';
import ja from './ja.js';
import hans from './zh-hans.js';
import hant from './zh-hant.js';

const editions = {ko,en,ja,'zh-hans':hans,'zh-hant':hant};
const fields = new Set(['s','ctx','text','prompt','study','a','b','c','d','exp']);
export function applyEditorial(locales) {
  for (const [lang, {ui, tests}] of Object.entries(locales)) {
    const edition = editions[lang];
    if (!edition || Object.keys(edition.tests).length !== Object.keys(tests).length) throw Error('Incomplete editorial review: '+lang);
    ui.editorial = {...edition.ui};
    for (const [id,t] of Object.entries(tests)) {
      const e=edition.tests[id];
      if (!e?.siteHook || !e.review) throw Error('Missing editorial text: '+lang+'/'+id);
      t.siteHook=e.siteHook;
      t.editorialReview=e.review;
    }
    for (const [ref,copy] of Object.entries(edition.questions)) {
      const [id,q]=ref.split('.');
      const current=tests[id]?.q?.[q];
      if (!current || !Object.entries(copy).every(([key,v])=>fields.has(key)&&typeof v==='string'&&v.trim())) throw Error('Invalid editorial question edit: '+lang+'/'+ref);
      Object.assign(current,copy);
    }
  }
}
