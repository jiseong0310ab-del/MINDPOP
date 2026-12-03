// Ad slot rendering + provider adapters. With `enabled:false` nothing is rendered and
// no third-party script is ever requested. Layout space is reserved only for slots that
// will actually load, so ads cannot shift content (CLS).
import CONFIG from './ads.config.js';

const preview = () => CONFIG.preview || (typeof location !== 'undefined' && /[?&]ads=preview/.test(location.search));
export const adsActive = () => (CONFIG.enabled && CONFIG.provider !== 'none') || preview();

/** HTML for a slot. Empty string when ads are off — the page simply has no ad. */
export function adSlot(id, label = 'Advertisement') {
  const s = CONFIG.slots[id];
  if (!s || !s.enabled || !adsActive()) return '';
  return `<aside class="ad-slot ad-${s.format}" data-ad="${id}" style="min-height:${s.minHeight}px" aria-label="${label}"><span class="ad-label">${label}</span>${preview() ? `<span class="ad-ph">${id} · ${s.format}</span>` : ''}</aside>`;
}

let loaded = false;
/** Called after each render; fills real slots via the configured provider. */
export function mountAds(root = document) {
  if (!CONFIG.enabled || CONFIG.provider === 'none' || preview()) return;
  const slots = root.querySelectorAll('[data-ad]:not([data-filled])');
  if (!slots.length) return;
  for (const el of slots) {
    el.dataset.filled = '1';
    try { ADAPTERS[CONFIG.provider] && ADAPTERS[CONFIG.provider].fill(el, el.dataset.ad); }
    catch { el.remove(); }
  }
  loaded = true;
}

// Interstitial frequency cap, in sessionStorage. Returns true if the provider's official
// format may be requested now. The app never waits for it.
export function maybeInterstitial(completionsThisSession) {
  const c = CONFIG.interstitial;
  if (!CONFIG.enabled || !c.enabled || CONFIG.provider === 'none') return false;
  if (c.skipFirstCompletion && completionsThisSession < 2) return false;
  let st = { n: 0, last: 0 };
  try { st = JSON.parse(sessionStorage.getItem('mindpop:ad-int')) || st; } catch { /* ignore */ }
  const now = Date.now();
  if (st.n >= c.maxPerSession || now - st.last < c.minIntervalSec * 1000) return false;
  try { sessionStorage.setItem('mindpop:ad-int', JSON.stringify({ n: st.n + 1, last: now })); } catch { /* ignore */ }
  ADAPTERS[CONFIG.provider] && ADAPTERS[CONFIG.provider].interstitial && ADAPTERS[CONFIG.provider].interstitial();
  return true;
}

// Provider adapters — intentionally inert until keys are configured.
const ADAPTERS = {
  adsterra: {
    fill(el, id) {
      const key = CONFIG.providers.adsterra[id];
      if (!key) { el.remove(); return; }
      // Adsterra banner/native units are iframes/scripts issued per key. Insert the exact
      // snippet from the dashboard here after approval (kept out of the repo on purpose).
      el.remove();
    },
  },
  adsense: {
    fill(el, id) {
      const { client, slots } = CONFIG.providers.adsense;
      if (!client || !slots[id]) { el.remove(); return; }
      if (!loaded) {
        const s = document.createElement('script');
        s.async = true; s.crossOrigin = 'anonymous';
        s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(client);
        s.onerror = () => document.querySelectorAll('[data-ad]').forEach(x => x.remove());
        document.head.appendChild(s);
      }
      const ins = document.createElement('ins');
      ins.className = 'adsbygoogle'; ins.style.display = 'block';
      ins.dataset.adClient = client; ins.dataset.adSlot = slots[id]; ins.dataset.adFormat = 'auto'; ins.dataset.fullWidthResponsive = 'true';
      el.appendChild(ins);
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    },
  },
};
