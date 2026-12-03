# Development status — v0.5 candidate

## Implemented
- 11 of 15 tests, 130 questions, five locales (ko, en, ja, zh-hans, zh-hant):
  brain, genius, gullible, observe (brain) · shadow, moral, fear (shadow) · love, charm, loop (love) · startup (ambition).
- v0.5 adds genius (scene), observe (memory game: study → ask, compare boards), moral (4 types, Latin-square balanced), fear, charm and loop (chat across a 14-month relationship). Every type result is reachable and no result exceeds 45% in 20,000 seeded random plays (tests/content.test.js).
- Original raster art exists for brain, gullible, shadow, love and startup only; the six new tests use the vector fallback until art is supplied.
- v0.3 visual overhaul: mobile layout, share cards, original vector fallback, local raster asset swap support.
- v0.4: cancel pending auto-advance when navigating or going back; avoid invalid nested test URLs; browser smoke tests for Chromium and WebKit; localized 1200×630 OG PNG generator; omit missing OG metadata.
- Ads and external analytics remain disabled.

## Preview and quality checks
Node 22 recommended. No runtime dependencies.
```sh
npm test
npm install --no-save --package-lock=false playwright@1.56.1
npx playwright install --with-deps chromium webkit
npm run og
npm run build
npm run test:e2e   # QA_BROWSERS=chromium to skip WebKit locally
npm run serve
```
Install Noto CJK fonts on the build machine for social previews. The browser CI job generates preview PNGs and screenshot artifacts; these are not committed binary assets. Before any deployment, generate OG assets and include the resulting dist directory. Set the actual origin in src/app/config.js, rather than assuming the placeholder is live.

## Outstanding
- Inspect CI screenshot artifacts visually; real iPhone Safari device testing is not equivalent to WebKit emulation.
- Create and integrate individual high-quality original raster character artwork; existing vector art is temporary.
- Remaining 4 tests to write: motive (ambition, scene), restart (ambition, sim with money/time/people/chance HUD), impression (identity, scene), novel (identity, story mode). Then remove the TODO on the 15-test catalog check in tests/content.test.js.
- Original art for genius, observe, moral, fear, charm and loop (covers + results) to match the art bundle.
- Sim HUD numbers use toLocaleString() without the page locale (src/app/views/play.js).
- Validate share sheets and saved images on iOS; perform accessibility review.
- Confirm advertising approval, consent, provider setup and payment eligibility.
- No public deployment requested or performed.

Browser CI uses Ubuntu 24.04 because the initial ubuntu-latest runner moved to Ubuntu 26.04, which the original Playwright version did not support. The first browser job failed before launching a browser; unit tests passed.
