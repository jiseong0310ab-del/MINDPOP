# Release roadmap

## Content status

All 15 tests are written in five locales and pass the validator, the reachability checks and a Chromium completion run. The written-content increments in earlier versions of this roadmap are complete.

## Next increments

1. **Turn on analytics (operator).** The funnel code and collector are ready but off. See the switches in [analytics](ANALYTICS.md).
2. **Per-result share previews.** Previews are per test and language. A picture per result type would need a page or a server function per result; the static site cannot pick an image from `?r=`.
3. **Smaller thumbnails.** Cards display covers at about 170 px but download the 512 px original. Generating 256 px copies for card grids would cut the home and tests pages by roughly 700 KB.
4. **Artwork storage.** All 88 images live in one 8 MB `art-bundle.json`, so any image change rewrites the whole file in Git history. Separate WebP files under `static/art` would keep history small. The bundle remains useful for phone-only uploads.
5. **Native editorial review.** Have native readers check ja, zh-hans and zh-hant, especially the four newest tests, the story chapters and the new category names.
6. **Profile histories.** Exercise the 10- and 15-completion profiles with real play histories across several days and after reload.

## Before a public release

- Review wording with native readers and observe first-time users taking a test without assistance. Measure whether they can explain their result and want to send it to a friend.
- Run physical iPhone Safari checks for Photos, Files, the share sheet, returning to a partially played test and VoiceOver.
- Inspect the committed share previews in KakaoTalk, LINE and X on a phone. If the origin changes from `https://mindpop.pages.dev`, update `SITE.url` and rebuild; the images do not need regenerating.
- Verify asset rights. Ads and external analytics require a separate approval decision. See [advertising](ADVERTISING.md).
