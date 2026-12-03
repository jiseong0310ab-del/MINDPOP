// Privacy-first event layer. No network requests are made unless an operator enables a
// provider in analytics.config below AND wires an adapter. Answers, result types of
// sensitive categories, names or emails are never part of an event.
export const ANALYTICS = {
  enabled: false,          // keep false until the operator approves a provider
  provider: 'none',        // e.g. 'cloudflare-web-analytics' (page views only) or a self-hosted endpoint
  endpoint: '',
};

export const EVENTS = ['test_start', 'test_complete', 'result_view', 'share_click', 'shared_link_open', 'shared_link_test_start', 'next_test_start', 'collection_view'];
// Only these properties may leave the page. Values are coarse (ids, language, source).
const ALLOWED = { test: /^[a-z0-9-]{1,32}$/, lang: /^[a-z-]{2,8}$/, method: /^(link|native|image-feed|image-story|profile)$/, source: /^(home|tests|result|collection|shared|direct)$/ };

const queue = [];
export function sanitize(props = {}) {
  const out = {};
  for (const [k, re] of Object.entries(ALLOWED)) if (typeof props[k] === 'string' && re.test(props[k])) out[k] = props[k];
  return out;
}

export function track(name, props) {
  if (!EVENTS.includes(name)) return;
  const evt = { name, ...sanitize(props), ts: Date.now() };
  queue.push(evt); if (queue.length > 200) queue.shift();
  try { window.dispatchEvent(new CustomEvent('mindpop:event', { detail: evt })); } catch { /* non-browser */ }
  if (typeof location !== 'undefined' && /[?&]debug=events/.test(location.search)) console.info('[mindpop:event]', evt);
  if (!ANALYTICS.enabled || !ANALYTICS.endpoint) return;
  try { navigator.sendBeacon && navigator.sendBeacon(ANALYTICS.endpoint, JSON.stringify(evt)); } catch { /* never break the app */ }
}
export const recentEvents = () => queue.slice();
