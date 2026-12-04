// Optional real-browser smoke tests. Run after npm run build and installing Playwright.
import { chromium, webkit } from 'playwright';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import { mkdir } from 'node:fs/promises';
import { TESTS } from '../content/tests/index.js';
import { LANG_CODES } from '../src/app/config.js';
import jaUI from '../content/locales/ja/ui.js';
const port=8765, origin='http://127.0.0.1:'+port;
const server=spawn(process.execPath,['scripts/serve.mjs',String(port)],{stdio:'ignore'});
const ids = TESTS.map(test => test.id);
const engines=(process.env.QA_BROWSERS||'chromium,webkit').split(',');
const errors=[];
try {
  for(let i=0;i<100;i++){try{if((await fetch(origin+'/ko/')).ok)break;}catch{}await sleep(100);if(i===99)throw Error('Preview server did not start');}
  await mkdir('qa/screenshots',{recursive:true});
  for(const [name,type] of [['chromium',chromium],['webkit',webkit]].filter(([n])=>engines.includes(n))) {
    const browser=await type.launch({headless:true});
    try{
      const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,reducedMotion:'reduce'});
      const page=await context.newPage();
      page.on('pageerror',e=>errors.push(name+': '+e.message));
      const ready=async()=>{await page.locator('#main .page').waitFor({state:'visible'});await page.waitForFunction(()=>!document.documentElement.classList.contains('booting'));};
      const visit=async(p)=>{const res=await page.goto(origin+p);assert.equal(res.status(),200,p);await ready();};
      const noOverflow=async()=>{assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Horizontal overflow at '+page.url());};
      // Cards side by side must have artwork of the same height.
      const evenRows=async(where)=>{const uneven=await page.evaluate(()=>[...document.querySelectorAll('.discovery-grid')].some(g=>{const rows={};for(const c of g.querySelectorAll(':scope>.tcard')){const a=c.querySelector('.tcard-art').getBoundingClientRect();(rows[Math.round(a.top)]??=new Set()).add(Math.round(a.height));}return Object.values(rows).some(s=>s.size>1);}));assert.ok(!uneven,'Card artwork heights differ within a row at '+where);};
      for(const width of [375,390,430,1280]){
        await page.setViewportSize({width,height:844});
        for(const lang of LANG_CODES){await visit('/'+lang+'/');await noOverflow();await evenRows(width+' '+lang);assert.equal(await page.locator('.lead-feature').count(),1);assert.ok(await page.locator('.tcard').count()>=ids.length-1);}
      }
      await page.setViewportSize({width:390,height:844});
      await visit('/ko/');await page.screenshot({path:'qa/screenshots/'+name+'-home.png',fullPage:true});
      // Resume exactly the same question after refresh and changing language.
      await visit('/ko/tests/brain/play');
      await page.locator('.choice').first().click();
      await page.locator('.play-main[data-q="q2"]').waitFor();
      await page.reload();await ready();
      await page.locator('.play-main[data-q="q2"]').waitFor();
      await page.locator('select[data-action="lang"]').selectOption('ja');
      await page.waitForURL('**/ja/tests/brain/play');
      await page.locator('.play-main[data-q="q2"]').waitFor();
      // The page shell (skip link, tab bar label) follows the new language too.
      assert.equal(await page.locator('.skip').textContent(), jaUI.nav.skip);
      assert.equal(await page.locator('#tabbar').getAttribute('aria-label'), jaUI.nav.main);
      await page.locator('[data-action="back"]').click();
      await page.locator('.play-main[data-q="q1"]').waitFor();
      assert.equal(await page.locator('.choice').first().getAttribute('aria-pressed'),'true');
      await page.locator('.choice').first().click();
      await page.locator('.play-main[data-q="q2"]').waitFor();
      // Complete every catalog test and verify actual PNG decoding in both ratios.
      for(const {id, questions} of TESTS){
        await visit('/ko/tests/'+id+'/play');
        for(let i=0;i<questions.length;i++){
          const q=page.locator('.play-main[data-q]');
          if(!await q.count())break;
          const before=await q.getAttribute('data-q');
          const readyButton = page.locator('[data-action="mem-ready"]');
          if (await readyButton.count()) await readyButton.click();
          await page.locator('.choice').first().click();
          await page.waitForFunction(old=>!document.querySelector('.play-main[data-q]')||document.querySelector('.play-main[data-q]').dataset.q!==old,before);
        }
        await page.waitForURL('**/tests/'+id+'/result');
        await page.locator('.rcard').waitFor();
        if(await page.locator('.reveal-go').count())await page.locator('.reveal-go').click();
        await noOverflow();
        if(id==='shadow')await page.screenshot({path:'qa/screenshots/'+name+'-result.png',fullPage:true});
        for(const [format,height] of [['feed',1350],['story',1920]]){
          await page.locator('[data-action="save-image"][data-format="'+format+'"]').click();
          await page.locator('.modal-img').waitFor();
          const dims=await page.locator('.modal-img').evaluate(async img=>{await img.decode();return [img.naturalWidth,img.naturalHeight]});
          assert.deepEqual(dims,[1080,height]);
          await page.locator('[data-action="close-modal"]').click();
        }
        const result=await page.evaluate(id=>JSON.parse(localStorage.getItem('mindpop:v2')).results[id],id);
        const query='?r='+encodeURIComponent(result.r)+(result.s==null?'':'&s='+result.s);
        const friend=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
        try{const other=await friend.newPage();await other.goto(origin+'/en/tests/'+id+'/'+query);await other.locator('.shared-card').waitFor();assert.equal(await other.locator('.choice').count(),0);}finally{await friend.close();}
      }
      await visit('/ko/collection/');assert.equal(await page.locator('.slot.is-got').count(),ids.length);await noOverflow();
      await page.screenshot({path:'qa/screenshots/'+name+'-collection.png',fullPage:true});
      await page.locator('[data-action="save-profile"]').click();
      await page.locator('.modal-img').evaluate(img => img.decode());
      await page.locator('[data-action="close-modal"]').click();
      await visit('/ko/tests/brain/?r=unknown-result');
      await page.locator('.notice[role="status"]').waitFor();
      assert.equal(await page.locator('.shared-card').count(), 0);

      // Asking to retake opens the introduction. Only entering play starts a run.
      await visit('/ko/tests/love/result');
      await page.evaluate(() => {
        window.starts = 0;
        window.addEventListener('mindpop:event', event => {
          if (event.detail.name === 'test_start') window.starts++;
        });
      });
      await page.locator('[data-action="retake"]').click();
      await page.locator('.page-intro').waitFor();
      assert.equal(await page.evaluate(() => window.starts), 0);
      await page.locator('[data-action="start"]').click();
      await page.locator('.play-main').waitFor();
      assert.equal(await page.evaluate(() => window.starts), 1);

      // New pages start at the top; Back returns to the same spot in a long list.
      await visit('/ko/tests/');
      const listCard = page.locator('#main a.tcard').nth(7);
      await listCard.scrollIntoViewIfNeeded();
      const listY = await page.evaluate(() => scrollY);
      assert.ok(listY > 0);
      await listCard.click();
      await page.locator('.page-intro').waitFor();
      assert.equal(await page.evaluate(() => scrollY), 0);
      await page.goBack();
      await page.locator('#main a.tcard').first().waitFor();
      assert.ok(Math.abs(await page.evaluate(() => scrollY) - listY) <= 2, 'scroll position restored on Back');

      await visit('/ko/privacy/');
      page.once('dialog', dialog => dialog.accept());
      await page.locator('[data-action="clear-data"]').click();
      await visit('/ko/collection/');
      assert.equal(await page.locator('.slot.is-got').count(), 0);
      assert.deepEqual(errors,[]);
      await context.close();
      console.log(name+': mobile layouts, '+LANG_CODES.length+' locales, '+ids.length+' tests, resume, PNGs, sharing and collection passed');
    }finally{await browser.close();}
  }
}finally{server.kill();}
