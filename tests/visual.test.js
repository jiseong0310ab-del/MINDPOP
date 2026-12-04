import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { loadContent } from '../scripts/content.mjs';
import { home, testsPage } from '../src/app/views/pages.js';
import { collection } from '../src/app/views/collection.js';
import { resultCard } from '../src/app/views/result.js';
import { makeT } from '../src/app/views/common.js';
import { empty } from '../src/app/store.js';
import { characterSVG } from '../src/app/character.js';
import { drawResultCard, drawProfileCard } from '../src/app/card.js';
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
  for(const cat of ['brain','shadow','love','ambition','identity']) {
   assert.equal(d.includes('id="h-'+cat+'"'),TESTS.some(t=>t.cat===cat));
  }
  for(const t of TESTS) for(const r of t.results) {
   const html=resultCard(ctx,t,r.id,t.kind==='quiz'?r.min:null);
   assert.ok(html.includes('rcard-edition')); assert.ok(html.includes('MINDPOP')||html.includes('MEET YOUR OTHER SELF'));
  }
 });
}
test('home numbers match what the page shows',()=>{
 for (const [lang, L] of Object.entries(LOCALES)) {
  const ctx = {lang,L,t:makeT(L.ui),tests:TESTS,state:empty(),route:{name:'home',query:{}}};
  const h = home(ctx);
  // Every catalog number on the page is unique (the lead feature used to say 01 as well).
  const nums = [...h.matchAll(/class="(?:lead-number|poster-no)">(\d+)</g)].map(m => m[1]);
  assert.equal(nums.length, TESTS.length, lang);
  assert.equal(new Set(nums).size, nums.length, lang + ': duplicate catalog numbers ' + nums);
  // The second section's subtitle counts the cards in that section, not the whole catalog.
  const more = h.split('more-grid')[1] || '';
  const n = (more.match(/class="tcard /g) || []).length;
  if (n) assert.ok(h.includes(ctx.t('home.moreSub', { n })), lang);
  for (const key of ['featuredSub', 'moreSub']) assert.doesNotMatch(L.ui.home[key].replace('{n}', ''), /\d|four|四/, lang + ' ' + key + ' hard-codes a count');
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
   const cv=await drawResultCard({lang,cat:t.cat,format,svg:characterSVG(r.art),testTitle:T.title,catName:L.ui.cat[t.cat].name,name:R.name,line:R.line,score:t.kind==='quiz'?'12 / 12':null,tagline:'Meet your other self.',host:'mindpop.pages.dev',cta:'MindPop'});
   assert.equal(cv.width,1080);
   assert.equal(cv.height,format==='feed'?1350:1920);
   for(const d of draws) assert.ok(d.y<=cv.height-25 && d.y>=0,`${lang} ${t.id} ${r.id}: ${d.s} out of canvas at ${d.y}`);
  }
 } finally {globalThis.document=originalDoc;globalThis.Image=originalImg}
});
test('profile card: 15 characters stay clear of the count line even with the longest text',async()=>{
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
  for(const [title,sub] of [['Short','One line.'],['水'.repeat(30),'字'.repeat(200)]]){
   texts.length=0;images.length=0;
   const cv=await drawProfileCard({lang:'ja',title,level:'Level',sub,kws:['a','b','c'],svgs:Array(15).fill(svg),host:'mindpop.pages.dev',tagline:'Meet your other self.',n:15,total:15});
   assert.equal(images.length,15);
   const count=texts.find(t=>t.s==='15 / 15');
   assert.ok(count,'count line drawn');
   for(const im of images){
    assert.ok(im.x>=0 && im.x+im.w<=cv.width,'character inside the card horizontally');
    assert.ok(im.y+im.h<=count.y-30,`character bottom ${Math.round(im.y+im.h)} overlaps the count line at ${count.y}`);
   }
  }
 } finally {globalThis.document=originalDoc;globalThis.Image=originalImg}
});
