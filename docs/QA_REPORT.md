# QA report

## Audit baseline

Main `927cb48` and the release-audit branch were built locally. The content validator reports 5 tests, 58 questions, 5 locales, 0 errors and 0 warnings. The Node suite reports 26 passed, 0 failed and 1 TODO for the 15-test launch target. It checks score bands, reachability, tie resolution, restoration, migration and simulated export bounds. The build reports 45 localized pages. The art bundle decodes to 29 images and the OG generator produced 31 PNGs.

## Browser evidence

- Playwright Chromium ran the five home locales at 375, 390, 430 and 1280 CSS pixels without page-level horizontal overflow. The Korean 390px home was inspected visually. Its character and primary action fit in the first 844px. The same 0/5 collection count appears twice in that viewport.
- The five tests completed in Korean. Refresh, back and switching from Korean to Japanese preserved the selected reasoning answer. The suite opened feed and story result cards and decoded them at 1080×1350 and 1080×1920. A fresh recipient context opened each shared result.
- The extended suite exported the mini profile after five distinct completions, rejected an invalid share outcome, verified one start event per actual retake and cleared the collection through privacy settings. No uncaught page errors were recorded in the Chromium run.
- A separate system Chromium check copied an actual result URL, verified its only query fields were result and score, opened it in a new context and started the same test. A result recommendation opened its next test. A downloaded feed PNG decoded at 1080×1350. The accessibility snapshot exposed named choices and a labelled diagram for both Korean shape questions.
- [Baseline GitHub Actions](https://github.com/jiseong0310ab-del/MINDPOP/actions/runs/47144078201) passed the original Chromium and WebKit suite. The local WebKit executable downloaded, but this host lacked GTK4 and other shared libraries. Use the branch CI for the extended WebKit checks.

## v0.11 checks (11 tests)

- Played every question of all 11 tests in ko, en, ja and zh-hant in Chromium at 360×740. Each screen was checked for page overflow, off-screen elements and leaf text clipped inside its box (`scrollWidth > clientWidth`). Before the fixes this found the wrapped header count and the cut sim HUD labels. Afterwards the only finding is the decorative poster orbits, which are clipped on purpose.
- Rendered the Korean feed card in the browser and inspected it. Korean words are no longer split across lines.
- Targeted Chromium checks covered:
  - one study timer after a language switch;
  - the last choice winning a rapid ja→zh-hant switch with ja delayed;
  - the localized toast for a blocked locale file;
  - a single `aria-current` on the filters;
  - a clear in one tab reflected in another;
  - list scroll restored on Back, forward and reload.
- WebKit and real iPhone Safari were not run in this container.

## v0.12 checks (15 tests)

- `npm run validate`: 15 tests, 178 questions, 5 locales, 0 errors and 0 warnings.
- Node suite: 39 passed, 0 failed, 0 TODO. It includes the new profile-card bounds test.
- Chromium browser suite (`QA_BROWSERS=chromium node qa/e2e.mjs`): passed in about 40 seconds. It completed all 15 tests in Korean, decoded both PNG layouts for each, opened each shared result in a fresh context and exported the 15-completion profile.
- At 360×740, played restart (ko, zh-hant, ja), novel (ja, ko), impression (zh-hans) and motive (en) to the result. No page-level overflow. The story paper, sim HUD and result pages were inspected visually.
- HUD labels of restart and startup were measured at 320 px in all five locales. Each fits on one line after the ko and en label changes.
- Rendered the profile PNG with 10 (ja) and 15 (ko, en) completions and the level-3 collection profile at 360 px with all five categories.
- GitHub Actions on PR #12 passed the full browser suite in both Chromium and WebKit for all 15 tests. WebKit was not run in this container, and real iPhone Safari was not tested.

## v0.13 checks

- axe-core 4.10 in Chromium, full rule set: 78 pages in five languages, including the intro, play and result pages of all 15 tests in Korean, the collection and privacy pages. Before the fixes: six kinds of violation. After: 0.
- Category filters measured at 360 px in all five languages: two rows each.
- Page weight at 390 px over the local server: the home and tests pages download about 1.5 MB, of which about 970 KB is 15 cover images. A test intro or play page downloads about 560 KB.

## v0.14 checks

- Phone-width sweep in Chromium at 375 px, all five languages, about 1,600 page states: home with 0, 4 and 15 results and a draft, the tests page and its five filters, every intro and shared-result intro, every question of all 15 tests, every result type of every test, the collection at 0, 4, 5, 10 and 15 results, privacy and 404. Each state was checked for horizontal overflow, text pushed off screen or clipped, overlapping text, leftover keys or placeholders, untranslated English, broken images, console errors, the `<h1>` count, the `lang` attribute and tap targets.
- The same sweep at 1280 px in Korean and Japanese, plus artwork heights per card row at 320–1280 px.
- Results: no overflow, broken image, console error, leftover key or untranslated string. Found and fixed the home counts, the duplicate 01, the shorter third card on wide screens, the shell language after switching and the small tap targets.
- Kept as designed: card hooks are cut to two lines with an ellipsis (taking only the first sentence was tested and read worse), and the English tagline "Meet your other self." appears in every language.
- Every number stated in test copy (questions, scenes, minutes) matches the test data.

## v0.15 checks

- `npm run validate`: 15 tests, 178 questions, 5 locales, 0 errors and 0 warnings.
- `npm test`: 48 Node tests passed, 0 failed. They include the rewritten questions keeping their answers and mappings, the analytics allowlist and the collector. The build then ran `check-dist`: 98 pages carry a share preview, with 80 distinct 1200×630 JPEGs.
- Chromium browser suite (`QA_BROWSERS=chromium node qa/e2e.mjs`): passed in 39 seconds. It covers mobile layouts in five languages, all 15 tests to the result, resume after reload, a language switch mid-test, both PNG card ratios (1080×1350 and 1080×1920), shared links and the collection. New in this version:
  - the first HTML of a shared link carries its test's preview, and the image returns 200;
  - a friend in a fresh browser sees the shared result and starts the same test;
  - the funnel events arrive in order, and no request leaves the site;
  - the sharer reopening their own link counts as returning;
  - a build with an endpoint sends only allowlisted fields, and a `?qa=1` browser sends nothing.
- WebKit runs in GitHub Actions. The local host lacks WebKit's system libraries.
- The live site was checked before the fix: no `og:image` in the HTML, and `/og/ko/shadow.png` returned 404.

## v0.16 checks (one task per screen)

Chromium, with Safari's visible area at 375×553 (iPhone SE) and 390×664 (iPhone 12–16), toolbars shown. Fit is the button's bottom edge against the tab bar's top edge, or for questions, the last answer against the bottom of the screen.

| Screen | 375×553 | 390×664 |
| --- | --- | --- |
| Home: lead card and **Start now** | fits, 5 languages | fits, 5 languages |
| Test intro: start button | fits, 5 languages | fits, 5 languages |
| Shared link: friend's result and **Find out yours** | fits, 5 languages | fits, 5 languages |
| Shadow test: scene, question and four answers | all 12 questions, 5 languages | all 12 questions, 5 languages |
| Result: character, line and **Send to a friend** | fits | fits |
| All 15 tests: last answer without scrolling | Korean fits in 7 tests (genius, shadow, moral, fear, charm, motive, impression), English in 5. The rest need a 20–120px scroll on some questions: simulation (startup, restart), chat (love, loop), story (novel), memory (observe q5, q6, q11), brain q4 and q11, gullible. | Korean, English, Japanese and Simplified Chinese fit every question except English loop q3 (3px over) and Japanese novel q1 and q10 (4px over). |

- The browser suite now checks home, intro, shared link, the first question and the result at both sizes, in all five languages.
- `tests/art-fit.test.js` checks that every image has a measured box matching its bytes, and that the fit keeps characters inside the frame with their bottoms on one line.
- Unit tests cover the home order (next test first, collection only after a result, one grid per art style), the intro and shared-link order, the result order (card, then send, then save), and the first-character reveal.

## iPhone check (about 2 minutes)

These were not tested on a real iPhone. Run them in Safari on the branch preview or production:

0. On a first visit, check that home shows one test with **바로 시작** (Start now) above the tab bar. Tap it and check that the first question opens with all four answers in view.
1. Play to the result, then tap **이미지 저장** (Save image). Check that the photo is offered to Photos (or Files) and that both card sizes look right.
2. Tap **친구에게 보내기** (Send to a friend) on the result. Check that the share sheet opens and that the link includes `?r=`.
3. Paste that link into KakaoTalk and into LINE. Check that the preview shows the test's picture and title. A cached preview from before this release may need a minute or a different test.
4. Open the pasted link from the chat. Check that the shared result is shown and that **Start** begins the same test.
5. Close Safari mid-test, reopen the test page and check that it resumes at the same question.

## Remaining verification

Native iPhone Safari, Photos/Files integration, native share sheet, VoiceOver, switch control, screen-reader reading order and editorial/visual acceptance of every translated card remain open. Conduct a native-language pass at increased font sizes. Ad-network failure behavior with live units and payment/consent eligibility require a separate operator review. Inspect share previews in KakaoTalk, LINE and X on a real phone.

## Reproduce

```sh
npm run validate
npm test
npm install --no-save --package-lock=false playwright@1.56.1
npx playwright install --with-deps chromium webkit
npm run build
npm run check:dist
npm run test:e2e
node scripts/serve.mjs 3000
```

Browser captures are written to `qa/screenshots/`. Share preview images are committed in `static/og/` and copied into `dist/`. After changing a test's title, hook or cover, run `npm run og -- --stale` with Noto CJK fonts installed and commit the new images; the build warns about stale images and fails on missing ones.
