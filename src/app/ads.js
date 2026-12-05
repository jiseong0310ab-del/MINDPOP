import CONFIG from './ads.config.js';

const escapeText = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function mode() {
  return typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('ads');
}
function preview() {
  return mode() === 'preview' || (mode() !== 'off' && CONFIG.preview);
}
function liveAllowed() {
  if (!CONFIG.enabled || CONFIG.provider === 'none' || typeof document === 'undefined') return false;
  if (mode() === 'off' || preview() || navigator.webdriver) return false;
  try { if (localStorage.getItem('mindpop:qa') === '1') return false; } catch { /* Storage is optional. */ }
  return true;
}
export const adsActive = () => liveAllowed() || preview();

export function adSlot(id, label = 'Advertisement') {
  const s = CONFIG.slots[id];
  if (!s || !s.enabled || !adsActive()) return '';
  return '<aside class="ad-slot ad-' + s.format + '" data-ad="' + id + '" style="min-height:' + s.minHeight + 'px" aria-label="' + escapeText(label) + '"><span class="ad-label">' + escapeText(label) + '</span>' + (preview() ? '<span class="ad-ph">' + id + ' · ' + s.format + '</span>' : '') + '</aside>';
}

export function adsterraUnit(id, width) {
  const p = CONFIG.providers.adsterra;
  if (id === 'intro-banner' || id.endsWith('-native')) return width >= 280 ? p.native : null;
  if (id === 'result-banner' || id === 'detail-banner') return width >= 300 ? p.rectangle : null;
  if (id === 'sticky-footer') return width >= 728 ? p.desktop : width >= 320 ? p.mobile : null;
  return null;
}

// Each standard banner has its own atOptions global in an isolated document.
export function adsterraDocument(unit) {
  const native = !unit.width;
  const loaderAttributes = "data-mindpop-loader onload=\"parent.postMessage({kind:'mindpop-ad-script-loaded'},'*')\"";
  const body = native
    ? '<div id="container-' + unit.key + '"></div><script async fetchpriority="high" data-cfasync="false" ' + loaderAttributes + ' src="' + unit.src + '"><' + '/script>'
    : '<script>window.atOptions=' + JSON.stringify({key:unit.key,format:'iframe',height:unit.height,width:unit.width,params:{}}) + ';<' + '/script><script data-cfasync="false" ' + loaderAttributes + ' src="' + unit.src + '"><' + '/script>';
  const monitor = `<script>
    const send = (kind, height) => parent.postMessage({kind,height}, '*');
    addEventListener('error', e => {
      if (e.target?.matches?.('script[data-mindpop-loader]')) send('mindpop-ad-error');
      else if (e instanceof ErrorEvent) send('mindpop-ad-runtime-error');
    }, true);
    const view = el => el.ownerDocument.defaultView;
    function painted(el) {
      const r = el.getBoundingClientRect(), s = view(el).getComputedStyle(el);
      return r.width >= 30 && r.height >= 25 && s.display !== 'none' && s.visibility !== 'hidden';
    }
    // Creatives may be media, a background image, or a script-written frame (no src).
    // Script-written frames are opened, so an empty placeholder is not counted as an ad.
    // A frame with its own URL is opaque: present, but its creative cannot be verified.
    function creative(doc, depth) {
      let frame = false;
      for (const el of doc.body ? doc.body.querySelectorAll('*') : []) {
        if (!painted(el)) continue;
        const tag = el.tagName.toUpperCase();
        if (tag === 'IFRAME') {
          if (el.srcdoc || (el.getAttribute('src') && el.src !== 'about:blank')) { frame = true; continue; }
          let inner = null;
          try { inner = el.contentDocument; } catch { /* another origin */ }
          const found = inner && depth < 3 ? creative(inner, depth + 1) : null;
          if (found === 'content') return 'content';
          if (found === 'frame') frame = true;
          continue;
        }
        if (tag === 'IMG' ? el.complete && el.naturalWidth > 0 : tag === 'VIDEO' || tag === 'CANVAS' || tag === 'SVG') return 'content';
        const bg = view(el).getComputedStyle(el).backgroundImage;
        if (bg && bg.includes('url(')) return 'content';
      }
      return frame ? 'frame' : null;
    }
    function inspect() {
      if (!document.body) return;
      const found = creative(document, 0);
      if (!found) return;
      const bottoms = Array.from(document.body.querySelectorAll('iframe,img,video,canvas,a,div')).filter(painted).map(el => el.getBoundingClientRect().bottom);
      send(found === 'frame' ? 'mindpop-ad-frame' : 'mindpop-ad-content', Math.ceil(Math.max(document.body.scrollHeight, ...bottoms)));
    }
    addEventListener('DOMContentLoaded', () => {
      inspect();
      new MutationObserver(inspect).observe(document.body,{subtree:true,childList:true,attributes:true});
      if (typeof ResizeObserver !== 'undefined') new ResizeObserver(inspect).observe(document.body);
      document.body.addEventListener('load',inspect,true);
      // Changes inside script-written frames are invisible to the observer above.
      const poll = setInterval(inspect, 500);
      setTimeout(() => clearInterval(poll), 16000);
    });
  <\/script>`;
  return '<!doctype html><html><head><meta charset="utf-8"><meta name="referrer" content="origin"><style>html,body{margin:0;padding:0;overflow:hidden;background:transparent}body{font:14px system-ui}</style>' + monitor + '</head><body>' + body + '</body></html>';
}
// Standard sync tags need a normal document URL and a parser-inserted script.
// The wrapper stays inert until the parent page requests it.
export function standardFramePath(unit) {
  return '/ad-review-frames/' + unit.width + 'x' + unit.height + '/';
}
export function standardFrameShell(unit) {
  const html = JSON.stringify(adsterraDocument(unit)).replace(/</g,'\\u003c');
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><meta name="referrer" content="origin"><title>Advertisement</title></head><body><script>' +
    'if(parent!==window){addEventListener("message",function(e){if(e.source!==parent||e.origin!==location.origin||e.data!=="mindpop-ad-start")return;document.open();document.write('+html+');document.close();},{once:false});parent.postMessage({kind:"mindpop-ad-ready"},location.origin);}' +
    '<'+'/script></body></html>';
}
function footerStatus(id, state) {
  if (id !== 'sticky-footer' || mode() !== 'diagnose') return;
  const status = document.getElementById('mindpop-ad-diagnostics');
  if (status) status.textContent = 'Footer ad: ' + state;
}

