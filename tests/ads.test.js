import test from 'node:test';
import assert from 'node:assert/strict';
import CONFIG from '../src/app/ads.config.js';
import { adsActive, adSlot, adSlotWidth, adsterraUnit, adsterraDocument, standardFramePath, standardFrameShell, maybeInterstitial } from '../src/app/ads.js';

test('ordinary browser delivery is enabled and the autonomous Social Bar is disabled', () => {
  assert.equal(CONFIG.enabled,true);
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
  assert.equal(adsterraUnit('result-banner',299),null);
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
    assert.equal(adsActive(),false);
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

test('a fresh ordinary visit requests ads without review state or storage consent', () => {
  globalThis.document = {};
  globalThis.location = { search: '' };
  try {
    assert.match(adSlot('home-native'), /data-ad="home-native"/);
    location.search = '?ads=off';
    assert.equal(adSlot('home-native'), '');
  } finally {
    delete globalThis.document;
    delete globalThis.location;
  }
});

test('the provider can consume and delete its banner configuration', async () => {
  const { runInNewContext } = await import('node:vm');
  const html = adsterraDocument(CONFIG.providers.adsterra.mobile);
  const setup = html.match(/<script>([^<]*atOptions=[^<]+)<\/script>/)[1];
  const result = runInNewContext('globalThis.window = globalThis;' + setup +
    '(() => { "use strict"; return delete window.atOptions; })()');
  assert.equal(result, true);
});

test('footer can select a banner using its measured layout width', () => {
  assert.equal(adSlotWidth({ clientWidth: 0, getBoundingClientRect: () => ({width: 375}) }), 375);
  assert.equal(adSlotWidth({ clientWidth: 0 }), 0);
  assert.equal(adsterraUnit('sticky-footer',adSlotWidth({clientWidth:320})).height,50);
  assert.equal(adsterraUnit('sticky-footer',adSlotWidth({clientWidth:319})),null);
});
