# Release roadmap

## Content status

All 15 tests are written in five locales and pass the validator, the reachability checks and a Chromium completion run. The written-content increments in earlier versions of this roadmap are complete.

## Next increments

1. **Share previews.** Built pages have no `og:image`, so a shared link shows no picture in KakaoTalk, LINE or X. `npm run og` already works in CI. Decide the final origin (currently `https://mindpop.pages.dev`), then generate and commit the images.
2. **Smaller thumbnails.** Cards display covers at about 170 px but download the 512 px original. Generating 256 px copies for card grids would cut the home and tests pages by roughly 700 KB.
3. **Artwork storage.** All 88 images live in one 8 MB `art-bundle.json`, so any image change rewrites the whole file in Git history. Separate WebP files under `static/art` would keep history small. The bundle remains useful for phone-only uploads.
4. **Native editorial review.** Have native readers check ja, zh-hans and zh-hant, especially the four newest tests, the story chapters and the new category names.
5. **Profile histories.** Exercise the 10- and 15-completion profiles with real play histories across several days and after reload.

## Before a public release

- Review wording with native readers and observe first-time users taking a test without assistance. Measure whether they can explain their result and want to send it to a friend.
- Run physical iPhone Safari checks for Photos, Files, the share sheet, returning to a partially played test and VoiceOver.
- Check the final origin, generate localized OG images, verify the built references and inspect cards in the intended social clients.
- Verify asset rights. Ads and external analytics require a separate approval decision. See [advertising](ADVERTISING.md).
