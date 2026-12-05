import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { loadContent } from '../scripts/content.mjs';
import { home, testsPage, intro } from '../src/app/views/pages.js';
import { collection } from '../src/app/views/collection.js';
import { resultCard, result, reveal, editorialEvidence } from '../src/app/views/result.js';
import { makeT, header, esc } from '../src/app/views/common.js';
import { empty } from '../src/app/store.js';
import { characterSVG } from '../src/app/character.js';
import { drawResultCard, drawHistoryCard } from '../src/app/card.js';
const { TESTS, LOCALES } = await loadContent(fileURLToPath(new URL('../', import.meta.url)));
for (const [lang, L] of Object.entries(LOCALES)) {
 const ctx = {lang,L,t:makeT(L.ui),tests:TESTS,state:empty(),route:{name:'home',query:{}}};
 test('home, explore and collection render: '+lang,()=>{
  const h=home(ctx); assert.ok(h.includes('id="h-hero"'));
  const featured=TESTS.filter(t=>t.featured);
  if(TESTS.length===featured.length) {
   assert.equal((h.match(/class="tcard /g)||[]).length,featured.length);
   assert.ok(!h.includes('href="#all-tests"'));
  }
  assert.ok(testsPage(ctx).includes('data-grid'));
  const d=collection(ctx);
  assert.ok(d.includes(L.ui.me.empty));
  assert.ok(!d.includes('result-record') && !d.includes('profile-locked'));
  for(const t of TESTS) for(const r of t.results) {
   const html=resultCard(ctx,t,r.id,t.kind==='quiz'?r.min:null);
   assert.ok(html.includes('class="rcard-name"') && html.includes('class="rcard-line"') && !html.includes('result-orbit'));
  }
 });
}
test('home: topic discovery, compact lead, no collection rewards, separate resume',()=>{
 for(const [lang,L] of Object.entries(LOCALES)){
  const ctx={lang,L,t:makeT(L.ui),tests:TESTS,state:empty(),route:{name:'home',query:{}}};
  const h=home(ctx);
  assert.ok(h.includes('data-test="shadow"') && h.includes(L.ui.home.startNow),lang);
  assert.ok(!h.includes('dex-strip') && !header(ctx).includes('dex-pill'),lang);
  for(const key of ['personality','love','relations','values','thinking']){
   assert.ok(h.includes('id="topic-'+key+'"') && h.includes(esc(L.ui.topics[key])),lang);
  }
  // The mood shortcuts (#38) repeat a few tests on purpose; every test still has exactly one card.
  const cards=h.replace(/<nav class="home-mood"[\s\S]*?<\/nav>/,'');
  for(const t of TESTS){
   const n=(cards.match(new RegExp('href="/'+lang+'/tests/'+t.id+'/"','g'))||[]).length+(cards.includes('data-test="'+t.id+'"')?1:0);
   assert.equal(n,1,lang+' '+t.id);
  }
  const t=TESTS.find(t=>t.id==='shadow');
  const after={...ctx,state:{...empty(),results:{shadow:{r:t.results[0].id,t:1}},drafts:{brain:{a:{q1:'a'},t:2}}}};
  const h2=home(after);
  assert.ok(h2.includes('data-test="love"') && h2.includes('home-resume') && !header(after).includes('dex-pill'),lang);
  const d=collection(after);
  assert.equal((d.match(/result-record/g)||[]).length,1,lang);
  assert.ok(!d.includes('profile-locked'),lang);
 }
});
test('intro: the start button comes before the details; a shared link leads with the friend',()=>{
 for (const [lang, L] of Object.entries(LOCALES)) {
  const ctx = {lang,L,t:makeT(L.ui),tests:TESTS,state:empty(),route:{name:'intro',testId:'shadow',query:{}}};
  const plain = intro(ctx, null);
  assert.ok(plain.indexOf('data-action="start"') < plain.indexOf('class="intro-desc"'), lang);
  assert.ok(plain.includes('class="intro-art"') && !plain.includes('shared-card'), lang);
  const shared = intro(ctx, { ok: true, resultId: TESTS.find(t => t.id === 'shadow').results[0].id });
  assert.equal((shared.match(/data-action="start"/g) || []).length, 1, lang);
  assert.ok(shared.indexOf('shared-card') < shared.indexOf('<h1>') && shared.indexOf('<h1>') < shared.indexOf('data-action="start"'), lang);
  assert.ok(shared.includes(L.ui.intro.sharedCta) && !shared.includes('class="intro-art"'), lang);
 }
});
test('result: send button on the first screen, analysis before export options',()=>{
 for (const [lang, L] of Object.entries(LOCALES)) {
  const t = TESTS.find(x => x.id === 'shadow'), r = t.results[0].id;
  const ctx = {lang,L,t:makeT(L.ui),tests:TESTS,state:{...empty(),results:{shadow:{r,a:{},t:1}}},route:{name:'result',testId:'shadow',query:{}}};
  const h = result(ctx, t, ctx.state.results.shadow, null);
  const card = h.indexOf('class="rcard'), quick = h.indexOf('hero-send'), save = h.indexOf('data-action="save-image"');
  const summary = h.indexOf('class="rsec rsec-summary"'), panel = h.indexOf('result-share-panel');
  // One tap to send from the first screen; the full analysis still comes before the export options.
  assert.ok(card > 0 && card < quick && quick < summary && summary < panel && panel < save, lang);
  assert.equal((h.match(/data-action="native-share"/g) || []).length, 1, lang);
  assert.ok(h.includes(L.ui.result.sendFriend), lang);
 }
});
test('reveal: first result explains saved results, later results announce analysis',()=>{
 for (const [lang, L] of Object.entries(LOCALES)) {
  const t = TESTS.find(x => x.id === 'shadow'), r = t.results[0].id;
  const one = {lang,L,t:makeT(L.ui),tests:TESTS,state:{...empty(),results:{shadow:{r,a:{},t:1}}}};
  const first = reveal(one, t, r, null, true);
  assert.ok(first.includes(L.ui.result.firstChar) && first.includes(L.ui.result.firstCharSub), lang);
  const two = {...one, state:{...one.state, results:{...one.state.results, love:{r:TESTS.find(x=>x.id==='love').results[0].id,a:{},t:2}}}};
  const later = reveal(two, t, r, null, true);
  assert.ok(later.includes(L.ui.result.newChar) && !later.includes(L.ui.result.firstCharSub), lang);
 }
});
test('raster source is local; undiscovered characters remain silhouettes',()=>{
 const a={body:'bean',image:'/art/example.webp'};
 assert.match(characterSVG(a),/^<img /);
 assert.match(characterSVG(a,{silhouette:true}),/^<svg /);
 assert.match(characterSVG(a,{forceVector:true}),/^<svg /);
 assert.match(characterSVG({...a,image:'https://example.com/a.png'}),/^<svg /);
 assert.match(characterSVG({...a,image:'//example.com/a.png'}),/^<svg /);
});
test('all result cards: simulated canvas bounds in both formats and five languages',async()=>{
 const originalDoc=globalThis.document, originalImg=globalThis.Image;
 const draws=[];
 const g={addColorStop(){}};
 const ctx={font:'600 30px sans-serif',textAlign:'left',fillStyle:'',strokeStyle:'',
  measureText(s){const size=Number(this.font.match(/(\d+)px/)?.[1]||30);return {width:[...s].reduce((n,c)=>n+(c.charCodeAt(0)>255?1:.58)*size,0)}},
  fillText(s,x,y){draws.push({s,x,y,size:Number(this.font.match(/(\d+)px/)?.[1]||30),width:this.measureText(s).width,align:this.textAlign})},
  createLinearGradient(){return g},createRadialGradient(){return g},fillRect(){},beginPath(){},moveTo(){},arcTo(){},closePath(){},fill(){},stroke(){},lineTo(){},drawImage(){}};
 globalThis.document={fonts:{ready:Promise.resolve()},createElement(){return {width:0,height:0,getContext:()=>ctx}}};
 globalThis.Image=class {naturalWidth=200;naturalHeight=220;set src(v){queueMicrotask(()=>this.onload())}};
 try {
  for(const [lang,L] of Object.entries(LOCALES)) for(const t of TESTS) for(const r of t.results) for(const format of ['feed','story']){
   draws.length=0;const T=L.tests[t.id],R=T.r[r.id];
   const cv=await drawResultCard({lang,cat:t.cat,format,svg:characterSVG(r.art),testTitle:T.title,catName:L.ui.topics.personality,name:R.name,line:R.line,score:t.kind==='quiz'?'12 / 12':null,tagline:'Meet your other self.',host:'mindpop.pages.dev',cta:'MindPop'});
   assert.equal(cv.width,1080);
   assert.equal(cv.height,format==='feed'?1350:1920);
   for(const d of draws) assert.ok(d.y<=cv.height-25 && d.y>=0,`${lang} ${t.id} ${r.id}: ${d.s} out of canvas at ${d.y}`);
  }
 } finally {globalThis.document=originalDoc;globalThis.Image=originalImg}
});
test('user manual image: 15 rows of art and text stay inside the canvas, even with the longest text',async()=>{
 const originalDoc=globalThis.document, originalImg=globalThis.Image;
 const texts=[], images=[];
 const g={addColorStop(){}};
 const ctx={font:'600 30px sans-serif',textAlign:'left',fillStyle:'',
  measureText(s){const size=Number(this.font.match(/(\d+)px/)?.[1]||30);return {width:[...s].reduce((n,c)=>n+(c.charCodeAt(0)>255?1:.58)*size,0)}},
  fillText(s,x,y){texts.push({s,y})},drawImage(img,x,y,w,h){images.push({x,y,w,h})},
  createLinearGradient(){return g},fillRect(){},beginPath(){},moveTo(){},arcTo(){},closePath(){},fill(){}};
 globalThis.document={fonts:{ready:Promise.resolve()},createElement(){return {width:0,height:0,getContext:()=>ctx}}};
 globalThis.Image=class {naturalWidth=200;naturalHeight=220;set src(v){queueMicrotask(()=>this.onload())}};
 try {
  const svg=characterSVG(TESTS[0].results[0].art);
  for(const [name,line] of [['Short','One line.'],['水'.repeat(40),'字'.repeat(120)]]){
   texts.length=0;images.length=0;
   const rows=Array.from({length:15},(_,i)=>({test:'Test '+i,result:name,line,score:i%3?'':'7/12',svg}));
   const cv=await drawHistoryCard({lang:'ja',eyebrow:'取扱注意',title:'わたしの取扱説明書',sub:'15個のテストでわかった、わたしの扱い方。',note:'Only real results.',rows,host:'mindpop.pages.dev'});
   assert.equal(images.length,15);
   for(const im of images) assert.ok(im.x>=0 && im.x+im.w<=cv.width && im.y>=0 && im.y+im.h<=cv.height,'art inside the canvas');
   for(const t of texts) assert.ok(t.y>0 && t.y<=cv.height-25,`${t.s.slice(0,12)} out of canvas at ${t.y}`);
   assert.ok(texts.some(t=>t.s===line)||texts.some(t=>t.s.endsWith('…')),'one-liner drawn');
  }
 } finally {globalThis.document=originalDoc;globalThis.Image=originalImg}
});
test('existing personality outcomes show actual answer counts without changing the score',()=>{
 for(const [lang,L] of Object.entries(LOCALES)){
  const t=TESTS.find(t=>t.id==='shadow'),rid=t.results[0].id;
  const a=Object.fromEntries(t.questions.map(q=>[q.id,Object.keys(q.c)[0]]));
  const totals=Object.fromEntries(t.results.map(r=>[r.id,0]));
  for(const q of t.questions) totals[q.c[a[q.id]]]++;
  const winner=t.results.reduce((r,x)=>totals[x.id]>totals[r.id]?x:r).id;
  const entry={r:winner,a,t:1};
  const ctx={lang,L,t:makeT(L.ui),tests:TESTS,state:{...empty(),results:{shadow:entry}},route:{name:'result',testId:'shadow',query:{}}};
  const h=result(ctx,t,entry,{totals,tied:[winner]});
  assert.ok(h.includes('class="answer-pattern"'),lang);
  for(const count of Object.values(totals))assert.ok(h.includes(count+'/'+t.questions.length),lang);
  assert.ok(!h.includes('discovery.answerCounts'),lang);
 }
});

test('my results export is available after one test without invented aggregate traits',()=>{
 for(const [lang,L] of Object.entries(LOCALES)){
  const t=TESTS.find(t=>t.id==='brain');const ctx={lang,L,t:makeT(L.ui),tests:TESTS,state:{...empty(),results:{brain:{r:t.results[0].id,s:0,a:{},t:1}}},route:{name:'collection',query:{}}};
  const h=collection(ctx);assert.ok(h.includes('data-action="save-profile"') && h.includes('result-record'));assert.ok(!h.includes('profile-locked')&&!h.includes('tbars')&&!h.includes('me.note'),lang);
 }
});

test('each test has a distinct visible hook and editorial note in all five locales',()=>{
 for (const [lang,L] of Object.entries(LOCALES)){
  assert.equal(new Set(TESTS.map(t=>L.tests[t.id].siteHook)).size,TESTS.length,lang);
  for(const t of TESTS){
   assert.ok(L.tests[t.id].editorialReview, lang+'/'+t.id);
   const context={lang,L,t:makeT(L.ui),tests:TESTS,state:empty(),route:{name:'intro',testId:t.id,query:{}}};
   assert.ok(intro(context,null).includes(esc(L.tests[t.id].siteHook)),lang+'/'+t.id);
  }
  assert.match(L.tests.brain.q.q3.exp,/1\/3/);
  assert.ok(L.tests.love.q.profile12.prompt);
 }
});
test('editorial evidence quotes only submitted answers and leaves old incomplete data alone',()=>{
 const shadow=TESTS.find(t=>t.id==='shadow');
 const q=shadow.questions[0], c=Object.keys(q.c)[0], entry={r:q.c[c],a:{[q.id]:c}};
 assert.deepEqual(editorialEvidence(shadow,entry,null),[]);
 assert.deepEqual(editorialEvidence(shadow,entry,{totals:{[entry.r]:1}}),[q]);
 assert.deepEqual(editorialEvidence(shadow,{...entry,a:{}},{totals:{[entry.r]:1}}),[]);
 const story=TESTS.find(t=>t.id==='novel');
 const ends=[story.questions[0],story.questions.at(-1)];
 assert.deepEqual(editorialEvidence(story,{a:Object.fromEntries(ends.map(x=>[x.id,Object.keys(x.c)[0]]))},{totals:{}}),ends);
});
