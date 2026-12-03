# Advertising and measurement

The preview runs with ads off, provider set to none and external analytics disabled. `src/app/ads.config.js` describes the home native slot, introduction and result banners, recommendation slot, optional footer and interstitial caps. Use `?ads=preview` to inspect labelled placeholders without any vendor script.

## Operator review before activation

- Confirm the provider accepts the content, territories, operator age and account, payout method, currency and tax arrangements. Record the approved domain and unit IDs separately.
- Review consent and opt-out obligations for every intended market, including the provider's storage and tracking. Check suitability for younger visitors. Confirm the published privacy notice matches actual requests.
- Obtain approved banner/native formats. The Adsterra adapter is a stub. Any interstitial requires a provider-supported, immediately dismissible format and a verified cap. The configured example skips the first completion, permits at most two per session and separates exposures by at least 180 seconds.
- Test offline, blocked, slow and failed units and confirm results, share controls and recommendations remain available. Verify layout stability on a small phone. Get operator approval before enabling a provider or external analytics.

## Measurement

The in-memory event layer in `src/app/analytics.js` supports test start/completion, result view, share click, shared-link open/start, recommended next-test start and collection view. Its allowlist covers catalog ID, locale, method and source. Keep raw answers, outcome names, personal identifiers and shared query strings out of external events.

Before interpreting conversion rates, define the denominator for each surface. Starts per impression need impression counts, and average completions and revenue per session require a session definition and revenue data. The preview has no external dashboard, persistent audience counts or actual revenue data. A share click measures intent.