export function adSlotWidth(el) {
  const layoutWidth = el.getBoundingClientRect?.().width;
  return Math.floor(Math.max(el.clientWidth || 0, Number.isFinite(layoutWidth) ? layoutWidth : 0));
}
function mountAdsterra(el, id, remeasured = false) {
  const width = adSlotWidth(el);
  const unit = adsterraUnit(id,width);
  if (!unit) {
    if (id === 'sticky-footer' && !remeasured && typeof requestAnimationFrame === 'function') {
      footerStatus(id, 'measuring layout');
      requestAnimationFrame(() => {
        if (el.isConnected && liveAllowed()) mountAdsterra(el,id,true);
      });
      return;
    }
    footerStatus(id, 'slot too narrow (' + width + 'px)');
    el.remove();
    return;
  }
  const frame = document.createElement('iframe');
  frame.title = el.getAttribute('aria-label') || 'Advertisement';
  // Banner tags write their creative into a frame of their own, which needs a real origin.
  frame.setAttribute('sandbox','allow-scripts allow-popups allow-popups-to-escape-sandbox' + (unit.width ? ' allow-same-origin' : ''));
  frame.referrerPolicy = 'origin';
  frame.width = unit.width || width;
  frame.height = unit.height || 250;
  frame.style.cssText = 'display:block;border:0;max-width:100%;margin:20px auto 0;';
  let loaded = false, content = false, runtimeError = false, shellReady = !unit.width;
  let timer;
  const fail = reason => {
    window.removeEventListener('message',onMessage);
    clearTimeout(timer);
    footerStatus(id, reason);
    console.info('[MindPop ads]', id, reason);
    el.remove();
  };
  const onMessage = e => {
    if (e.source !== frame.contentWindow || !e.data || typeof e.data !== 'object') return;
    const kind = e.data.kind;
    if (kind === 'mindpop-ad-ready' && unit.width && liveAllowed() && !frame.dataset.started) {
      shellReady = true;
      footerStatus(id, 'ad frame ready; requesting tag');
      frame.dataset.started = '1';
      frame.contentWindow.postMessage('mindpop-ad-start','*');
      return;
    }
    if (kind === 'mindpop-ad-script-loaded') {
      loaded = true;
      if (!content && !runtimeError) footerStatus(id, 'tag loaded; waiting for creative');
    }
    if (kind === 'mindpop-ad-runtime-error') {
      runtimeError = true;
      if (!content) footerStatus(id, 'ad tag runtime error');
    }
    if (kind === 'mindpop-ad-error' && !content) { fail('script blocked or failed'); return; }
    if (kind === 'mindpop-ad-content' || kind === 'mindpop-ad-frame') {
      content = true;
      el.dataset.adState = kind === 'mindpop-ad-frame' ? 'provider-frame' : 'content';
      // Native creatives have varying height; never cut off their caption.
      footerStatus(id, kind === 'mindpop-ad-frame' ? 'provider frame present; creative unverified' : 'creative element detected');
      if (!unit.height && Number.isFinite(e.data.height)) frame.height = Math.max(250,Math.min(800,Math.ceil(e.data.height)));
    }
  };
  el.dataset.adState = 'loading';
  footerStatus(id, unit.width + '×' + unit.height + ' frame requested');
  window.addEventListener('message',onMessage);
  timer = setTimeout(() => {
    if (!content) fail(!shellReady ? 'ad frame did not start' : runtimeError ? 'ad tag runtime error' : loaded ? 'tag loaded, no creative element' : 'no script response');
    else window.removeEventListener('message',onMessage);
  }, 15000);
  if (unit.width) frame.src = standardFramePath(unit);
  else frame.srcdoc = adsterraDocument(unit);
  el.appendChild(frame);
}
let adsenseLoaded = false;
function mountAdsense(el,id) {
  const {client,slots} = CONFIG.providers.adsense;
  if (!client || !slots[id]) { el.remove(); return; }
  if (!adsenseLoaded) {
    const s=document.createElement('script'); s.async=true; s.crossOrigin='anonymous';
    s.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+encodeURIComponent(client);
    s.onerror=()=>document.querySelectorAll('[data-ad]').forEach(x=>x.remove());
    document.head.appendChild(s); adsenseLoaded=true;
  }
  const ins=document.createElement('ins'); ins.className='adsbygoogle'; ins.style.display='block';
  ins.dataset.adClient=client; ins.dataset.adSlot=slots[id]; ins.dataset.adFormat='auto'; ins.dataset.fullWidthResponsive='true';
  el.appendChild(ins); (window.adsbygoogle=window.adsbygoogle||[]).push({});
}
export function mountAds(root = document) {
  if (!liveAllowed()) return;
  for (const el of root.querySelectorAll('[data-ad]:not([data-filled])')) {
    if (el.dataset.ad === 'sticky-footer' && !el.isConnected) continue;
    // A collapsed section has no width yet; it is filled when opened (see main.js).
    if (el.closest('details:not([open])')) continue;
    el.dataset.filled='1';
    try { if (CONFIG.provider==='adsterra') mountAdsterra(el,el.dataset.ad); else if (CONFIG.provider==='adsense') mountAdsense(el,el.dataset.ad); else el.remove(); }
    catch { el.remove(); }
  }
}

