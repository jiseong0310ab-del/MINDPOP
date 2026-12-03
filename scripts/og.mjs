// Build 1200×630 localized social previews using the existing character renderer.
// Development-only Playwright; no API and no browser dependency at runtime.
import { chromium } from 'playwright';
import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadContent } from './content.mjs';
import { characterSVG } from '../src/app/character.js';
import { CATS } from '../src/app/config.js';
import { esc } from '../src/app/views/common.js';
const {TESTS,LOCALES,ART_FILES}=await loadContent(fileURLToPath(new URL('../',import.meta.url)));
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:1200,height:630},deviceScaleFactor:1});
 async function render(lang,test,file){
  const L=LOCALES[lang], T=test?L.tests[test.id]:null,c=test?CATS[test.cat]:null;
  const dark=!!c?.dark, accent=c?.c1||'#7656ff', bg=c?.bg||'#e9e3ff', ink=dark?'#f8f4ff':'#211933';
  const title=T?.title||L.ui.meta.homeTitle;
  const sub=T?.hook||L.ui.meta.homeDesc;
  const artFor=async(t,i)=>{
   if(t.cover.image){const ext=t.cover.image.split('.').pop().toLowerCase();const mime=ext==='jpg'||ext==='jpeg'?'jpeg':ext;const data=ART_FILES.get(t.cover.image.slice(5)) || await readFile(path.join('static',t.cover.image));return '<img alt="" src="data:image/'+mime+';base64,'+data.toString('base64')+'">';}
   return characterSVG(t.cover,{forceVector:true,uid:'og'+i});
  };
  const art=test?await artFor(test,1):(await Promise.all(TESTS.slice(0,4).map(artFor))).join('');
  await page.setContent('<!doctype html><html lang="'+esc(lang)+'"><meta charset="utf-8"><style>*{box-sizing:border-box}body{margin:0;font-family:Arial,"Noto Sans CJK KR","Noto Sans CJK JP","Noto Sans CJK SC",sans-serif;background:'+bg+';color:'+ink+'}main{height:630px;padding:58px 64px;display:grid;grid-template-columns:630px 1fr;gap:12px;position:relative;overflow:hidden}main:before{content:"";position:absolute;inset:18px;border:1px solid '+(dark?'#ffffff33':'#21193322')+';border-radius:30px;pointer-events:none}.logo{font-size:38px;font-weight:900;letter-spacing:-2px}.logo b{color:'+accent+'}.tag{margin:42px 0 10px;font-size:17px;font-weight:bold;letter-spacing:3px;color:'+(dark?'#d8ccff':'#675280')+'}h1{margin:0;font-weight:850;font-size:55px;line-height:1.18;letter-spacing:-1.7px;overflow-wrap:anywhere}p{margin:22px 0;font-size:23px;line-height:1.4;opacity:.85}footer{position:absolute;bottom:55px;left:64px;font-size:19px;font-weight:bold}.art{display:grid;align-content:center;justify-content:center;position:relative;isolation:isolate}.art:before{content:"";position:absolute;width:400px;height:400px;border-radius:50%;background:'+accent+';opacity:.25;left:50%;top:50%;transform:translate(-50%,-50%);z-index:-1}.art svg,.art img{display:block;width:415px;height:456px;object-fit:contain}.cast{grid-template-columns:190px 190px;gap:0}.cast svg,.cast img{width:190px;height:209px;object-fit:contain}</style><main><div><div class="logo">mind<b>pop.</b></div><div class="tag">MEET YOUR OTHER SELF</div><h1>'+esc(title)+'</h1><p>'+esc(sub)+'</p></div><div class="art '+(test?'':'cast')+'">'+art+'</div><footer>FREE · MINDPOP</footer></main></html>');
  await page.evaluate(async()=>{await document.fonts.ready;const h=document.querySelector('h1'),p=document.querySelector('main p'),f=document.querySelector('footer');for(let size=55;size>30&&p.getBoundingClientRect().bottom>f.getBoundingClientRect().top-20;size-=2)h.style.fontSize=size+'px';if(p.getBoundingClientRect().bottom>f.getBoundingClientRect().top-12){p.style.fontSize='19px';p.style.display='-webkit-box';p.style.webkitLineClamp='3';p.style.webkitBoxOrient='vertical';p.style.overflow='hidden';}});
  await page.screenshot({path:file});
 }
 await mkdir('static/og',{recursive:true});
 await render('en',null,'static/og/default.png');
 for(const lang of Object.keys(LOCALES)){
  await mkdir('static/og/'+lang,{recursive:true});
  await render(lang,null,'static/og/'+lang+'/home.png');
  for(const t of TESTS)await render(lang,t,'static/og/'+lang+'/'+t.id+'.png');
 }
 console.log('Generated '+(1+Object.keys(LOCALES).length*(TESTS.length+1))+' social PNGs');
}finally{await browser.close();}
