# Development status — v0.4 candidate

## Implemented
- Four flagship tests, 48 questions, 20 results, five locales.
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
npm run test:e2e
npm run serve
```
Install Noto CJK fonts on the build machine for social previews. The browser CI job generates preview PNGs and screenshot artifacts; these are not committed binary assets. Before any deployment, generate OG assets and include the resulting dist directory. Set the actual origin in src/app/config.js, rather than assuming the placeholder is live.

## Outstanding
- Inspect CI screenshot artifacts visually; real iPhone Safari device testing is not equivalent to WebKit emulation.
- Create and integrate individual high-quality original raster character artwork; existing vector art is temporary.
- Add remaining 11 tests and five-language content; profile milestones currently unreachable.
- Validate share sheets and saved images on iOS; perform accessibility review.
- Confirm advertising approval, consent, provider setup and payment eligibility.
- No public deployment requested or performed.

Browser CI uses Ubuntu 24.04 because the initial ubuntu-latest runner moved to Ubuntu 26.04, which the original Playwright version did not support. The first browser job failed before launching a browser; unit tests passed.
