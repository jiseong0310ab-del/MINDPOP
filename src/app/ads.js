// Advertising: off unless the build sets MINDPOP_ADS=on (see docs/ADVERTISING.md).
import CONFIG from './ads.config.js';

const PREVIEW_KEY = 'mindpop:ads-preview';
const escapeText = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function preview() {
  if (typeof location === 'undefined') return false;
  const value = new URLSearchParams(location.search).get('ads');
  if (value === 'preview' || value === 'off') {
    try { if (value === 'preview') sessionStorage.setItem(PREVIEW_KEY, '1'); else sessionStorage.removeItem(PREVIEW_KEY); } catch {}
    return value === 'preview';
  }
  try { return CONFIG.preview || sessionStorage.getItem(PREVIEW_KEY) === '1'; } catch { return CONFIG.preview; }
}
// Time-limited live check for the operator before ads are public: open any page with
// ?ads=live-review to show real ads in this tab for 15 minutes; ?ads=off ends it.
const REVIEW_KEY = 'mindpop:ads-live-review-until';
function reviewActive() {
  try { return Number(sessionStorage.getItem(REVIEW_KEY) || 0) > Date.now(); } catch { return false; }
}
function liveReviewAllowed() {
  if (typeof location === 'undefined' || typeof document === 'undefined') return false;
  try {
    const mode = new URLSearchParams(location.search).get('ads');
    if (mode === 'off' || mode === 'preview') { sessionStorage.removeItem(REVIEW_KEY); return false; }
    if (mode === 'live-review' && !reviewActive()) {
      sessionStorage.removeItem(PREVIEW_KEY);
      sessionStorage.setItem(REVIEW_KEY, String(Date.now() + 15 * 60 * 1000));
    }
    return reviewActive();
  } catch { return false; }
}
// Public ads follow one switch, CONFIG.enabled (the build sets it from MINDPOP_ADS=on).
// QA and automated browsers never load vendor code.
function liveAllowed() {
  if (CONFIG.provider === 'none' || typeof document === 'undefined') return false;
  let qa = false;
  try { qa = navigator.webdriver === true || localStorage.getItem('mindpop:qa') === '1'; } catch { /* storage blocked: not QA */ }
  if (qa) return false;
  if (liveReviewAllowed()) return CONFIG.provider === 'adsterra';
  return CONFIG.enabled === true && !preview();
}
export const adsActive = () => liveAllowed() || preview();

export function adSlot(id, label = 'Advertisement') {
  const s = CONFIG.slots[id];
  if (!s || !s.enabled || !adsActive()) return '';
  return '<aside class="ad-slot ad-' + s.format + '" data-ad="' + id + '" style="min-height:' + s.minHeight + 'px" aria-label="' + escapeText(label) + '"><span class="ad-label">' + escapeText(label) + '</span>' + (preview() ? '<span class="ad-ph">' + id + ' · ' + s.format + '</span>' : '') + '</aside>';
}

export function adsterraUnit(id, width) {
  const p = CONFIG.providers.adsterra;
  if (id === 'home-native' || id === 'next-native' || id === 'intro-banner') return width >= 280 ? p.native : null;
  if (id === 'result-banner') return width >= 300 ? p.rectangle : width >= 280 ? p.native : null;
  if (id === 'sticky-footer') return width >= 728 ? p.desktop : width >= 320 ? p.mobile : null;
  return null;
}

// The sandbox gives ad frames an opaque origin, so localStorage, sessionStorage and
// document.cookie throw SecurityError and many ad scripts stop before drawing anything.
// This shim gives them in-memory stand-ins; nothing reaches MindPop's own storage.
export const STORAGE_SHIM = '<script>(function(){function mem(){var d={};return{getItem:function(k){return Object.prototype.hasOwnProperty.call(d,k)?d[k]:null},setItem:function(k,v){d[k]=String(v)},removeItem:function(k){delete d[k]},clear:function(){d={}},key:function(i){var a=Object.keys(d);return i<a.length?a[i]:null},get length(){return Object.keys(d).length}}}' +
  "['localStorage','sessionStorage'].forEach(function(n){try{window[n].getItem('_')}catch(e){try{Object.defineProperty(window,n,{value:mem(),configurable:true})}catch(_){}}});" +
  "try{document.cookie}catch(e){var jar={};try{Object.defineProperty(document,'cookie',{configurable:true,get:function(){return Object.keys(jar).map(function(k){return k+'='+jar[k]}).join('; ')},set:function(v){var p=String(v).split(';')[0],i=p.indexOf('=');if(i>0)jar[p.slice(0,i).trim()]=p.slice(i+1)}})}catch(_){}}})();" + '<' + '/script>';

