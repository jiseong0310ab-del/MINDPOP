import test from 'node:test';
import assert from 'node:assert/strict';
import CONFIG from '../src/app/ads.config.js';
import { adsActive, adSlot, adsterraUnit, adsterraDocument, standardFramePath, standardFrameShell, maybeInterstitial, STORAGE_SHIM } from '../src/app/ads.js';

test('the repository config stays off (the build turns ads on with MINDPOP_ADS=on) and Social Bar is disabled', () => {
  assert.equal(CONFIG.enabled,false);
  assert.equal(CONFIG.providers.adsterra.socialBar.enabled,false);
  assert.equal(adsActive(),false);
  assert.equal(adSlot('sticky-footer'),'');
  assert.equal(maybeInterstitial(3),false);
});
test('display units respect their minimum width', () => {
  assert.equal(adsterraUnit('sticky-footer',319),null);
  assert.equal(adsterraUnit('sticky-footer',320).width,320);
  assert.equal(adsterraUnit('sticky-footer',727).width,320);
  assert.equal(adsterraUnit('sticky-footer',728).width,728);
  assert.equal(adsterraUnit('result-banner',299),CONFIG.providers.adsterra.native,'narrow phones get a native unit instead of losing the slot');
  assert.equal(adsterraUnit('result-banner',279),null);
  assert.equal(adsterraUnit('result-banner',300).height,250);
  assert.equal(adsterraUnit('unknown',1000),null);
  assert.equal(adsterraUnit('intro-banner',320),CONFIG.providers.adsterra.native);
});
test('each document contains its own approved-size embed configuration and no Social Bar', () => {
  for (const name of ['mobile','rectangle','desktop']) {
    const u=CONFIG.providers.adsterra[name], html=adsterraDocument(u);
    assert.ok(html.includes(u.src));
    assert.ok(html.includes('"key":"'+u.key+'"'));
    assert.ok(html.includes('"width":'+u.width));
    assert.ok(html.includes('"height":'+u.height));
    assert.ok(!html.includes(CONFIG.providers.adsterra.socialBar.src));
  }
  const u=CONFIG.providers.adsterra.native;
  assert.ok(adsterraDocument(u).includes('container-'+u.key));
});
test('preview placeholders contain no external vendor script', () => {
  const data=new Map();
  globalThis.location={search:'?ads=preview'};
  globalThis.sessionStorage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
  try {
    assert.ok(adsActive());
    assert.match(adSlot('sticky-footer','<Ad>'),/&lt;Ad&gt;/);
    assert.ok(!adSlot('sticky-footer').includes('bicea.org'));
    globalThis.location.search='';
    assert.ok(adsActive());
    globalThis.location.search='?ads=off';
    assert.equal(adsActive(),false);
  } finally { delete globalThis.location; delete globalThis.sessionStorage; }
});

test('isolated creative monitors report content and errors without enabling Social Bar', () => {
  const html=adsterraDocument(CONFIG.providers.adsterra.mobile);
  assert.match(html,/mindpop-ad-content/);
  assert.match(html,/mindpop-ad-runtime-error/);
  assert.match(html,/MutationObserver/);
  assert.ok(!html.includes(CONFIG.providers.adsterra.socialBar.src));
});

test('standard frames have stable same-site URLs and no autonomous external script', () => {
  for (const name of ['mobile','rectangle','desktop']) {
    const u=CONFIG.providers.adsterra[name], shell=standardFrameShell(u);
    assert.equal(standardFramePath(u),'/ad-review-frames/'+u.width+'x'+u.height+'/');
    assert.match(shell,/mindpop-ad-start/);
    assert.match(shell,/e\.origin!==location\.origin/);
    assert.match(shell,/noindex,nofollow/);
    assert.doesNotMatch(shell,/<script[^>]*\ssrc="/);
    assert.ok(shell.includes(u.src));
  }
});

test('ad frames get storage stand-ins before any vendor script runs', () => {
  for (const name of ['native','mobile','rectangle','desktop']) {
    const u=CONFIG.providers.adsterra[name], html=adsterraDocument(u);
    const shim=html.indexOf(STORAGE_SHIM), vendor=html.indexOf(u.src);
    assert.ok(shim>0 && shim<vendor, name+': storage shim must come before the vendor script');
  }
  assert.match(STORAGE_SHIM,/localStorage/);
  assert.match(STORAGE_SHIM,/document,'cookie'/);
});

test('live review starts from the URL without a confirm dialog and ?ads=off ends it', () => {
  const data=new Map();
  const saved={location:globalThis.location,sessionStorage:globalThis.sessionStorage,document:globalThis.document,confirm:globalThis.confirm};
  globalThis.location={search:'?ads=live-review'};
  globalThis.sessionStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
  globalThis.document={};
  globalThis.confirm=()=>{ throw new Error('no confirm dialog expected'); };
  try {
    assert.equal(adsActive(),true);
    globalThis.location.search='';
    assert.equal(adsActive(),true,'review lasts for the tab session');
    globalThis.location.search='?ads=off';
    assert.equal(adsActive(),false);
  } finally { Object.assign(globalThis,saved); for (const k of ['location','sessionStorage','document','confirm']) if (saved[k]===undefined) delete globalThis[k]; }
});
