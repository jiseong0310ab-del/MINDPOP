# Release roadmap

## Content status

All 15 tests are written in five locales and pass the validator, the reachability checks and a Chromium completion run. The written-content increments in earlier versions of this roadmap are complete.

## Next increments

1. **Turn on analytics (operator).** The site is live but measures nothing. The funnel code and collector are ready; follow the switches in [analytics](ANALYTICS.md) and update the privacy page first. Until this is on, copy decisions (for example witty vs. neutral titles) cannot be checked against real completions and shares.
2. **Native voice review.** Have young native readers check the v0.17 copy against [BRAND_VOICE.md](BRAND_VOICE.md): the rewritten love types in ja, zh-hans, zh-hant and en, the UI voice pass, and the user manual strings.
3. **Artwork storage.** All 88 images live in one 8 MB `art-bundle.json`, and 485 share previews (about 29 MB) are committed, so every art or title change grows Git history. Moving art to separate WebP files under `static/art` would keep history small.
4. **Split locale files.** Each page downloads its language's copy for all 15 tests (ko about 196 KB before compression). Loading UI copy first and each test's copy on demand would make the first screen lighter.
5. **Dead CSS.** Styles for the removed collection profile (rings, level steps, dex pills) are still in `app.css`.
6. **User manual sharing.** The manual exports as an image. A share link for the manual would need a server function or encoded URL, and should only carry result IDs.

Done in v0.17: per-result share previews (PR #25), one visible topic taxonomy, the original witty copy restored, a send button on the result's first screen.

## Before a public release

- Review wording with native readers and observe first-time users taking a test without assistance. Measure whether they can explain their result and want to send it to a friend.
- Run physical iPhone Safari checks for Photos, Files, the share sheet, returning to a partially played test and VoiceOver.
- Inspect the committed share previews in KakaoTalk, LINE and X on a phone. If the origin changes from `https://mindpop.pages.dev`, update `SITE.url` and rebuild; the images do not need regenerating.
- Verify asset rights. Ads and external analytics require a separate approval decision. See [advertising](ADVERTISING.md).
