// Privacy-first event layer. Events are always available in the page (the mindpop:event DOM
// event, recentEvents(), ?debug=events in the console) but are sent nowhere unless the build
// was configured with an endpoint (see analytics-config.js). Even then nothing is sent from a
// QA browser: one opened once with ?qa=1 (undo with ?qa=0) or driven by automation.
import CONFIG from './analytics-config.js';
import { EVENTS, sanitize } from './analytics-schema.js';

export { EVENTS, sanitize };
export const ANALYTICS = Object.freeze({ endpoint: typeof CONFIG?.endpoint === 'string' ? CONFIG.endpoint : '' });
const QA_KEY = 'mindpop:qa';

// ?qa=1 marks this browser as the operator's own; ?qa=0 clears it.
try { const m = /[?&]qa=([01])(?:&|$)/.exec(location.search); if (m) m[1] === '1' ? localStorage.setItem(QA_KEY, '1') : localStorage.removeItem(QA_KEY); } catch { /* not a browser or storage blocked */ }

export function isQA() {
  try { if (navigator.webdriver) return true; } catch { /* not a browser */ }
  try { return localStorage.getItem(QA_KEY) === '1'; } catch { return false; }
}

const queue = [];
function send(body) {
  try {
    const blob = new Blob([body], { type: 'application/json' });
    if (navigator.sendBeacon && navigator.sendBeacon(ANALYTICS.endpoint, blob)) return;
    fetch(ANALYTICS.endpoint, { method: 'POST', body, headers: { 'Content-Type': 'application/json' }, keepalive: true, credentials: 'omit' }).catch(() => {});
  } catch { /* never break the app */ }
}

export function track(name, props) {
  if (!EVENTS.includes(name)) return;
  const data = sanitize(props), qa = isQA();
  const evt = { name, ...data, ts: Date.now(), ...(qa ? { qa: true } : {}) };
  queue.push(evt); if (queue.length > 200) queue.shift();
  try { window.dispatchEvent(new CustomEvent('mindpop:event', { detail: evt })); } catch { /* non-browser */ }
  if (typeof location !== 'undefined' && /[?&]debug=events/.test(location.search)) console.info('[mindpop:event]', evt);
  if (!ANALYTICS.endpoint || qa) return;
  send(JSON.stringify({ v: 1, name, ...data })); // no timestamp or identifiers; the collector adds its own time
}
export const recentEvents = () => queue.slice();
