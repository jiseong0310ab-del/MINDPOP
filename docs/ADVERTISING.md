# Advertising and measurement

The preview runs with ads off, provider set to none and external analytics disabled. `src/app/ads.config.js` describes the home native slot, introduction and result banners, recommendation slot, optional footer and interstitial caps. Use `?ads=preview` to inspect labelled placeholders without any vendor script.

## Operator review before activation

- Confirm the provider accepts the content, territories, operator age and account, payout method, currency and tax arrangements. Record the approved domain and unit IDs separately.
- Review consent and opt-out obligations for every intended market, including the provider's storage and tracking. Check suitability for younger visitors. Confirm the published privacy notice matches actual requests.
- Obtain approved banner/native formats. The Adsterra adapter is a stub. Any interstitial requires a provider-supported, immediately dismissible format and a verified cap. The configured example skips the first completion, permits at most two per session and separates exposures by at least 180 seconds.
- Test offline, blocked, slow and failed units and confirm results, share controls and recommendations remain available. Verify layout stability on a small phone. Get operator approval before enabling a provider or external analytics.

## Measurement

Funnel events, the privacy allowlist, QA exclusion and the optional same-origin collector are described in [analytics](ANALYTICS.md). Collection is off: nothing is sent until the operator approves it, adds the storage binding, sets `MINDPOP_ANALYTICS_ENDPOINT` and updates the privacy page.

Before interpreting conversion rates, define the denominator for each surface. Starts per impression need impression counts, and revenue per session needs revenue data. A share click measures intent; a friend arriving is a separate `shared_link_open` event.
