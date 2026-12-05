// Site-wide constants shared by the browser app and the static build.
export const SITE = {
  name: 'MindPop',
  // Placeholder production origin. Change before deployment (used for canonical/OG/sitemap).
  url: 'https://mindpop.pages.dev',
  slogan: 'Meet your other self.',
};

export const LANGS = [
  { code: 'ko', hreflang: 'ko', name: '한국어', og: 'ko_KR' },
  { code: 'en', hreflang: 'en', name: 'English', og: 'en_US' },
  { code: 'ja', hreflang: 'ja', name: '日本語', og: 'ja_JP' },
  { code: 'zh-hans', hreflang: 'zh-Hans', name: '简体中文', og: 'zh_CN' },
  { code: 'zh-hant', hreflang: 'zh-Hant', name: '繁體中文', og: 'zh_TW' },
];
export const LANG_CODES = LANGS.map(l => l.code);
// BCP 47 tag for Intl formatting (zh-hans → zh-Hans).
export const langTag = code => (LANGS.find(l => l.code === code) || LANGS[0]).hreflang;
export const DEFAULT_LANG = 'en';

/** Pick a supported language from navigator.languages-like input. */
export function matchLang(list = []) {
  for (const raw of list) {
    const l = String(raw || '').toLowerCase();
    if (l.startsWith('ko')) return 'ko';
    if (l.startsWith('ja')) return 'ja';
    if (l.startsWith('zh')) return /hant|tw|hk|mo/.test(l) ? 'zh-hant' : 'zh-hans';
    if (l.startsWith('en')) return 'en';
  }
  return DEFAULT_LANG;
}

// Category palette. c1 = main, c2 = light, bg = page tint, ink = text on bg, deep = dark accent.
export const CATS = {
  brain: { icon: 'brain', c1: '#5b6cff', c2: '#a9b5ff', bg: '#eef0ff', ink: '#28307a', deep: '#3a43b8' },
  shadow: { icon: 'moon-star', c1: '#8a6bff', c2: '#c7b6ff', bg: '#1c1730', ink: '#f1ecff', deep: '#120e22', dark: true },
  love: { icon: 'heart', c1: '#ff5c8a', c2: '#ffb0c6', bg: '#fff0f4', ink: '#8c1f47', deep: '#c02f5d' },
  ambition: { icon: 'rocket', c1: '#12b886', c2: '#8ce6c6', bg: '#eafaf3', ink: '#0b5a42', deep: '#07734f' },
  identity: { icon: 'drama', c1: '#ff9330', c2: '#ffc98f', bg: '#fff4e8', ink: '#874309', deep: '#a65305' },
};
export const CAT_ORDER = ['brain', 'shadow', 'love', 'ambition', 'identity'];

// The one visible taxonomy. Categories above only drive colours, art and page tone;
// every label, filter, section and SEO keyword uses these topics. Order is editorial.
export const TOPICS = {
  personality: ['shadow', 'fear', 'novel'],
  love: ['love', 'loop'],
  relations: ['impression', 'charm'],
  values: ['motive', 'moral', 'startup', 'restart'],
  thinking: ['genius', 'brain', 'observe', 'gullible'],
};
export const TOPIC_ORDER = Object.keys(TOPICS);
// Colour family used for a topic's chip and filter.
export const TOPIC_CAT = { personality: 'shadow', love: 'love', relations: 'identity', values: 'ambition', thinking: 'brain' };
export const TOPIC_ICON = { personality: 'moon-star', love: 'heart', relations: 'drama', values: 'rocket', thinking: 'brain' };
export const topicOf = id => TOPIC_ORDER.find(k => TOPICS[k].includes(id)) || 'personality';
// Page order of the user manual (나 사용설명서): personality and love first, challenges last.
export const MANUAL_ORDER = ['shadow', 'love', 'charm', 'impression', 'fear', 'loop', 'motive', 'moral', 'novel', 'genius', 'startup', 'restart', 'brain', 'observe', 'gullible'];
// Old ?cat= links keep working by landing on the closest topic.
export const CAT_TO_TOPIC = { brain: 'thinking', shadow: 'personality', love: 'love', ambition: 'values', identity: 'personality' };

// Eight rule-based traits used to compose collection profiles (no AI, no network).
export const TRAITS = ['strategist', 'observer', 'spark', 'heart', 'bold', 'guardian', 'dreamer', 'maverick'];