// The footer lives outside the question DOM. Only a forward question transition
// can retry a failed or still-unverified placement, once per play session.
let playBanner = null;
export function syncPlayAd(key, label = 'Advertisement', question = 0) {
  const id = 'mindpop-play-ad';
  let host = document.getElementById(id);
  let diagnostic = document.getElementById('mindpop-ad-diagnostics');
  if (key && mode() === 'diagnose') {
    if (!diagnostic) {
      diagnostic = document.createElement('output');
      diagnostic.id = 'mindpop-ad-diagnostics';
      diagnostic.style.cssText = 'position:fixed;top:calc(4px + env(safe-area-inset-top));right:4px;z-index:95;max-width:84vw;background:#151625;color:#fff;font:12px monospace;padding:4px 6px;pointer-events:none;';
      document.body.appendChild(diagnostic);
    }
    if (!host) footerStatus('sticky-footer','checking conditions');
  } else diagnostic?.remove();
  if (!key || !adsActive() || !CONFIG.slots['sticky-footer'].enabled || document.documentElement.clientWidth < 320) {
    host?.remove();
    if (key) footerStatus('sticky-footer', !adsActive() ? 'live ads disabled on this browser' : !CONFIG.slots['sticky-footer'].enabled ? 'footer slot disabled' : 'viewport under 320px');
    playBanner = null;
    return;
  }
  if (!host || playBanner?.key !== key) {
    host?.remove();
    host = document.createElement('div');
    host.id = id;
    document.body.appendChild(host);
    playBanner = { key, furthest: question, started: Date.now(), retried: false };
  } else {
    const slot = host.querySelector('[data-ad]');
    const advanced = question > playBanner.furthest;
    playBanner.furthest = Math.max(question, playBanner.furthest);
    // An opaque provider iframe can contain either a paid banner or a blank response.
    const unverified = slot?.dataset.adState === 'provider-frame' && Date.now() - playBanner.started >= 30000;
    if (!advanced || playBanner.retried || !liveAllowed() || (slot && !unverified)) {
      if (slot) {
        slot.setAttribute('aria-label',label);
        slot.querySelector('.ad-label').textContent = label;
      }
      return;
    }
    playBanner.retried = true;
  }
  host.innerHTML = adSlot('sticky-footer',label);
  mountAds(host);
}
// The supplied Social Bar is autonomous. Never pretend it implements an app-controlled cap.
// Keep it disabled until Partner Care confirms an appropriate format and frequency.
export function maybeInterstitial() { return false; }
