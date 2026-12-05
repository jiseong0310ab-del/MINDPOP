# Advertising and measurement

Production advertising and external analytics remain OFF. Adsterra embed identifiers are configured but the operator approval and consent gates are closed. `src/app/ads.config.js` describes the home native slot, introduction and result banners, recommendation slot, optional footer and interstitial caps. Use `?ads=preview` to inspect labelled placeholders without any vendor script.

## Operator review before activation

- Confirm the provider accepts the content, territories, operator age and account, payout method, currency and tax arrangements. Record the approved domain and unit IDs separately.
- Review consent and opt-out obligations for every intended market, including the provider's storage and tracking. Check suitability for younger visitors. Confirm the published privacy notice matches actual requests.
- The domain is approved and five public embed units are configured. The display adapter is prepared in a sandboxed iframe; confirm this delivery method and sticky placement with Adsterra before activation. No auto-refresh, no mid-test interruption and no Social Bar requests. Social Bar cannot be treated as an app-controlled interstitial without provider confirmation.
- Test offline, blocked, slow and failed units and confirm results, share controls and recommendations remain available. Verify layout stability on a small phone. Get operator approval before enabling a provider or external analytics.

## Measurement

Funnel events, the privacy allowlist, QA exclusion and the optional same-origin collector are described in [analytics](ANALYTICS.md). Collection is off: nothing is sent until the operator approves it, adds the storage binding, sets `MINDPOP_ANALYTICS_ENDPOINT` and updates the privacy page.

Before interpreting conversion rates, define the denominator for each surface. Starts per impression need impression counts, and revenue per session needs revenue data. A share click measures intent; a friend arriving is a separate `shared_link_open` event.

## Prepared rollout (not live)

- Home / recommendations: native unit 32669505, one per route.
- Intro / persistent play footer: 320×50 unit 32669507 on mobile, 728×90 unit 32669509 on sufficiently wide containers.
- Result: 300×250 unit 32669508 below sharing controls.
- Social Bar 32669506: stored but not executed.
- Preview: add `?ads=preview` once in a tab and it persists across SPA navigation; `?ads=off` clears it. It never fetches vendor scripts.
- The play footer stays outside #main during question changes. No refresh timers are installed. On narrow screens it is not mounted below 320px.
- Activation blockers: verify adult/gambling/misleading ads disabled with Partner Care; approve iframe/referrer handling, fixed footer and native placement; implement reviewed consent/opt-out and update all five locale privacy notices. Only then consider setting enabled and approved true. The current code deliberately has no consent-writing UI.
- Validate on real iPhone and desktop; check ad clicks, blocked scripts, no-fill and rotation with provider guidance. An iframe may not render a live ad under the sandbox/referrer restrictions; do not relax them without reviewing risks. No live delivery has been verified.