// Each standard banner has its own atOptions global in an isolated document.
export function adsterraDocument(unit) {
  const native = !unit.width;
  const body = native
    ? '<div id="container-' + unit.key + '"></div><script async fetchpriority="high" data-cfasync="false" src="' + unit.src + '"><' + '/script>'
    : '<script>var atOptions=' + JSON.stringify({key:unit.key,format:'iframe',height:unit.height,width:unit.width,params:{}}) + ';<' + '/script><script data-cfasync="false" src="' + unit.src + '"><' + '/script>';
  const monitor = `<script>
    const send = (kind, height) => parent.postMessage({kind,height}, '*');
    addEventListener('error', e => {
      if (e.target && e.target.tagName === 'SCRIPT') send('mindpop-ad-error');
      else if (e instanceof ErrorEvent) send('mindpop-ad-runtime-error');
    }, true);
    addEventListener('load', e => {
      if (e.target && e.target.tagName === 'SCRIPT' && e.target.src) send('mindpop-ad-script-loaded');
    }, true);
    function inspect() {
      if (!document.body) return;
      const items = Array.from(document.body.querySelectorAll('iframe,img,video,canvas')).filter(el => {
        const r = el.getBoundingClientRect(), s = getComputedStyle(el);
        return r.width >= 30 && r.height >= 25 && s.display !== 'none' && s.visibility !== 'hidden' && (el.tagName !== 'IMG' || (el.complete && el.naturalWidth > 0));
      });
      if (items.length) send('mindpop-ad-content', Math.ceil(Math.max(document.body.scrollHeight,...items.map(el=>el.getBoundingClientRect().bottom))));
    }
    addEventListener('DOMContentLoaded', () => {
      inspect();
      new MutationObserver(inspect).observe(document.body,{subtree:true,childList:true,attributes:true});
      if (typeof ResizeObserver !== 'undefined') new ResizeObserver(inspect).observe(document.body);
      document.body.addEventListener('load',inspect,true);
    });
  <\/script>`;
  return '<!doctype html><html><head><meta charset="utf-8"><meta name="referrer" content="origin"><style>html,body{margin:0;padding:0;overflow:hidden;background:transparent}body{font:14px system-ui}</style>' + STORAGE_SHIM + monitor + '</head><body>' + body + '</body></html>';
}
// Standard sync tags need a normal document URL and a parser-inserted script.
// The wrapper stays inert until the active parent review requests it.
export function standardFramePath(unit) {
  return '/ad-review-frames/' + unit.width + 'x' + unit.height + '/';
}
export function standardFrameShell(unit) {
  const html = JSON.stringify(adsterraDocument(unit)).replace(/</g,'\\u003c');
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><meta name="referrer" content="origin"><title>Advertisement</title></head><body><script>' +
    'if(parent!==window){addEventListener("message",function(e){if(e.source!==parent||e.origin!==location.origin||e.data!=="mindpop-ad-start")return;document.open();document.write('+html+');document.close();},{once:false});parent.postMessage({kind:"mindpop-ad-ready"},location.origin);}' +
    '<'+'/script></body></html>';
}
function mountAdsterra(el, id) {
  const width = Math.floor(el.clientWidth);
  const unit = adsterraUnit(id,width);
  if (!unit) { el.remove(); return; }
  const frame = document.createElement('iframe');
  frame.title = el.getAttribute('aria-label') || 'Advertisement';
  frame.setAttribute('sandbox','allow-scripts allow-popups allow-popups-to-escape-sandbox');
  frame.referrerPolicy = 'origin';
  frame.width = unit.width || width;
  frame.height = unit.height || 250;
  frame.style.cssText = 'display:block;border:0;max-width:100%;margin:20px auto 0;';
  const reviewing = reviewActive();
  if (reviewing) {
    try {
      const remaining = Number(sessionStorage.getItem(REVIEW_KEY)) - Date.now();
      setTimeout(() => { if (!reviewActive()) el.remove(); }, Math.max(0,remaining)+50);
    } catch {}
  }
  let loaded = false, content = false, runtimeError = false;
  let timer;
  const fail = reason => {
    window.removeEventListener('message',onMessage);
    clearTimeout(timer);
    if (reviewing) console.info('[MindPop ad review]',id,reason);
    el.remove();
  };
  const onMessage = e => {
    if (e.source !== frame.contentWindow || !e.data || typeof e.data !== 'object') return;
    const kind = e.data.kind;
    if (kind === 'mindpop-ad-ready' && unit.width && liveAllowed() && !frame.dataset.started) {
      frame.dataset.started = '1';
      frame.contentWindow.postMessage('mindpop-ad-start','*');
      return;
    }
    if (kind === 'mindpop-ad-script-loaded') loaded = true;
    if (kind === 'mindpop-ad-runtime-error') runtimeError = true;
    if (kind === 'mindpop-ad-error' && !content) { fail('script blocked or failed'); return; }
    if (kind === 'mindpop-ad-content') {
      content = true;
      el.dataset.adState = 'content';
      // Native creatives have varying height; never cut off their caption.
      if (!unit.height && Number.isFinite(e.data.height)) frame.height = Math.max(250,Math.min(800,Math.ceil(e.data.height)));
    }
  };
  el.dataset.adState = 'loading';
  window.addEventListener('message',onMessage);
  // The deadline starts when the slot is about to scroll into view (see mountAds), not at page load.
  timer = setTimeout(() => {
    if (!content) fail(runtimeError ? 'runtime error' : loaded ? 'script loaded but no creative element' : 'no script response');
    else window.removeEventListener('message',onMessage);
  }, 20000);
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
function mountOne(el) {
  if (!el.isConnected || !liveAllowed()) return;
  try { if (CONFIG.provider==='adsterra') mountAdsterra(el,el.dataset.ad); else if (CONFIG.provider==='adsense') mountAdsense(el,el.dataset.ad); else el.remove(); }
  catch { el.remove(); }
}
// Slots further down the page load only when the visitor scrolls near them. Before, every
// slot started a 15-second deadline at page load, so ads below the fold were removed before
// anyone reached them.
let observer = null;
function nearViewport() {
  if (typeof IntersectionObserver === 'undefined') return null;
  if (!observer) observer = new IntersectionObserver(entries => {
    for (const e of entries) if (e.isIntersecting) { observer.unobserve(e.target); mountOne(e.target); }
  }, { rootMargin: '400px 0px' });
  return observer;
}
export function mountAds(root = document) {
  if (!liveAllowed()) return;
  for (const el of root.querySelectorAll('[data-ad]:not([data-filled])')) {
    if (el.dataset.ad === 'sticky-footer' && !el.isConnected) continue;
    el.dataset.filled='1';
    const io = el.dataset.ad === 'sticky-footer' ? null : nearViewport();
    if (io) io.observe(el); else mountOne(el);
  }
}

// Keep the play ad outside #main, which is replaced for every question.
// The same DOM/iframe stays mounted throughout the test, including language changes.
let playKey = null;
export function syncPlayAd(key, label = 'Advertisement') {
  const id = 'mindpop-play-ad';
  let host = document.getElementById(id);
  // Short phones (iPhone SE: about 553px visible) would lose the last answer behind the banner.
  if (!key || !adsActive() || !CONFIG.slots['sticky-footer'].enabled || document.documentElement.clientWidth < 320 || window.innerHeight < 600) {
    host?.remove(); playKey=null; return;
  }
  if (host && playKey === key) {
    const slot = host.querySelector('[data-ad]');
    if (slot) {
      slot.setAttribute('aria-label',label);
      const caption=slot.querySelector('.ad-label'); if (caption) caption.textContent=label;
    }
    return;
  }
  host?.remove();
  host=document.createElement('div'); host.id=id; host.innerHTML=adSlot('sticky-footer',label);
  document.body.appendChild(host); playKey=key;
  mountAds(host);
}
// The supplied Social Bar is autonomous. Never pretend it implements an app-controlled cap.
// Keep it disabled until Partner Care confirms an appropriate format and frequency.
export function maybeInterstitial() { return false; }
