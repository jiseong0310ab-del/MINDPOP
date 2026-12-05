// Optional real-browser smoke tests. Run after npm run build and installing Playwright.
import { chromium, webkit } from 'playwright';
import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import { mkdir } from 'node:fs/promises';
import { TESTS } from '../content/tests/index.js';
import { LANG_CODES } from '../src/app/config.js';
import jaUI from '../content/locales/ja/ui.js';
import { SITE } from '../src/app/config.js';
import { ALLOWED } from '../src/app/analytics-schema.js';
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
      const visit=async(p)=>{const res=await page.goto(origin+p,{waitUntil:'domcontentloaded',timeout:60000});assert.equal(res.status(),200,p);await ready();};
      const noOverflow=async()=>{assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Horizontal overflow at '+page.url());};
      // Cards side by side must have artwork of the same height.
      const evenRows=async(where)=>{const uneven=await page.evaluate(()=>[...document.querySelectorAll('.discovery-grid')].some(g=>{const rows={};for(const c of g.querySelectorAll(':scope>.tcard')){const a=c.querySelector('.tcard-art').getBoundingClientRect();(rows[Math.round(a.top)]??=new Set()).add(Math.round(a.height));}return Object.values(rows).some(s=>s.size>1);}));assert.ok(!uneven,'Card artwork heights differ within a row at '+where);};
      for(const width of [320,375,390,430,1280]){
        await page.setViewportSize({width,height:844});
        for(const lang of LANG_CODES){await visit('/'+lang+'/');await noOverflow();await evenRows(width+' '+lang);assert.equal(await page.locator('.lead-feature').count(),1);assert.ok(await page.locator('.tcard').count()>=ids.length-1);}
      }
      // One task per screen: in Safari's visible area on small iPhones (toolbars shown), each
      // page's main button sits above the tab bar, and a question shows all its answers.
      const shadowFirst=TESTS.find(t=>t.id==='shadow').results[0].id;
      const inView=async(sel,what)=>{const r=await page.evaluate(sel=>{const e=document.querySelector(sel);if(!e)return null;const b=e.getBoundingClientRect();const tb=document.querySelector('#tabbar');const limit=tb&&getComputedStyle(tb).display!=='none'?tb.getBoundingClientRect().top:innerHeight;return {bottom:b.bottom,limit};},sel);assert.ok(r,what+': '+sel+' missing');assert.ok(r.bottom<=r.limit+1,what+': '+sel+' ends at '+Math.round(r.bottom)+', below '+Math.round(r.limit));};
      for(const [w,h] of [[375,553],[390,664]]){
        await page.setViewportSize({width:w,height:h});
        for(const lang of LANG_CODES){
          const at=w+'×'+h+' '+lang;
          await visit('/'+lang+'/?ads=preview');await inView('.lead-cta','home '+at);
          assert.ok(await page.locator('.lead-feature').evaluate(e=>e.compareDocumentPosition(document.querySelector('[data-ad="home-native"]')) & Node.DOCUMENT_POSITION_FOLLOWING));
          assert.equal(await page.locator('main [data-ad="home-native"]').count(),1);
          await visit('/'+lang+'/tests/shadow/');await inView('[data-action="start"]','intro '+at);
          await noOverflow();
          // Since #38 the intro names each type and links to its profile instead of opening a spoiler.
          const teaser=page.locator('.profile-options-types .possible-teaser').first();
          assert.equal(await teaser.count(),1);
          assert.match(await teaser.locator('a').getAttribute('href'),new RegExp('^/'+lang+'/profiles/shadow/'));
          await visit('/'+lang+'/tests/shadow/?r='+shadowFirst);await inView('[data-action="start"]','shared link '+at);
          await visit('/'+lang+'/tests/shadow/play');await inView('.choice:last-child','question '+at);
          assert.ok(await page.locator('.choice').first().evaluate(e=>e.getBoundingClientRect().height>=44));
          await page.evaluate(()=>localStorage.removeItem('mindpop:v2'));
        }
      }
      await visit('/ko/tests/novel/');
      assert.ok(await page.locator('.profile-options-plain li').count()>0);
      assert.equal(await page.locator('.profile-options-plain summary, .profile-options-plain .possible-caret').count(),0);
      assert.ok(!(await page.locator('main').innerText()).includes('cat.identity.name'));
      // An empty supplier frame on question one must not strand the play footer.
      const adPage = await browser.newPage({ viewport: { width:390, height:844 }, reducedMotion:'reduce' });
      try {
        await adPage.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
        let wrappers = 0;
        await adPage.route('**/*', async route => {
          const url = new URL(route.request().url());
          if (url.origin === origin) {
            if (url.pathname.startsWith('/ad-review-frames/')) wrappers++;
            return route.continue();
          }
          if (url.hostname !== 'bicea.org') return route.abort();
          const tag = wrappers === 1
            ? `document.write('<iframe src="https://bicea.org/empty" width="320" height="50"></iframe>')`
            : 'document.body.appendChild(document.createElement("canvas"))';
          return url.pathname === '/empty'
            ? route.fulfill({contentType:'text/html',body:'<body></body>'})
            : route.fulfill({contentType:'application/javascript',body:tag});
        });
        await adPage.goto(origin+'/ko/tests/love/play');
        await adPage.locator('[data-ad-state="provider-frame"]').waitFor();
        await adPage.clock.setFixedTime(new Date(Date.now()+31000));
        await adPage.locator('[data-choice]').first().click();
        await adPage.locator('[data-ad-state="content"]').waitFor();
        await adPage.locator('[data-choice]').first().click();
        await adPage.locator('.play-main[data-q="profile3"]').waitFor();
        assert.equal(wrappers,2);
      } finally { await adPage.close(); }

      // Relationship edition: all 15 prompts, five locales, four visible viewport sizes.
      // Choosing 'a' throughout makes every base axis 2:2, exercising all three tiebreakers.
      const loveContext = await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,reducedMotion:'reduce'});
      try {
        const lp = await loveContext.newPage();
        lp.on('pageerror',e=>errors.push(name+': love '+e.message));
        for(const [w,h] of [[375,553],[390,664],[430,740],[390,844]]) {
          await lp.setViewportSize({width:w,height:h});
          for(const lang of LANG_CODES) {
            await lp.goto(origin+'/'+lang+'/');
            await lp.evaluate(()=>localStorage.removeItem('mindpop:v2'));
            await lp.goto(origin+'/'+lang+'/tests/love/play',{waitUntil:'domcontentloaded'});
            for(let i=1;i<=15;i++) {
              const qid='profile'+i;
              await lp.locator('.mode-love-scene .play-main[data-q="'+qid+'"]').waitFor();
              const bounds=await lp.evaluate(()=>{
                const last=document.querySelector('.love-choices .choice:last-child');
                const tab=document.querySelector('#tabbar');
                return {bottom:last.getBoundingClientRect().bottom,limit:tab&&getComputedStyle(tab).display!=='none'?Math.min(innerHeight,tab.getBoundingClientRect().top):innerHeight,width:document.documentElement.scrollWidth,viewport:innerWidth,font:getComputedStyle(last).fontSize};
              });
              assert.ok(bounds.bottom<=bounds.limit+1,'Love '+lang+' '+w+'×'+h+' '+qid+' bottom '+bounds.bottom+' > '+bounds.limit);
              assert.ok(bounds.width<=bounds.viewport+1,'Love horizontal overflow '+lang+' '+qid);
              assert.equal(bounds.font,'16px');
              assert.equal(await lp.locator('.love-choices .choice').count(),2);
              assert.equal(await lp.locator('.love-message').count(),[2,3,8,9,11,12].includes(i)?1:0);
              const situationMoods={1:'afterglow',4:'weekend',5:'concert',6:'walk',7:'celebrate',10:'distance',13:'tomorrow',14:'moving',15:'photos'};
              if(situationMoods[i]) {
                const situation=lp.locator('.love-situation');
                assert.equal(await situation.getAttribute('data-mood'),situationMoods[i]);
                assert.ok(await situation.locator('.love-scene-prop svg').isVisible(),'Missing scene prop '+qid);
                assert.equal(await situation.locator('img').count(),i===1?1:0);
                if(i===1) {
                  const cameo=situation.locator('img');
                  assert.equal(await cameo.getAttribute('src'),'/art/love/cover.webp');
                  assert.equal(await cameo.evaluate(e=>getComputedStyle(e).objectFit),'contain');
                  if(h>600) assert.ok(await cameo.evaluate(async e=>{await e.decode();return e.naturalWidth>0;}));
                }
                if(lang==='ko'&&w===390&&h===844) await lp.screenshot({path:'qa/screenshots/'+name+'-love-situation-'+qid+'.png'});
                if(lang==='ko'&&w===375&&h===553&&i===15) await lp.screenshot({path:'qa/screenshots/'+name+'-love-situation-compact.png'});
              }
              assert.equal(await lp.locator('.play-main img[src*="pair-"]').count(),0);
              // Since #38 tie-breakers continue the overall count (e.g. 13/15) instead of restarting at 1/3.
              if(i>12) { const m=(await lp.locator('.pcount').textContent()).match(/(\d+)\s*\/\s*(\d+)/); assert.ok(m && Number(m[2])>12 && Number(m[1])>12); }
              if(lang==='ko'&&w===390&&h===844&&[1,3,13].includes(i)) await lp.screenshot({path:'qa/screenshots/'+name+'-love-'+qid+'.png'});
              if(lang==='ko'&&w===375&&i===3) await lp.screenshot({path:'qa/screenshots/'+name+'-love-compact.png'});
              if(lang==='en'&&w===390&&h===844&&i===12) await lp.screenshot({path:'qa/screenshots/'+name+'-love-english-long.png'});
              await lp.keyboard.press('1');
            }
            await lp.waitForURL('**/tests/love/result');
          }
        }
      } finally { await loveContext.close(); }
      // Normal-motion selection screenshot, isolated from the reduced-motion layout matrix.
      const motionContext=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,reducedMotion:'no-preference'});
      try {
        const mp=await motionContext.newPage();
        await mp.goto(origin+'/ko/tests/love/play');
        for(const i of [1,2]) {
          await mp.locator('.play-main[data-q="profile'+i+'"] .choice').first().click();
        }
        await mp.locator('.play-main[data-q="profile3"]').waitFor();
        await mp.clock.install();
        await mp.clock.pauseAt(new Date(Date.now()+1000));
        await mp.locator('.play-main[data-q="profile3"] .choice').first().evaluate(b=>b.click());
        await mp.locator('.love-feedback').waitFor();
        await mp.clock.runFor(230);
        await mp.screenshot({path:'qa/screenshots/'+name+'-love-selected.png',animations:'disabled'});
        await mp.clock.runFor(100);
        await mp.locator('.play-main[data-q="profile4"]').waitFor();
      } finally { await motionContext.close(); }
      await page.setViewportSize({width:390,height:844});
      await visit('/ko/');await page.screenshot({path:'qa/screenshots/'+name+'-home.png',fullPage:true});
      // Exercise profile navigation in a separate tab, including real browser Back.
      // Keep the long-running completion suite on its own page (WebKit can stall on a
      // cross-document navigation immediately after restoring a history entry).
      const profilePage=await context.newPage();
      profilePage.on('pageerror',e=>errors.push(name+': '+e.message));
      try {
        const response=await profilePage.goto(origin+'/ko/profiles/',{waitUntil:'domcontentloaded',timeout:60000});
        assert.equal(response.status(),200);
        await profilePage.locator('.topic-links a[href$="topic=love"]').click();
        await profilePage.locator('.topic-grid .topic-card').first().waitFor();
        assert.equal(await profilePage.locator('.topic-grid .topic-card').count(),13);
        await profilePage.locator('.topic-grid .topic-card').first().click();
        await profilePage.locator('.profile-title').waitFor();
        assert.ok((await profilePage.locator('.page-head .btn-primary').getAttribute('href')).endsWith('/love/play'));
        await profilePage.goBack({waitUntil:'commit'});
        await profilePage.locator('.topic-grid').first().waitFor();
        assert.ok(profilePage.url().endsWith('/profiles/?topic=love'));
      } finally { await profilePage.close(); }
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
        for(let i=0;i<questions.length+(id==='love'?3:0);i++){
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
        if(id==='shadow'){
          await page.screenshot({path:'qa/screenshots/'+name+'-result.png',fullPage:true});
          // Reload after each resize: WebKit sizes svh units when the page loads.
          for(const [w,h] of [[375,553],[390,664]]){await page.setViewportSize({width:w,height:h});await page.reload();await ready();await inView('.rcard-name','result '+w+'×'+h);assert.ok(await page.locator('.rsec-summary').count());assert.equal(await page.locator('[data-action="native-share"]').count(),1);await inView('.hero-send','share '+w+'×'+h);assert.ok(await page.locator('.share-main').evaluate(e=>e.compareDocumentPosition(document.querySelector('.rsec-summary')) & Node.DOCUMENT_POSITION_FOLLOWING));}
          await page.setViewportSize({width:390,height:844});await page.reload();await ready();
        }
        for(const [format,height] of [['feed',1350],['story',1920]]){
          await page.locator('[data-action="save-image"][data-format="'+format+'"]').click();
          await page.locator('.modal-img').waitFor();
          const dims=await page.locator('.modal-img').evaluate(async img=>{await img.decode();return [img.naturalWidth,img.naturalHeight]});
          assert.deepEqual(dims,[1080,height]);
          await page.locator('[data-action="close-modal"]').click();
        }
        const result=await page.evaluate(id=>JSON.parse(localStorage.getItem('mindpop:v2')).results[id],id);
        const query=result.s==null?'':'?s='+result.s;
        const friend=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
        try{const other=await friend.newPage();await other.goto(origin+'/en/share/'+id+'/'+result.r+'/'+query);await other.locator('.shared-card').waitFor();assert.equal(await other.locator('.choice').count(),0);}finally{await friend.close();}
      }
      // A friend opens a shared link in a fresh browser: the first HTML carries the test's
      // preview, the result is shown, the same test starts in one tap, and the funnel events
      // record a new visitor arriving by link. Nothing is sent anywhere (no endpoint).
      const charm=TESTS.find(t=>t.id==='charm'), rid=charm.results[0].id, sharedPath='/ko/share/charm/'+rid+'/';
      const firstHTML=await (await fetch(origin+sharedPath)).text();
      assert.ok(firstHTML.includes('<meta property="og:image" content="'+SITE.url+'/og/ko/charm/'+rid+'.jpg">'),'shared link HTML carries the result preview');
      assert.equal((await fetch(origin+'/og/ko/charm/'+rid+'.jpg')).status,200);
      const collectEvents=async p=>{await p.addInitScript(()=>{window.__events=[];addEventListener('mindpop:event',e=>window.__events.push(e.detail));});};
      const funnel=p=>p.evaluate(()=>window.__events.map(e=>[e.name,e.source||'',e.visitor||'',e.test||'']));
      {
        const friend=await browser.newContext({viewport:{width:390,height:844},isMobile:name==='chromium',hasTouch:true,reducedMotion:'reduce'});
        try{
          const other=await friend.newPage();
          const offsite=[];other.on('request',r=>{if(!r.url().startsWith(origin)||r.url().includes('/api/'))offsite.push(r.url());});
          await collectEvents(other);
          await other.goto(origin+sharedPath);await other.locator('.shared-card').waitFor();
          assert.equal(await other.locator('.choice').count(),0);
          await other.locator('[data-action="start"]').click();
          await other.locator('.play-main[data-q="q1"]').waitFor();
          assert.deepEqual((await funnel(other)).slice(0,4),[['visit','shared','new',''],['shared_link_open','shared','new','charm'],['test_start','shared','','charm'],['shared_link_test_start','shared','new','charm']]);
          assert.deepEqual(offsite,[],'no request leaves the site');
        }finally{await friend.close();}
      }
      // The sharer reopening their own link is a returning visitor, not a new friend.
      {
        const own=await context.newPage();
        try{await collectEvents(own);await own.goto(origin+sharedPath);await own.locator('.shared-card').waitFor();
          assert.deepEqual((await funnel(own)).slice(0,2),[['visit','shared','returning',''],['shared_link_open','shared','returning','charm']]);}
        finally{await own.close();}
      }

      await visit('/ko/collection/');assert.equal(await page.locator('.result-record').count(),ids.length);await noOverflow();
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

      // Operator switch on (a build with MINDPOP_ANALYTICS_ENDPOINT): events are sent with
      // coarse allowlisted fields only, and a browser marked with ?qa=1 sends nothing.
      {
        const out='qa/out/dist-analytics', port2=port+1, origin2='http://127.0.0.1:'+port2;
        execFileSync(process.execPath,['scripts/build.mjs','--out',out],{env:{...process.env,MINDPOP_ANALYTICS_ENDPOINT:'/api/event'},stdio:'ignore'});
        const server2=spawn(process.execPath,['scripts/serve.mjs',String(port2)],{stdio:'ignore',env:{...process.env,DIST_DIR:out}});
        const live=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
        try{
          for(let i=0;i<100;i++){try{if((await fetch(origin2+'/ko/')).ok)break;}catch{}await sleep(100);}
          // Automation counts as QA; pretend to be a person and capture what would be sent.
          await live.addInitScript(()=>{Object.defineProperty(Navigator.prototype,'webdriver',{get:()=>false});window.__sent=[];Navigator.prototype.sendBeacon=function(url,blob){window.__sent.push(blob.text().then(t=>[url,t]));return true;};});
          const lp=await live.newPage();
          const sent=()=>lp.evaluate(()=>Promise.all(window.__sent));
          await lp.goto(origin2+sharedPath);await lp.locator('.shared-card').waitFor();
          await lp.locator('[data-action="start"]').click();await lp.locator('.play-main[data-q="q1"]').waitFor();
          const bodies=(await sent()).map(([url,t])=>{assert.equal(url,'/api/event');return JSON.parse(t);});
          assert.deepEqual(bodies.map(b=>b.name),['visit','shared_link_open','test_start','shared_link_test_start']);
          for(const b of bodies)for(const k of Object.keys(b))assert.ok(k==='v'||k==='name'||k in ALLOWED,'unexpected field '+k);
          assert.doesNotMatch(JSON.stringify(bodies),new RegExp(rid+'|\\?r=|http'),'no result id or URL in events');
          await lp.goto(origin2+'/ko/?qa=1');await lp.locator('#main .page').waitFor();
          await lp.goto(origin2+'/ko/tests/brain/');await lp.locator('[data-action="start"]').click();await lp.locator('.play-main[data-q="q1"]').waitFor();
          assert.equal((await sent()).length,0,'a QA browser sends nothing');
          assert.ok((await lp.evaluate(()=>JSON.parse(localStorage.getItem('mindpop:qa')))===1));
        }finally{await live.close();server2.kill();}
      }

      await visit('/ko/privacy/');
      page.once('dialog', dialog => dialog.accept());
      await page.locator('[data-action="clear-data"]').click();
      await visit('/ko/collection/');
      assert.equal(await page.locator('.result-record').count(), 0);
      assert.deepEqual(errors,[]);
      await context.close();
      console.log(name+': mobile layouts, '+LANG_CODES.length+' locales, '+ids.length+' tests, resume, PNGs, sharing and collection passed');
    }finally{await browser.close();}
  }
}finally{server.kill();}
